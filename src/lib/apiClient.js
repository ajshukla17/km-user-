import axios from 'axios';
import { tokenStore } from './tokenStore';

const RAW_BASE = import.meta.env.VITE_API_BASE_URL || '';

// SECURITY: in production the backend must be reached over HTTPS.
if (import.meta.env.PROD && !/^https:\/\//i.test(RAW_BASE)) {
  console.error(
    `[apiClient] VITE_API_BASE_URL must be https:// in production. Got: "${RAW_BASE}"`
  );
}

// Backend mounts all routes under /api/v1.
const cleanBase = (RAW_BASE || 'http://localhost:5000').trim().replace(/\/+$/, '');
const baseURL = cleanBase.endsWith('/api/v1') ? cleanBase : `${cleanBase}/api/v1`;

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
});

// Request interceptor: attach backend Bearer access token from in-memory store.
apiClient.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Session-expiry callback registered by AuthContext to clear React state & Firebase session.
let onSessionExpired = null;
export const setOnSessionExpired = (fn) => {
  onSessionExpired = fn;
};

let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token)));
  pendingQueue = [];
};

const handleSessionEnd = async () => {
  tokenStore.clear();
  if (onSessionExpired) {
    await onSessionExpired();
  } else if (typeof window !== 'undefined') {
    window.location.assign('/');
  }
};

// Response interceptor: attempt silent token refresh on 401; call onSessionExpired on failure.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || '';
    const isAuthCall =
      url.includes('/auth/refresh') ||
      url.includes('/auth/firebase') ||
      url.includes('/auth/logout');

    if (status !== 401 || !original || original._retry || isAuthCall) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => pendingQueue.push({ resolve, reject })).then(
        (token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return apiClient(original);
        }
      );
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = tokenStore.getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token in memory');

      const res = await axios.post(
        `${baseURL}/auth/refresh`,
        { refreshToken },
        { timeout: 15000 }
      );
      const { accessToken, refreshToken: newRefreshToken } = res.data?.data ?? {};
      if (!accessToken) throw new Error('Refresh response missing access token');

      tokenStore.set({ accessToken, refreshToken: newRefreshToken });
      flushQueue(null, accessToken);
      original.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(original);
    } catch (refreshErr) {
      flushQueue(refreshErr, null);
      await handleSessionEnd();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
