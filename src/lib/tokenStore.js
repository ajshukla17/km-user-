/**
 * In-memory token store.
 *
 * SECURITY: backend access/refresh tokens live ONLY in this module's closure
 * (plain JS variables) — never localStorage/sessionStorage, which are
 * XSS-readable. On a full page reload these are lost, and that's fine: the
 * Firebase SDK restores the signed-in user from its own persistence, and
 * AuthContext re-calls /auth/firebase to mint a fresh pair.
 */
let _tokens = { accessToken: null, refreshToken: null };

export const tokenStore = {
  set: (t) => {
    _tokens = {
      accessToken: t?.accessToken !== undefined ? t.accessToken : _tokens.accessToken,
      refreshToken: t?.refreshToken !== undefined ? t.refreshToken : _tokens.refreshToken,
    };
  },
  getAccessToken: () => _tokens.accessToken,
  getRefreshToken: () => _tokens.refreshToken,
  clear: () => {
    _tokens = { accessToken: null, refreshToken: null };
  },
};
