import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import apiClient, { setOnSessionExpired } from '../lib/apiClient';
import { tokenStore } from '../lib/tokenStore';

const AuthContext = createContext(null);

// Turn a sync failure into an actionable message.
const friendlySyncError = (err) => {
  if (err?.response) {
    return err.response.data?.message || `Server error (${err.response.status}).`;
  }
  return (
    'Could not reach the KnockMedic server. Check that the backend is running ' +
    'and that this app’s origin is allowed by the backend CORS/ALLOWED_ORIGINS setting.'
  );
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [firebaseToken, setFirebaseToken] = useState(null);
  const [backendUser, setBackendUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Exchange a Firebase user for backend tokens + user record via /auth/firebase.
  const syncWithBackend = useCallback(async (firebaseUser) => {
    const idToken = await firebaseUser.getIdToken(true);
    setFirebaseToken(idToken);

    const res = await apiClient.post('/auth/firebase', { idToken });
    const { accessToken, refreshToken, user: dbUser } = res.data?.data ?? {};

    // Tokens held in memory ONLY (see tokenStore).
    tokenStore.set({ accessToken, refreshToken });
    setBackendUser(dbUser ?? null);
    setAuthError(null);
    return dbUser ?? null;
  }, []);

  // Clean local session (used by sign-out and on refresh-token expiry).
  const clearSession = useCallback(async () => {
    tokenStore.clear();
    setBackendUser(null);
    setFirebaseToken(null);
    setUser(null);
    try {
      await fbSignOut(auth);
    } catch {
      /* ignore */
    }
  }, []);

  // Re-fetch the backend user record via GET /auth/me without full re-auth.
  const refreshBackendUser = useCallback(async () => {
    const res = await apiClient.get('/auth/me');
    const dbUser = res.data?.data?.user ?? null;
    setBackendUser(dbUser);
    return dbUser;
  }, []);

  // Retry the backend handshake for the currently signed-in Firebase user.
  const retrySync = useCallback(async () => {
    if (!auth.currentUser) return null;
    setAuthError(null);
    try {
      return await syncWithBackend(auth.currentUser);
    } catch (err) {
      setAuthError(friendlySyncError(err));
      return null;
    }
  }, [syncWithBackend]);

  // Wire apiClient's session-expired callback into React state.
  useEffect(() => {
    setOnSessionExpired(async () => {
      await clearSession();
    });
    return () => setOnSessionExpired(null);
  }, [clearSession]);

  useEffect(() => {
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        // redirect result exists, onAuthStateChanged will handle the rest
      }
    }).catch((err) => {
      console.error('Redirect result error:', err);
    });
  }, []);

  // Firebase auth-state listener: on sign-in, sync with backend; on sign-out, clear.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setUser(firebaseUser);
          await syncWithBackend(firebaseUser);
        } else {
          tokenStore.clear();
          setBackendUser(null);
          setFirebaseToken(null);
          setUser(null);
        }
      } catch (err) {
        console.error('[AuthContext] backend sync failed:', err?.message, err);
        setBackendUser(null);
        setAuthError(friendlySyncError(err));
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, [syncWithBackend]);

  // Google Sign-In via redirect on iOS Safari and popup on other platforms.
  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
      await signInWithRedirect(auth, googleProvider);
      return;
    }

    const prevUid = auth.currentUser?.uid;
    const result = await signInWithPopup(auth, googleProvider);
    // If Firebase was already signed in as the same UID (e.g. after a backend sync
    // failure), onAuthStateChanged does not re-fire, so trigger sync explicitly.
    if (result?.user && result.user.uid === prevUid) {
      try {
        await syncWithBackend(result.user);
      } catch (err) {
        setBackendUser(null);
        setAuthError(friendlySyncError(err));
      }
    }
    return result;
  }, [syncWithBackend]);

  const signOut = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    try {
      await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } catch {
      /* best-effort — local clear happens regardless */
    }
    await clearSession();
    setAuthError(null);
  }, [clearSession]);

  const value = {
    user,
    firebaseToken,
    backendUser,
    loading,
    authError,
    clearAuthError,
    retrySync,
    clearSession,
    signInWithGoogle,
    signOut,
    refreshBackendUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
};
