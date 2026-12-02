import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const formatSignInError = (err) => {
  const code = err?.code || '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was closed before finishing. Click Continue with Google to try again.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the sign-in window. Please allow popups for this site and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Unable to reach Google Sign-In. Check your internet connection and try again.';
  }
  return err?.message || 'Unable to complete sign-in. Please try again.';
};

const KNOCKMEDIC_FEATURES = ['Doctor Consults', 'Home Lab Tests', '24/7 SOS'];

export default function LoginPage() {
  const { user, backendUser, loading, signInWithGoogle, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [signInError, setSignInError] = useState(null);

  useEffect(() => {
    if (!document.querySelector('link[href*="family=Inter"]')) {
      document.head.insertAdjacentHTML(
        'beforeend',
        '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">'
      );
    }
  }, []);

  useEffect(() => {
    if (!loading && user && (backendUser || !authError)) {
      navigate('/home', { replace: true });
    }
  }, [loading, user, backendUser, authError, navigate]);

  const handleGoogleSignIn = async () => {
    setSignInError(null);
    if (clearAuthError) clearAuthError();
    setLocalLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setSignInError(formatSignInError(err));
    } finally {
      setLocalLoading(false);
    }
  };

  const displayError = authError || signInError;
  const isButtonLoading = loading || localLoading;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0a0a0a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 24px 64px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        position: 'relative',
      }}
    >
      {/* SUBTLE BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '800px',
            height: '600px',
            background: 'radial-gradient(ellipse, rgba(13,61,43,0.35) 0%, transparent 65%)',
            borderRadius: '50%',
          }}
        />
      </div>

      {/* CONTENT WRAPPER */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '380px',
          textAlign: 'center',
        }}
      >
        {/* 1. LOGO */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '44px',
          }}
        >
          {!logoError ? (
            <img
              src="/knockmedic-logo.png"
              alt="KnockMedic"
              onError={() => setLogoError(true)}
              style={{
                height: '36px',
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
                filter: 'invert(1) hue-rotate(180deg) saturate(1.15) brightness(1.08)',
              }}
            />
          ) : (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                fontSize: '18px',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.3px',
              }}
            >
              KnockMedic
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#E84545',
                  marginLeft: '1px',
                }}
              >
                +
              </span>
            </span>
          )}
        </div>

        {/* 2. HEADLINE */}
        <h1 style={{ margin: '0 0 12px 0' }}>
          <span
            style={{
              fontSize: '40px',
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '-1.5px',
              lineHeight: 1.1,
              display: 'block',
            }}
          >
            Your health,
          </span>
          <span
            style={{
              fontSize: '40px',
              fontWeight: 900,
              color: '#4ade80',
              letterSpacing: '-1.5px',
              lineHeight: 1.1,
              display: 'block',
            }}
          >
            at your knock.
          </span>
        </h1>

        {/* 3. SUBTEXT */}
        <div style={{ marginBottom: '44px' }}>
          <p
            style={{
              margin: 0,
              fontSize: '15px',
              color: 'rgba(255,255,255,0.56)',
              fontWeight: 400,
              lineHeight: 1.6,
            }}
          >
            Sign in to book care, view reports,
            <br />
            and access your screening passes.
          </p>
        </div>

        {/* 4. GOOGLE BUTTON */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isButtonLoading}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setIsActive(false);
          }}
          onMouseDown={() => setIsActive(true)}
          onMouseUp={() => setIsActive(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            setIsActive(false);
          }}
          style={{
            width: '100%',
            height: '56px',
            backgroundColor: '#FFFFFF',
            border: 'none',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            cursor: isButtonLoading ? 'not-allowed' : 'pointer',
            fontSize: '15px',
            fontWeight: 700,
            color: '#0a0a0a',
            boxShadow: isFocused
              ? '0 0 0 3px rgba(74,222,128,0.45), 0 12px 40px rgba(0,0,0,0.5)'
              : isHovered && !isButtonLoading
                ? '0 0 0 1px rgba(255,255,255,0.15), 0 12px 40px rgba(0,0,0,0.5)'
                : '0 0 0 1px rgba(255,255,255,0.1), 0 8px 32px rgba(0,0,0,0.4)',
            transform:
              isActive && !isButtonLoading
                ? 'scale(0.99)'
                : isHovered && !isButtonLoading
                  ? 'scale(1.02)'
                  : 'scale(1)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            fontFamily: 'inherit',
          }}
        >
          {isButtonLoading ? (
            <span
              role="status"
              aria-label="Signing in"
              style={{
                width: '22px',
                height: '22px',
                border: '2.5px solid rgba(0,0,0,0.1)',
                borderTopColor: '#0D3D2B',
                borderRadius: '50%',
                animation: 'spin 0.7s linear infinite',
                display: 'inline-block',
              }}
            />
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {displayError && (
          <div
            role="alert"
            style={{
              marginTop: '14px',
              padding: '10px 14px',
              borderRadius: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(248, 113, 113, 0.35)',
              color: '#FCA5A5',
              fontSize: '12px',
              lineHeight: 1.5,
              textAlign: 'left',
            }}
          >
            {displayError}
          </div>
        )}

        {/* 5. SECURITY LINE */}
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          <span
            style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.48)',
              fontWeight: 500,
            }}
          >
            Passwordless · Private session
          </span>
        </div>

        {/* 6. FEATURES ROW */}
        <div
          style={{
            marginTop: '52px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px 24px',
          }}
        >
          {KNOCKMEDIC_FEATURES.map((feature) => (
            <div
              key={feature}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  backgroundColor: '#4ade80',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: 'rgba(255,255,255,0.58)',
                }}
              >
                {feature}
              </span>
            </div>
          ))}
        </div>
      </main>

      {/* 7. FOOTER */}
      <footer
        style={{
          position: 'fixed',
          bottom: '20px',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.42)',
          zIndex: 1,
        }}
      >
        © 2026 KnockMedic ·{' '}
        <a
          href="https://knockmedic.com/terms-of-service"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            textDecoration: 'none',
          }}
        >
          Terms
        </a>{' '}
        ·{' '}
        <a
          href="https://knockmedic.com/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            textDecoration: 'none',
          }}
        >
          Privacy
        </a>
      </footer>
    </div>
  );
}
