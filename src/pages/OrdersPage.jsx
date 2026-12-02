import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FONT_STACK = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

const INCLUDED_TESTS = [
  { label: 'ECG', iconType: 'activity' },
  { label: 'BP Check', iconType: 'heart' },
  { label: 'Cholesterol', iconType: 'droplet' },
  { label: 'Bone Density', iconType: 'shield' },
  { label: 'Cardiologist', iconType: 'stethoscope' },
  { label: 'Orthopedist', iconType: 'users' },
];

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [hoveredKey, setHoveredKey] = useState(null);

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

  if (loading || !user) {
    return null;
  }

  let isRegistered = false;
  let amountNumber = '299';
  try {
    isRegistered = localStorage.getItem('km_camp_registered_guest') === 'true';
    const rawAmount = localStorage.getItem('km_camp_amount') || '299';
    amountNumber = String(rawAmount).replace(/^₹\s*/, '') || '299';
  } catch {
    isRegistered = false;
    amountNumber = '299';
  }

  const displayName = user.displayName || user.email || 'Patient';

  return (
    <div
      style={{
        backgroundColor: '#F4F6F4',
        minHeight: '100vh',
        padding: '24px',
        fontFamily: FONT_STACK,
      }}
    >
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        {/* BACK BUTTON */}
        <button
          type="button"
          onClick={() => navigate('/home')}
          onMouseEnter={() => setHoveredKey('back')}
          onMouseLeave={() => setHoveredKey(null)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '28px',
            cursor: 'pointer',
            width: 'fit-content',
            background: 'none',
            border: 'none',
            padding: 0,
            opacity: hoveredKey === 'back' ? 0.75 : 1,
            transition: 'opacity 0.2s ease',
            fontFamily: 'inherit',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0D3D2B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span
            style={{
              fontSize: '15px',
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            My Orders
          </span>
        </button>

        {/* PAGE TITLE ROW */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 900,
              color: '#0f172a',
              letterSpacing: '-0.8px',
              margin: 0,
            }}
          >
            My Pass
          </h1>
          {isRegistered && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#0D3D2B',
                backgroundColor: '#dcfce7',
                border: '1px solid #bbf7d0',
                borderRadius: '20px',
                padding: '3px 10px',
                marginLeft: '10px',
              }}
            >
              1 event
            </span>
          )}
        </div>

        {isRegistered ? (
          /* TICKET CARD */
          <section
            aria-label="Health Screening Pass"
            style={{
              marginTop: '20px',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            {/* === TOP SECTION === */}
            <div
              style={{
                background: 'linear-gradient(135deg, #0D3D2B 0%, #1a5c3f 60%, #0f4d31 100%)',
                padding: '28px 28px 24px',
              }}
            >
              {/* Row 1 */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '9px',
                      fontWeight: 800,
                      color: 'rgba(255,255,255,0.5)',
                      letterSpacing: '1.5px',
                      textTransform: 'uppercase',
                    }}
                  >
                    HEALTH SCREENING PASS
                  </div>
                  <h2
                    style={{
                      fontSize: '22px',
                      fontWeight: 900,
                      color: '#FFFFFF',
                      letterSpacing: '-0.5px',
                      marginTop: '4px',
                      marginBottom: 0,
                      lineHeight: 1.2,
                    }}
                  >
                    Heart &amp; Bone Camp
                  </h2>
                </div>

                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1.5px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 900,
                      color: '#FFFFFF',
                      lineHeight: 1,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    ₹{amountNumber}
                  </span>
                  <span
                    style={{
                      fontSize: '8px',
                      fontWeight: 700,
                      color: 'rgba(255,255,255,0.6)',
                      letterSpacing: '1px',
                      marginTop: '1px',
                    }}
                  >
                    PAID
                  </span>
                </div>
              </div>

              {/* Row 2 */}
              <div
                style={{
                  marginTop: '20px',
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '20px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '8px',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.45)',
                      letterSpacing: '0.8px',
                      textTransform: 'uppercase',
                      marginBottom: '4px',
                    }}
                  >
                    DATE
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>
                    Sun, 6 Dec 2026
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '8px',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.45)',
                      letterSpacing: '0.8px',
                      textTransform: 'uppercase',
                      marginBottom: '4px',
                    }}
                  >
                    TIME
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>
                    10:00 AM
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '8px',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.45)',
                      letterSpacing: '0.8px',
                      textTransform: 'uppercase',
                      marginBottom: '4px',
                    }}
                  >
                    VENUE
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>
                    Pavilion Club, Sec 89
                  </div>
                </div>
              </div>

              {/* Row 3 */}
              <div
                style={{
                  marginTop: '20px',
                  borderTop: '1px dashed rgba(255,255,255,0.15)',
                  marginBottom: '20px',
                }}
              />

              {/* PASS HOLDER row */}
              <div
                style={{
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
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '2px solid rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>

                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '8px',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.45)',
                      letterSpacing: '0.8px',
                    }}
                  >
                    PASS HOLDER
                  </div>
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#FFFFFF',
                      marginTop: '2px',
                    }}
                  >
                    {displayName}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.5)',
                      marginTop: '1px',
                      wordBreak: 'break-all',
                    }}
                  >
                    {user.email}
                  </div>
                </div>

                <span
                  style={{
                    marginLeft: 'auto',
                    backgroundColor: 'rgba(34,197,94,0.15)',
                    border: '1.5px solid rgba(34,197,94,0.3)',
                    borderRadius: '20px',
                    padding: '5px 12px',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '6px',
                      height: '6px',
                      backgroundColor: '#22c55e',
                      borderRadius: '50%',
                      display: 'inline-block',
                      marginRight: '5px',
                      verticalAlign: 'middle',
                    }}
                  />
                  <span
                    style={{
                      fontSize: '9px',
                      fontWeight: 800,
                      color: '#4ade80',
                      letterSpacing: '0.8px',
                    }}
                  >
                    CONFIRMED
                  </span>
                </span>
              </div>
            </div>

            {/* === TEAR LINE SEPARATOR === */}
            <div
              style={{
                position: 'relative',
                height: '28px',
                backgroundColor: '#FFFFFF',
                overflow: 'visible',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#F4F6F4',
                  zIndex: 2,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: '-16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#F4F6F4',
                  zIndex: 2,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '16px',
                  right: '16px',
                  borderTop: '2px dashed #e5e7eb',
                  zIndex: 1,
                }}
              />
            </div>

            {/* === BOTTOM SECTION === */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                padding: '20px 28px 28px',
              }}
            >
              {/* Row 1 */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '18px',
                }}
              >
                <span
                  style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    color: '#9ca3af',
                    letterSpacing: '1px',
                  }}
                >
                  INCLUDED TESTS
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    color: '#0D3D2B',
                    fontWeight: 600,
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: '20px',
                    padding: '2px 8px',
                  }}
                >
                  6 tests
                </span>
              </div>

              {/* TEST PILLS */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '20px',
                }}
              >
                {INCLUDED_TESTS.map((test) => (
                  <div
                    key={test.label}
                    style={{
                      backgroundColor: '#f8fafb',
                      border: '1.5px solid #e5e7eb',
                      borderRadius: '20px',
                      padding: '7px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        width: '18px',
                        height: '18px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <TestPillSvg type={test.iconType} />
                    </div>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#374151',
                      }}
                    >
                      {test.label}
                    </span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  height: '1px',
                  backgroundColor: '#f3f4f6',
                  margin: '16px 0',
                }}
              />

              {/* VENUE DETAIL ROW */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0D3D2B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#111111' }}>
                    The Pavilion Club
                  </div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                    Sector 89, Gurugram · 6 Dec 2026, 10:00 AM
                  </div>
                </div>
              </div>

              {/* Bottom note */}
              
            </div>
          </section>
        ) : (
          /* --- EMPTY STATE --- */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              marginTop: '60px',
            }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#d1d5db"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 9a3 3 0 010-6h20a3 3 0 010 6M2 9v6a3 3 0 006 0v-1a3 3 0 016 0v1a3 3 0 006 0V9" />
            </svg>
            <div
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: '#374151',
                marginTop: '16px',
              }}
            >
              Koi pass nahi mila
            </div>
            <div
              style={{
                fontSize: '13px',
                color: '#9ca3af',
                marginTop: '6px',
              }}
            >
              Abhi register karo camp ke liye
            </div>
            <button
              type="button"
              onClick={() => navigate('/register')}
              onMouseEnter={() => setHoveredKey('register')}
              onMouseLeave={() => setHoveredKey(null)}
              style={{
                marginTop: '20px',
                padding: '12px 24px',
                backgroundColor: hoveredKey === 'register' ? '#092B1E' : '#0D3D2B',
                color: '#FFFFFF',
                borderRadius: '10px',
                border: 'none',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background-color 0.2s ease',
              }}
            >
              Register Now →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function TestPillSvg({ type }) {
  switch (type) {
    case 'activity':
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 'heart':
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
        </svg>
      );
    case 'droplet':
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
        </svg>
      );
    case 'shield':
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'stethoscope':
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6 6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 100 .3" />
          <path d="M8 15v1a6 6 0 006 6 6 6 0 006-6v-4" />
          <circle cx="20" cy="10" r="2" />
        </svg>
      );
    case 'users':
    default:
      return (
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#0D3D2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      );
  }
}
