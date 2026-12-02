import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  primary: '#0D3D2B',
  primaryMid: '#155E42',
  emerald: '#10B981',
  emeraldDeep: '#047857',
  emergency: '#DC2626',
  heading: '#0F172A',
  body: '#334155',
  muted: '#475569',
  subtle: '#64748B',
  greenTint: '#F0FDF4',
  cardBg: '#FFFFFF',
};

const FONT_STACK = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
const PROMO_CODE = 'myKnockmedic1';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
};

const getDate = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const day = now.getDate();
  const month = now.toLocaleDateString('en-US', { month: 'short' });
  const year = now.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
};

const DETAIL_CELLS = [
  { label: 'DATE', value: 'Sunday, 6 Dec 2026', iconType: 'calendar' },
  { label: 'TIMING', value: 'Subah 10 baje se', iconType: 'clock' },
  { label: 'VENUE', value: 'The Pavilion Club, Sector 89, Gurgaon', iconType: 'pin' },
  { label: 'SCREENING FEE', value: '₹299 — ₹249 with coupon', iconType: 'tag' },
];

const INCLUDED_CHECKS = [
  {
    id: 'cardio',
    label: 'Heart Doctor Visit',
    iconType: 'heart',
    bg: '#FFF1F2',
    border: '#FFE4E6',
    color: '#E11D48',
  },
  {
    id: 'ecg',
    label: 'ECG Heart Check',
    iconType: 'activity',
    bg: '#ECFDF5',
    border: '#D1FAE5',
    color: '#059669',
  },
  {
    id: 'chol',
    label: 'Cholesterol Test',
    iconType: 'droplet',
    bg: '#FFFBEB',
    border: '#FDE68A',
    color: '#D97706',
  },
  {
    id: 'ortho',
    label: 'Bone Doctor Visit',
    iconType: 'clipboard',
    bg: '#EEF2FF',
    border: '#E0E7FF',
    color: '#4F46E5',
  },
  {
    id: 'bp',
    label: 'Blood Pressure Check',
    iconType: 'shield',
    bg: '#ECFEFF',
    border: '#CFFAFE',
    color: '#0891B2',
  },
  {
    id: 'bmd',
    label: 'Bone Strength Scan',
    iconType: 'bone',
    bg: '#F0FDF4',
    border: '#BBF7D0',
    color: '#15803D',
  },
];

export default function HomePage() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const [avatarError, setAvatarError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [focusedKey, setFocusedKey] = useState(null);
  const [isCompact, setIsCompact] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 880 : false
  );

  useEffect(() => {
    const linkId = 'km-inter-font';
    if (document.getElementById(linkId)) return;
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user?.uid) {
      setAlreadyRegistered(false);
      return;
    }
    try {
      const registered = localStorage.getItem(`km_camp_registered_${user.uid}`) === 'true';
      setAlreadyRegistered(registered);
    } catch {
      setAlreadyRegistered(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 880);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate('/');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
    } catch {
      const el = document.createElement('textarea');
      el.value = PROMO_CODE;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  if (loading || !user) {
    return null;
  }

  const displayName = user?.displayName || user?.email || 'Patient';
  const firstName = user?.displayName?.split(' ')[0] || 'there';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div
      style={{
        minHeight: '100vh',
        background: `
          radial-gradient(ellipse 80% 50% at 12% -4%, rgba(16, 185, 129, 0.12) 0%, transparent 60%),
          radial-gradient(ellipse 58% 44% at 90% 6%, rgba(13, 61, 43, 0.08) 0%, transparent 56%),
          radial-gradient(ellipse 52% 40% at 84% 94%, rgba(220, 38, 38, 0.05) 0%, transparent 56%),
          linear-gradient(180deg, #F4F8F6 0%, #EBF2EE 52%, #F1F6F3 100%)
        `,
        fontFamily: FONT_STACK,
        color: COLORS.heading,
      }}
    >
      {/* --- NAVBAR --- */}
      <header
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #f0f0f0',
          height: '58px',
          padding: isCompact ? '0 16px' : '0 28px',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!logoError ? (
            <img
              src="/knockmedic-logo.png"
              alt="KnockMedic"
              onError={() => setLogoError(true)}
              style={{
                height: isCompact ? '26px' : '32px',
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
                flexShrink: 0,
              }}
            />
          ) : (
            <span
              style={{
                fontSize: '17px',
                fontWeight: 800,
                color: '#0D3D2B',
                letterSpacing: '-0.5px',
              }}
            >
              KnockMedic
              <sup
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#E84545',
                  marginLeft: '1px',
                  verticalAlign: 'super',
                  lineHeight: 0,
                }}
              >
                +
              </sup>
            </span>
          )}
          {!isCompact && (
            <>
              <span
                aria-hidden="true"
                style={{
                  width: '1px',
                  height: '16px',
                  backgroundColor: '#e5e7eb',
                  margin: '0 12px',
                }}
              />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#0D3D2B',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '20px',
                  padding: '3px 10px',
                }}
              >
                Patient Hub
              </span>
            </>
          )}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
          {user.photoURL && !avatarError ? (
            <img
              src={user.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: '2px solid #e5e7eb',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: '2px solid #e5e7eb',
                backgroundColor: '#f3f4f6',
                color: '#374151',
                fontSize: '11px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials || 'KM'}
            </div>
          )}

          {!isCompact && (
            <span
              style={{
                fontSize: '13px',
                fontWeight: 500,
                color: '#374151',
              }}
            >
              {displayName}
            </span>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            onMouseEnter={() => setHoveredKey('signout')}
            onMouseLeave={() => setHoveredKey(null)}
            onFocus={() => setFocusedKey('signout')}
            onBlur={() => setFocusedKey(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              border: hoveredKey === 'signout' ? '1px solid #d1d5db' : '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: hoveredKey === 'signout' ? '#f9fafb' : '#FFFFFF',
              fontSize: '12px',
              color: '#6b7280',
              cursor: isSigningOut ? 'not-allowed' : 'pointer',
              opacity: isSigningOut ? 0.7 : 1,
              boxShadow:
                focusedKey === 'signout'
                  ? '0 0 0 3px rgba(13, 61, 43, 0.14)'
                  : 'none',
              fontFamily: 'inherit',
            }}
          >
            <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </div>
      </header>

      {/* Page Shell */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* --- GREETING --- */}
        <section
          aria-label="Welcome"
          style={{
            padding: isCompact ? '24px 16px 14px' : '30px 28px 16px',
          }}
        >
          <p
            style={{
              fontSize: '13px',
              fontWeight: 500,
              color: COLORS.subtle,
              letterSpacing: '0.1px',
              margin: 0,
            }}
          >
            Good {getGreeting()},
          </p>
          <h1
            style={{
              fontSize: isCompact ? '32px' : '40px',
              fontWeight: 900,
              color: COLORS.heading,
              letterSpacing: '-1.5px',
              lineHeight: 1.04,
              marginTop: '2px',
              marginBottom: 0,
            }}
          >
            {firstName}.
          </h1>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '12px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                padding: '4px 11px',
                borderRadius: '999px',
                boxShadow: '0 1px 3px rgba(13, 61, 43, 0.04)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '7px',
                  height: '7px',
                  backgroundColor: '#10B981',
                  borderRadius: '50%',
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.18)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  fontSize: '12px',
                  color: '#065F46',
                  fontWeight: 600,
                }}
              >
                Care network active
              </span>
            </div>

            <span
              aria-hidden="true"
              style={{
                width: '1px',
                backgroundColor: 'rgba(13, 61, 43, 0.14)',
                height: '12px',
              }}
            />

            <span style={{ fontSize: '12px', fontWeight: 500, color: COLORS.muted }}>
              {getDate()}
            </span>
          </div>
        </section>

        {/* --- MAIN GRID --- */}
        <main
          style={{
            display: 'flex',
            flexDirection: isCompact ? 'column' : 'row',
            gap: '22px',
            padding: isCompact ? '0 16px 36px' : '0 28px 40px',
            alignItems: isCompact ? 'stretch' : 'start',
          }}
        >
          {/* --- LEFT COLUMN: HERO CAMP CARD --- */}
          <div style={{ flex: 1.4, minWidth: 0 }}>
            <section
              aria-labelledby="camp-title"
              style={{
                backgroundColor: COLORS.cardBg,
                borderRadius: '20px',
                border: '1px solid rgba(13, 61, 43, 0.08)',
                overflow: 'hidden',
                boxShadow:
                  '0 1px 3px rgba(13, 61, 43, 0.04), 0 14px 36px -6px rgba(13, 61, 43, 0.09)',
              }}
            >
              {/* Top Bar */}
              {alreadyRegistered ? (
                <div
                  style={{
                    background: 'linear-gradient(90deg, #DCFCE7 0%, #F0FDF4 58%, #FFFFFF 100%)',
                    borderBottom: '1px solid #BBF7D0',
                    padding: '11px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#16A34A',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 2px 6px rgba(22, 163, 74, 0.25)',
                    }}
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    >
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      color: '#15803D',
                      letterSpacing: '0.8px',
                    }}
                  >
                    YOU&apos;RE REGISTERED · 6 DEC 2026
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    background: 'linear-gradient(90deg, #FFF1F2 0%, #FFF7F7 58%, #FFFFFF 100%)',
                    borderBottom: '1px solid #FECDD3',
                    padding: '11px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#FFE4E6',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="#E11D48"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                  </span>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      color: '#BE123C',
                      letterSpacing: '0.8px',
                    }}
                  >
                    EXCLUSIVE EVENT · OPEN FOR REGISTRATION
                  </span>
                </div>
              )}

              {/* Card Body */}
              <div style={{ padding: isCompact ? '20px 18px' : '24px 26px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M9 9h1M14 9h1M9 14h1M14 14h1" />
                  </svg>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: COLORS.subtle,
                      marginLeft: '6px',
                    }}
                  >
                    By KnockMedic+ &amp; Atrius Cardiac Care
                  </span>
                </div>

                <h2
                  id="camp-title"
                  style={{
                    fontSize: isCompact ? '22px' : '25px',
                    fontWeight: 900,
                    color: COLORS.heading,
                    letterSpacing: '-0.65px',
                    lineHeight: 1.2,
                    marginTop: '7px',
                    marginBottom: '8px',
                  }}
                >
                  Heart &amp; Bone Health Screening Camp
                </h2>

                <p
                  style={{
                    fontSize: '13.5px',
                    color: COLORS.muted,
                    lineHeight: 1.6,
                    marginTop: 0,
                    marginBottom: '20px',
                  }}
                >
                  Complete heart and bone checkup in one visit for just ₹299. Meet specialist
                  doctors, get tested, and go home in 2–3 hours.
                </p>

                {/* Detail 2x2 Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isCompact ? '1fr' : '1fr 1fr',
                    gap: '10px',
                  }}
                >
                  {DETAIL_CELLS.map((cell) => (
                    <div
                      key={cell.label}
                      style={{
                        background: 'linear-gradient(180deg, #FAFCFB 0%, #F4F8F6 100%)',
                        border: '1px solid #E5ECE8',
                        borderRadius: '12px',
                        padding: '12px 14px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          marginBottom: '4px',
                        }}
                      >
                        <DetailMetaIcon type={cell.iconType} />
                        <span
                          style={{
                            fontSize: '9.5px',
                            fontWeight: 700,
                            color: COLORS.subtle,
                            letterSpacing: '0.6px',
                            textTransform: 'uppercase',
                          }}
                        >
                          {cell.label}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 600,
                          color: COLORS.heading,
                          fontVariantNumeric: 'tabular-nums',
                          lineHeight: 1.38,
                        }}
                      >
                        {cell.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* WHAT'S INCLUDED */}
                <div style={{ marginTop: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 800,
                        color: COLORS.primary,
                        letterSpacing: '0.7px',
                      }}
                    >
                      IS MEIN KYA MILEGA
                    </span>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 600,
                        color: COLORS.subtle,
                        backgroundColor: '#F1F5F3',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        marginLeft: 'auto',
                      }}
                    >
                      6 Tests
                    </span>
                  </div>

                  <div
                    style={{
                      height: '1px',
                      backgroundColor: 'rgba(13, 61, 43, 0.08)',
                      margin: '10px 0 12px',
                    }}
                  />

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isCompact ? '1fr' : '1fr 1fr',
                      gap: '9px',
                    }}
                  >
                    {INCLUDED_CHECKS.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          gap: '10px',
                          alignItems: 'center',
                          padding: '7px 10px',
                          borderRadius: '10px',
                          backgroundColor: '#FAFCFB',
                          border: '1px solid #EDF2EF',
                        }}
                      >
                        <div
                          aria-hidden="true"
                          style={{
                            width: '26px',
                            height: '26px',
                            backgroundColor: item.bg,
                            border: `1px solid ${item.border}`,
                            borderRadius: '8px',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: item.color,
                          }}
                        >
                          <IncludedSvgIcon type={item.iconType} color={item.color} />
                        </div>
                        <span
                          style={{
                            fontSize: '12.5px',
                            color: '#1E293B',
                            fontWeight: 600,
                          }}
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Conditional CTA / Confirmed Pass */}
                {!alreadyRegistered ? (
                  <>
                    <div
                      style={{
                        marginTop: '16px',
                        border: '1.5px dashed #F59E0B',
                        borderRadius: '12px',
                        padding: '11px 14px',
                        background: 'linear-gradient(90deg, #FFFBEB 0%, #FFFDF5 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '6px',
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#D97706"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{ flexShrink: 0 }}
                      >
                        <polyline points="20 12 20 22 4 22 4 12" />
                        <rect x="2" y="7" width="20" height="5" />
                        <line x1="12" y1="22" x2="12" y2="7" />
                        <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
                      </svg>
                      <span
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 500,
                          color: '#92400E',
                          marginLeft: '2px',
                        }}
                      >
                        ₹50 aur bachao — bas yeh code lagao
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#B45309',
                          backgroundColor: '#FEF3C7',
                          border: '1px solid #FDE68A',
                          padding: '2px 9px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                        }}
                      >
                        {PROMO_CODE}
                      </span>

                      <button
                        type="button"
                        onClick={handleCopyCode}
                        onMouseEnter={() => setHoveredKey('copy')}
                        onMouseLeave={() => setHoveredKey(null)}
                        style={{
                          marginLeft: 'auto',
                          border: '1px solid #FCD34D',
                          borderRadius: '7px',
                          padding: '5px 10px',
                          backgroundColor: copied
                            ? COLORS.greenTint
                            : hoveredKey === 'copy'
                              ? '#FEF3C7'
                              : COLORS.cardBg,
                          fontSize: '11.5px',
                          fontWeight: 600,
                          color: copied ? '#15803D' : '#B45309',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontFamily: 'inherit',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          {copied ? (
                            <path d="M5 13l4 4L19 7" />
                          ) : (
                            <>
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                            </>
                          )}
                        </svg>
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/register')}
                      onMouseEnter={() => setHoveredKey('register')}
                      onMouseLeave={() => setHoveredKey(null)}
                      onFocus={() => setFocusedKey('register')}
                      onBlur={() => setFocusedKey(null)}
                      style={{
                        marginTop: '14px',
                        width: '100%',
                        height: '52px',
                        background:
                          hoveredKey === 'register'
                            ? 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)'
                            : 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
                        color: '#FFFFFF',
                        fontSize: '15px',
                        fontWeight: 700,
                        borderRadius: '12px',
                        border: 'none',
                        cursor: 'pointer',
                        letterSpacing: '-0.2px',
                        boxShadow:
                          focusedKey === 'register'
                            ? '0 0 0 3px rgba(220,38,38,0.28), 0 8px 20px rgba(220,38,38,0.28)'
                            : hoveredKey === 'register'
                              ? '0 10px 24px rgba(185,28,28,0.36)'
                              : '0 6px 16px rgba(220,38,38,0.28)',
                        transform: hoveredKey === 'register' ? 'translateY(-1px)' : 'none',
                        transition: 'all 0.2s ease',
                        fontFamily: 'inherit',
                      }}
                    >
                      Abhi Register Karein — ₹299 mein →
                    </button>
                  </>
                ) : (
                  <div
                    style={{
                      marginTop: '18px',
                      background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)',
                      border: '1px solid #BBF7D0',
                      borderRadius: '14px',
                      padding: '15px 16px',
                      boxShadow: '0 2px 10px rgba(16, 185, 129, 0.08)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          background: 'linear-gradient(135deg, #16A34A 0%, #059669 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          boxShadow: '0 3px 10px rgba(22, 163, 74, 0.26)',
                        }}
                      >
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2.4"
                        >
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '14.5px',
                            fontWeight: 800,
                            color: '#064E3B',
                            letterSpacing: '-0.2px',
                          }}
                        >
                          Spot Confirmed
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            color: '#047857',
                            marginTop: '1px',
                          }}
                        >
                          See you on Sunday, 6 Dec at 10:00 AM
                        </div>
                      </div>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          backgroundColor: '#DCFCE7',
                          border: '1px solid #86EFAC',
                          color: '#15803D',
                          fontSize: '10px',
                          fontWeight: 800,
                          letterSpacing: '0.6px',
                          padding: '4px 10px',
                          borderRadius: '20px',
                          marginLeft: 'auto',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: '#16A34A',
                          }}
                        />
                        CONFIRMED
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/orders')}
                      onMouseEnter={() => setHoveredKey('viewpass')}
                      onMouseLeave={() => setHoveredKey(null)}
                      onFocus={() => setFocusedKey('viewpass')}
                      onBlur={() => setFocusedKey(null)}
                      style={{
                        marginTop: '12px',
                        width: '100%',
                        height: '46px',
                        background:
                          hoveredKey === 'viewpass'
                            ? 'linear-gradient(135deg, #092B1E 0%, #114C35 100%)'
                            : 'linear-gradient(135deg, #0D3D2B 0%, #165B40 100%)',
                        color: '#FFFFFF',
                        fontSize: '14px',
                        fontWeight: 700,
                        borderRadius: '11px',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        boxShadow:
                          focusedKey === 'viewpass'
                            ? '0 0 0 3px rgba(13,61,43,0.28), 0 4px 14px rgba(13,61,43,0.2)'
                            : hoveredKey === 'viewpass'
                              ? '0 8px 20px rgba(13,61,43,0.28)'
                              : '0 4px 12px rgba(13,61,43,0.18)',
                        transform: hoveredKey === 'viewpass' ? 'translateY(-1px)' : 'none',
                        transition: 'all 0.2s ease',
                        fontFamily: 'inherit',
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 9a3 3 0 010-6h20a3 3 0 010 6M2 9v6a3 3 0 006 0v-1a3 3 0 016 0v1a3 3 0 006 0V9" />
                      </svg>
                      <span>View Your Pass →</span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* --- RIGHT COLUMN --- */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* AMBULANCE BANNER */}
            <div
              aria-labelledby="sos-title"
              style={{
                borderRadius: '18px',
                overflow: 'hidden',
                marginBottom: '18px',
                boxShadow: '0 12px 30px -8px rgba(185, 28, 28, 0.32)',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(135deg, #7F1D1D 0%, #B91C1C 48%, #E11D48 100%)',
                  padding: '22px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Background orbs */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-24px',
                    right: '-24px',
                    width: '116px',
                    height: '116px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, transparent 72%)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: '-28px',
                    left: '-14px',
                    width: '86px',
                    height: '86px',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 72%)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  }}
                />

                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: 'rgba(255,255,255,0.16)',
                        border: '1px solid rgba(255,255,255,0.28)',
                        borderRadius: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="1" y="3" width="15" height="13" rx="2" />
                        <path d="M16 8h4l3 3v5h-7V8zM5.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                        <path d="M5 10h4M7 8v4" />
                      </svg>
                    </div>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: 'rgba(255,255,255,0.16)',
                        border: '1px solid rgba(255,255,255,0.28)',
                        borderRadius: '20px',
                        padding: '4px 11px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#FFFFFF',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: '#FCA5A5',
                        }}
                      />
                      &lt; 10 min ETA
                    </span>
                  </div>

                  <h2
                    id="sos-title"
                    style={{
                      fontSize: '19px',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      letterSpacing: '-0.4px',
                      marginTop: '14px',
                      marginBottom: 0,
                    }}
                  >
                    Ambulance SOS
                  </h2>
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'rgba(255,255,255,0.82)',
                      fontWeight: 600,
                      marginTop: '2px',
                    }}
                  >
                    24/7 Emergency Dispatch
                  </div>
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'rgba(255,255,255,0.86)',
                      lineHeight: 1.55,
                      marginTop: '9px',
                      marginBottom: 0,
                    }}
                  >
                    In an emergency, call 108 directly or use the KnockMedic app for live ambulance
                    tracking.
                  </p>
                </div>
              </div>

              {/* Bottom strip */}
              <div
                style={{
                  backgroundColor: '#6E1313',
                  borderTop: '1px solid rgba(255,255,255,0.12)',
                  padding: '11px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M12 8v8M8 12h8" />
                  </svg>
                  <span style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>
                    ICU Units
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                  </svg>
                  <span style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>
                    108 Network
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>
                    Live Tracking
                  </span>
                </div>

                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    marginLeft: 'auto',
                    whiteSpace: 'nowrap',
                    backgroundColor: 'rgba(255,255,255,0.14)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    padding: '4px 11px',
                    borderRadius: '999px',
                  }}
                >
                  Call 108
                </span>
              </div>
            </div>

            {/* CARE SERVICES CARD */}
            <section
              aria-labelledby="care-services-title"
              style={{
                backgroundColor: COLORS.cardBg,
                borderRadius: '18px',
                border: '1px solid rgba(13, 61, 43, 0.08)',
                padding: '20px',
                boxShadow:
                  '0 1px 3px rgba(13, 61, 43, 0.04), 0 10px 28px -8px rgba(13, 61, 43, 0.07)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '12px',
                }}
              >
                <h2
                  id="care-services-title"
                  style={{ fontSize: '15px', fontWeight: 800, color: COLORS.heading, margin: 0 }}
                >
                  Hamaari Services
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    window.open('https://knockmedic.com/services', '_blank', 'noopener,noreferrer')
                  }
                  onMouseEnter={() => setHoveredKey('explore')}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setFocusedKey('explore')}
                  onBlur={() => setFocusedKey(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: COLORS.primary,
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginLeft: 'auto',
                    textDecoration: hoveredKey === 'explore' ? 'underline' : 'none',
                    boxShadow:
                      focusedKey === 'explore' ? '0 0 0 2px rgba(13,61,43,0.25)' : 'none',
                    fontFamily: 'inherit',
                  }}
                >
                  Sab dekho →
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {/* Service 1 */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    window.open('https://knockmedic.com/doctors', '_blank', 'noopener,noreferrer')
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      window.open('https://knockmedic.com/doctors', '_blank', 'noopener,noreferrer');
                    }
                  }}
                  onMouseEnter={() => setHoveredKey('svc-doctor')}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setFocusedKey('svc-doctor')}
                  onBlur={() => setFocusedKey(null)}
                  style={{
                    padding: '11px 10px',
                    margin: '0 -10px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: hoveredKey === 'svc-doctor' ? '#F6FBF8' : 'transparent',
                    boxShadow:
                      focusedKey === 'svc-doctor' ? '0 0 0 2px rgba(13,61,43,0.22)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '11px',
                      background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
                      border: '1px solid #A7F3D0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: '#047857',
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6 6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 100 .3" />
                      <path d="M8 15v1a6 6 0 006 6 6 6 0 006-6v-4" />
                      <circle cx="20" cy="10" r="2" />
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: COLORS.heading }}>
                      Doctor se Milein
                    </div>
                    <div style={{ fontSize: '11.5px', color: COLORS.subtle, marginTop: '2px' }}>
                      Verified doctor — video ya clinic
                    </div>
                  </div>
                  <span
                    style={{
                      backgroundColor: hoveredKey === 'svc-doctor' ? '#D1FAE5' : '#ECFDF5',
                      color: '#065F46',
                      border: '1px solid #A7F3D0',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '20px',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Book online
                  </span>
                </div>

                <div style={{ height: '1px', backgroundColor: '#F1F5F3' }} />

                {/* Service 2 */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    window.open('https://knockmedic.com/services', '_blank', 'noopener,noreferrer')
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      window.open('https://knockmedic.com/services', '_blank', 'noopener,noreferrer');
                    }
                  }}
                  onMouseEnter={() => setHoveredKey('svc-labs')}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setFocusedKey('svc-labs')}
                  onBlur={() => setFocusedKey(null)}
                  style={{
                    padding: '11px 10px',
                    margin: '0 -10px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: hoveredKey === 'svc-labs' ? '#F6F9FE' : 'transparent',
                    boxShadow:
                      focusedKey === 'svc-labs' ? '0 0 0 2px rgba(29,78,216,0.22)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '11px',
                      background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                      border: '1px solid #BFDBFE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: '#1D4ED8',
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 3h6M9 3v8l-4 9h14L15 11V3" />
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: COLORS.heading }}>
                      Ghar Pe Lab Test
                    </div>
                    <div style={{ fontSize: '11.5px', color: COLORS.subtle, marginTop: '2px' }}>
                      Sample lene ghar aayenge
                    </div>
                  </div>
                  <span
                    style={{
                      backgroundColor: hoveredKey === 'svc-labs' ? '#DBEAFE' : '#EFF6FF',
                      color: '#1E40AF',
                      border: '1px solid #BFDBFE',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '20px',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Schedule
                  </span>
                </div>

                <div style={{ height: '1px', backgroundColor: '#F1F5F3' }} />

                {/* Service 3 */}
                <div
                  style={{
                    padding: '11px 10px 4px',
                    margin: '0 -10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '11px',
                      background: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
                      border: '1px solid #DDD6FE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: '#6D28D9',
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: COLORS.heading }}>
                      Mere Reports
                    </div>
                    <div style={{ fontSize: '11.5px', color: COLORS.subtle, marginTop: '2px' }}>
                      Saari reports ek jagah
                    </div>
                  </div>
                  <span
                    style={{
                      backgroundColor: '#F8FAFC',
                      color: COLORS.subtle,
                      border: '1px solid #E2E8F0',
                      fontSize: '10.5px',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '20px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Coming Soon
                  </span>
                </div>
              </div>
            </section>

            {/* PRIVACY CARD */}
            <section
              aria-label="Patient Data Security"
              style={{
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5FAF7 100%)',
                borderRadius: '18px',
                border: '1px solid rgba(13, 61, 43, 0.1)',
                padding: '18px 20px',
                marginTop: '18px',
                display: 'flex',
                gap: '14px',
                alignItems: 'flex-start',
                boxShadow: '0 2px 10px rgba(13, 61, 43, 0.04)',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #0D3D2B 0%, #15803D 100%)',
                  borderRadius: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#FFFFFF',
                  boxShadow: '0 4px 12px rgba(13, 61, 43, 0.2)',
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>

              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: COLORS.heading }}>
                  Aapki Jaankari Surakshit Hai
                </div>
                <p
                  style={{
                    fontSize: '12px',
                    color: COLORS.subtle,
                    marginTop: '3px',
                    marginBottom: 0,
                    lineHeight: 1.5,
                  }}
                >
                  All your medical records are private and protected under India&apos;s DISHA health
                  data rules.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      'https://knockmedic.com/hipaa-disha-data-security',
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                  onMouseEnter={() => setHoveredKey('privacy')}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setFocusedKey('privacy')}
                  onBlur={() => setFocusedKey(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '2px 0',
                    fontSize: '12px',
                    color: COLORS.primary,
                    fontWeight: 700,
                    marginTop: '7px',
                    cursor: 'pointer',
                    display: 'inline-block',
                    textDecoration: hoveredKey === 'privacy' ? 'underline' : 'none',
                    boxShadow:
                      focusedKey === 'privacy' ? '0 0 0 2px rgba(13,61,43,0.25)' : 'none',
                    borderRadius: '4px',
                    fontFamily: 'inherit',
                  }}
                >
                  Aur jaanein ↗
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

function DetailMetaIcon({ type }) {
  switch (type) {
    case 'calendar':
      return (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case 'clock':
      return (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      );
    case 'pin':
      return (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'tag':
    default:
      return (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      );
  }
}

function IncludedSvgIcon({ type, color }) {
  switch (type) {
    case 'heart':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
        </svg>
      );
    case 'activity':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 'droplet':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
        </svg>
      );
    case 'shield':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'clipboard':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      );
    case 'bone':
    default:
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 6a2 2 0 100-4 2 2 0 000 4zM6 18a2 2 0 100 4 2 2 0 000-4zM6 6a2 2 0 100-4 2 2 0 000 4zM18 18a2 2 0 100 4 2 2 0 000-4z" />
          <line x1="8" y1="6" x2="16" y2="18" />
          <line x1="16" y1="6" x2="8" y2="18" />
        </svg>
      );
  }
}
