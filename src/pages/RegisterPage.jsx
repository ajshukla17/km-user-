import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  bg: '#F4F6F4',
  primary: '#0D3D2B',
  accentRed: '#D94040',
  cardBg: '#FFFFFF',
  cardBorder: '1px solid rgba(0,0,0,0.06)',
  cardShadow: '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
  successGreen: '#15803d',
  successBg: '#F0F7F3',
  successBorder: '#B7E4C7',
};

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
const BASE_PRICE = 299;
const COUPON_CODE = 'myKnockmedic1';
const COUPON_DISCOUNT = 50;
const CASHFREE_SDK_SRC = 'https://sdk.cashfree.com/js/v3/cashfree.js';

const loadCashfreeSdk = () =>
  new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && typeof window.Cashfree === 'function') {
      resolve(window.Cashfree);
      return;
    }

    const existing = document.querySelector(`script[src="${CASHFREE_SDK_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => {
        if (typeof window.Cashfree === 'function') resolve(window.Cashfree);
        else reject(new Error('Cashfree SDK failed to initialize.'));
      });
      existing.addEventListener('error', () =>
        reject(new Error('Could not load Cashfree payment SDK.'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = CASHFREE_SDK_SRC;
    script.async = true;
    script.onload = () => {
      if (typeof window.Cashfree === 'function') resolve(window.Cashfree);
      else reject(new Error('Cashfree SDK failed to initialize.'));
    };
    script.onerror = () =>
      reject(new Error('Could not load Cashfree payment SDK. Check your connection and try again.'));
    document.body.appendChild(script);
  });

export default function RegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [hoveredKey, setHoveredKey] = useState(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedDetails, setConfirmedDetails] = useState(null);

  const [isCompact, setIsCompact] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 860 : false
  );

  const hasPrefilledRef = useRef(Boolean(user));

  useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      localStorage.setItem('km_camp_registered_guest', 'true');
      // try to get amount from localStorage if already set, else default
      if (!localStorage.getItem('km_camp_amount')) {
        localStorage.setItem('km_camp_amount', '₹249');
      }
      setIsSuccess(true);
    }
  }, [searchParams]);

  // Sync Firebase user info once if auth finishes loading after initial mount.
  useEffect(() => {
    if (user && !hasPrefilledRef.current) {
      hasPrefilledRef.current = true;
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 860);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const REDIRECT_SECONDS = 5;
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (!isSuccess) return;
    setCountdown(REDIRECT_SECONDS);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSuccess]);

  useEffect(() => {
    if (isSuccess && countdown === 0) {
      navigate('/home');
    }
  }, [isSuccess, countdown, navigate]);

  const discount = couponApplied ? COUPON_DISCOUNT : 0;
  const finalAmount = BASE_PRICE - discount;

  const handleApplyCoupon = () => {
    const trimmed = couponInput.trim();
    if (!trimmed) {
      setCouponApplied(false);
      setCouponError('Please enter a code');
      return;
    }
    if (trimmed.toLowerCase() === 'myknockmedic1') {
      setCouponApplied(true);
      setCouponError(null);
      setFocusedField(null);
      setHoveredKey(null);
    } else {
      setCouponApplied(false);
      setCouponError('Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(false);
    setCouponInput('');
    setCouponError(null);
    setHoveredKey(null);
  };

  const handleToggleOfferCard = () => {
    if (couponApplied) {
      handleRemoveCoupon();
    } else {
      setCouponApplied(true);
      setCouponInput(COUPON_CODE);
      setCouponError(null);
      setFocusedField(null);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name is required.';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      errors.phone = 'Mobile number is required.';
    } else if (!/^\d{10}$/.test(cleanPhone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validateForm()) return;

    setIsProcessing(true);
    try {
      const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')
        .trim()
        .replace(/\/+$/, '');
      const campOrderUrl = rawBase.endsWith('/api/v1')
        ? `${rawBase}/payments/camp-order`
        : `${rawBase}/api/v1/payments/camp-order`;

      const res = await axios.post(
        campOrderUrl,
        {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          couponCode: couponApplied ? COUPON_CODE : '',
        },
        { timeout: 15000 }
      );

      const {
        paymentSessionId,
        orderId,
        finalAmount: serverAmount,
        cashfreeMode,
      } = res.data?.data ?? {};
      if (!paymentSessionId) {
        throw new Error('Could not initialize payment session. Please try again.');
      }

      await loadCashfreeSdk();
      const cashfree = await window.Cashfree({
        mode: cashfreeMode === 'production' ? 'production' : 'sandbox',
      });
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const result = await cashfree.checkout({
        paymentSessionId: paymentSessionId,
        redirectTarget: isMobile ? '_self' : '_modal',
      });

      if (result?.error) {
        throw new Error(result.error.message || 'Payment could not be completed.');
      }

      if (result?.paymentDetails) {
        try {
          const campVerifyUrl = campOrderUrl.replace(/\/camp-order$/, '/camp-verify');
          await axios.post(campVerifyUrl, { orderId }, { timeout: 10000 });
        } catch {
          /* Do not block user pass confirmation if verification sync lags; webhook/admin sync reconciles */
        }

        setConfirmedDetails({
          name: name.trim(),
          email: email.trim(),
          amountPaid: serverAmount ?? finalAmount,
          orderId,
        });
        try {
          localStorage.setItem(`km_camp_registered_${email.trim()}`, 'true');
          // Also store for uid-based check on HomePage
          if (user?.uid) {
            localStorage.setItem(`km_camp_registered_${user.uid}`, 'true');
          }
          localStorage.setItem('km_camp_registered_guest', 'true');
        } catch { /* ignore */ }
        setIsSuccess(true);
        try {
          localStorage.setItem('km_camp_amount', `₹${finalAmount}`);
        } catch { /* ignore */ }
        return;
      }

      throw new Error('Payment window was closed before completing. Please try again.');
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Something went wrong while starting payment. Please try again.';
      setSubmitError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    const passName = confirmedDetails?.name || name;
    const passEmail = confirmedDetails?.email || email;
    const passAmount = confirmedDetails?.amountPaid ?? finalAmount;

    return (
      <div
        style={{
          background: '#F0F4F0',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
          padding: '24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* TOP SECTION */}
        <div
          style={{
            animation: 'fadeIn 0.6s ease forwards',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '32px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <img
            src="/knockmedic-logo.png"
            alt="KnockMedic"
            style={{ height: '48px', width: 'auto' }}
          />
        </div>

        {/* CHECKMARK CIRCLE */}
        <div
          aria-hidden="true"
          style={{
            animation: 'checkPop 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.3s both',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            border: '2px solid rgba(74,222,128,0.4)',
            backgroundColor: 'rgba(74,222,128,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4ade80"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 13l5 5L19 7" />
          </svg>
        </div>

        {/* HEADING */}
        <div
          style={{
            animation: 'slideUp 0.5s ease 0.4s both',
            textAlign: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <h1
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#0D1A12',
              letterSpacing: '-0.6px',
              textAlign: 'center',
              margin: 0,
            }}
          >
            Payment Confirmed
          </h1>
          <p
            style={{
              fontSize: '15px',
              color: '#666',
              marginTop: '6px',
              textAlign: 'center',
            }}
          >
            Your spot is reserved.
          </p>
        </div>

        {/* TICKET CARD */}
        <div
          style={{
            animation: 'slideUp 0.6s ease 0.5s both, glowPulse 3s ease 1.2s infinite',
            marginTop: '28px',
            width: '100%',
            maxWidth: '400px',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* TICKET TOP HALF */}
          <div style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="#D94040"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  color: '#D94040',
                }}
              >
                CONFIRMED · HEALTH SCREENING PASS
              </span>
            </div>

            <div
              style={{
                marginTop: '12px',
                fontSize: '22px',
                fontWeight: 800,
                color: '#0D1A12',
                letterSpacing: '-0.5px',
                lineHeight: 1.2,
              }}
            >
              Heart &amp; Bone Health
            </div>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#0D1A12',
                letterSpacing: '-0.5px',
                lineHeight: 1.2,
                marginBottom: '16px',
              }}
            >
              Screening Camp
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
              }}
            >
              <div style={{ backgroundColor: '#F8FAF8', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#999999', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '2px' }}>
                  DATE
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>
                  Sun, 6 Dec 2026
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAF8', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#999999', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '2px' }}>
                  TIME
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>
                  10:00 AM
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAF8', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#999999', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '2px' }}>
                  VENUE
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>
                  Pavilion Club, Sec 89
                </div>
              </div>

              <div style={{ backgroundColor: '#F8FAF8', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#999999', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '2px' }}>
                  AMOUNT PAID
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>
                  ₹{passAmount}
                </div>
              </div>
            </div>
          </div>

          {/* TICKET DIVIDER (perforated) */}
          <div
            style={{
              position: 'relative',
              margin: '0',
              height: '1px',
              background: 'repeating-linear-gradient(90deg, #e5e7eb 0px, #e5e7eb 8px, transparent 8px, transparent 14px)',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '-12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '24px',
                height: '24px',
                backgroundColor: '#0D3D2B',
                borderRadius: '50%',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                right: '-12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '24px',
                height: '24px',
                backgroundColor: '#0D3D2B',
                borderRadius: '50%',
              }}
            />
          </div>

          {/* TICKET BOTTOM HALF */}
          <div style={{ padding: '20px 24px' }}>
            <div
              style={{
                fontSize: '9px',
                fontWeight: 700,
                color: '#999999',
                letterSpacing: '0.5px',
                marginBottom: '10px',
              }}
            >
              PASS HOLDER
            </div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0D1A12' }}>
              {passName}
            </div>
            <div style={{ fontSize: '12px', color: '#888888', marginTop: '2px', wordBreak: 'break-all' }}>
              {passEmail}
            </div>
            <div
              style={{
                marginTop: '14px',
                height: '6px',
                borderRadius: '3px',
                background: 'linear-gradient(90deg, #0D3D2B 0%, #4ade80 50%, #0D3D2B 100%)',
                backgroundSize: '200% auto',
                animation: 'shimmer 2s linear 1.2s 3',
              }}
            />
          </div>
        </div>

        {/* BOTTOM ACTIONS */}
        <div
          style={{
            animation: 'fadeIn 0.5s ease 0.9s both',
            marginTop: '24px',
            width: '100%',
            maxWidth: '400px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div style={{ textAlign: 'center', marginTop: '8px' }}>
            <div style={{ fontSize: '13px', color: '#888' }}>
              Redirecting to home in{' '}
              <span style={{ fontWeight: '700', color: '#0D3D2B' }}>{countdown}s</span>
            </div>
            <div style={{ height: '3px', borderRadius: '2px', background: '#e5e7eb', overflow: 'hidden', maxWidth: '200px', margin: '8px auto 0' }}>
              <div style={{
                height: '100%',
                borderRadius: '2px',
                background: '#0D3D2B',
                width: `${(countdown / REDIRECT_SECONDS) * 100}%`,
                transition: 'width 1s linear',
              }} />
            </div>
          </div>
          <p
            style={{
              fontSize: '12px',
              color: '#999',
              textAlign: 'center',
              margin: 0,
            }}
          >
            A confirmation will be sent to {passEmail}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: COLORS.bg,
        fontFamily: FONT_STACK,
        color: '#111111',
      }}
    >
      {/* STICKY TOP BAR */}
      <header
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
          height: '56px',
          padding: isCompact ? '0 16px' : '0 32px',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate(user ? '/home' : '/')}
            aria-label="Go back"
            onMouseEnter={() => setHoveredKey('back')}
            onMouseLeave={() => setHoveredKey(null)}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: '1px solid rgba(0,0,0,0.1)',
              backgroundColor: hoveredKey === 'back' ? '#F4F6F4' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#111111',
              transition: 'all 0.2s ease',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </button>
          <span
            style={{
              fontSize: '16px',
              fontWeight: 700,
              color: '#111111',
              letterSpacing: '-0.3px',
            }}
          >
            Complete Registration
          </span>
        </div>

        {/* Right: KnockMedic Logo */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <svg
            height="20"
            width="24"
            viewBox="0 0 28 20"
            fill="none"
            aria-hidden="true"
            style={{ marginRight: '8px', flexShrink: 0 }}
          >
            <path
              d="M1.5 10.5H6L8.5 5.5L12.5 17L16.5 2.5L20 12.5L22.5 10.5H26.5"
              stroke={COLORS.primary}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontSize: '17px',
              fontWeight: 700,
              letterSpacing: '-0.4px',
              color: COLORS.primary,
            }}
          >
            KnockMedic
          </span>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main
        style={{
          maxWidth: '1040px',
          margin: '0 auto',
          padding: isCompact ? '20px 16px 40px' : '28px 24px 48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: isCompact ? 'column' : 'row',
            gap: '24px',
            alignItems: isCompact ? 'stretch' : 'start',
          }}
        >
          {/* LEFT: FORM SECTION */}
          <section
            aria-labelledby="reg-form-title"
            style={{
              flex: 1.35,
              backgroundColor: COLORS.cardBg,
              borderRadius: '16px',
              border: COLORS.cardBorder,
              boxShadow: COLORS.cardShadow,
              padding: isCompact ? '22px 18px' : '28px',
            }}
          >
            <h1
              id="reg-form-title"
              style={{
                fontSize: '20px',
                fontWeight: 800,
                color: '#0D1A12',
                letterSpacing: '-0.4px',
                margin: '0 0 4px',
              }}
            >
              Attendee Details
            </h1>
            <p
              style={{
                fontSize: '13.5px',
                color: '#666666',
                margin: '0 0 22px',
                lineHeight: 1.5,
              }}
            >
              Fill in your details below to book your health camp spot.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {/* Full Name */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  htmlFor="reg-name"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#222222',
                    marginBottom: '6px',
                  }}
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: null }));
                  }}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  style={{
                    width: '100%',
                    height: '44px',
                    padding: '0 14px',
                    fontSize: '14px',
                    color: '#111111',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: fieldErrors.name
                      ? `1.5px solid ${COLORS.accentRed}`
                      : focusedField === 'name'
                        ? `1.5px solid ${COLORS.primary}`
                        : '1px solid rgba(0,0,0,0.14)',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    fontFamily: 'inherit',
                  }}
                />
                {fieldErrors.name && (
                  <p style={{ fontSize: '12px', color: COLORS.accentRed, marginTop: '5px', fontWeight: 500 }}>
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  htmlFor="reg-email"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#222222',
                    marginBottom: '6px',
                  }}
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: null }));
                  }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  style={{
                    width: '100%',
                    height: '44px',
                    padding: '0 14px',
                    fontSize: '14px',
                    color: '#111111',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: fieldErrors.email
                      ? `1.5px solid ${COLORS.accentRed}`
                      : focusedField === 'email'
                        ? `1.5px solid ${COLORS.primary}`
                        : '1px solid rgba(0,0,0,0.14)',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    fontFamily: 'inherit',
                  }}
                />
                {fieldErrors.email && (
                  <p style={{ fontSize: '12px', color: COLORS.accentRed, marginTop: '5px', fontWeight: 500 }}>
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Phone (10 digits, India) */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  htmlFor="reg-phone"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#222222',
                    marginBottom: '6px',
                  }}
                >
                  Phone Number (India)
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '44px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: fieldErrors.phone
                      ? `1.5px solid ${COLORS.accentRed}`
                      : focusedField === 'phone'
                        ? `1.5px solid ${COLORS.primary}`
                        : '1px solid rgba(0,0,0,0.14)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      padding: '0 12px',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: '#F8FAF8',
                      borderRight: '1px solid rgba(0,0,0,0.08)',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#555555',
                    }}
                  >
                    +91
                  </span>
                  <input
                    id="reg-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setPhone(digits);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: null }));
                    }}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="9876543210"
                    autoComplete="tel-national"
                    style={{
                      flex: 1,
                      height: '100%',
                      padding: '0 14px',
                      fontSize: '14px',
                      color: '#111111',
                      border: 'none',
                      outline: 'none',
                      backgroundColor: 'transparent',
                      fontFamily: 'inherit',
                    }}
                  />
                </div>
                {fieldErrors.phone && (
                  <p style={{ fontSize: '12px', color: COLORS.accentRed, marginTop: '5px', fontWeight: 500 }}>
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              {/* Coupon Section */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAF8',
                  border: '1px solid rgba(0,0,0,0.06)',
                  marginBottom: '22px',
                }}
              >
                {/* PART 1 — Available Offer Card */}
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#0D3D2B',
                    letterSpacing: '0.6px',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Available Offers
                </div>

                <button
                  type="button"
                  aria-pressed={couponApplied}
                  onClick={handleToggleOfferCard}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    border: couponApplied ? '1.5px dashed #0D3D2B' : '1.5px dashed #cce0d6',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: couponApplied ? '#F0F7F3' : '#FFFFFF',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '18px',
                      height: '18px',
                      border: '2px solid #0D3D2B',
                      borderRadius: '50%',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {couponApplied && (
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          backgroundColor: '#0D3D2B',
                          borderRadius: '50%',
                          margin: 'auto',
                        }}
                      />
                    )}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#0D3D2B',
                        fontFamily: 'monospace',
                      }}
                    >
                      {COUPON_CODE}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#888888',
                        marginTop: '2px',
                      }}
                    >
                      Save ₹50 instantly
                    </div>
                  </div>

                  <span
                    style={{
                      marginLeft: 'auto',
                      backgroundColor: '#F0F7F3',
                      color: '#0D3D2B',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: '20px',
                      border: '1px solid #cce0d6',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ₹50 OFF
                  </span>
                </button>

                {/* PART 2 — Manual Input */}
                <label
                  htmlFor="reg-coupon"
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    color: '#999999',
                    marginTop: '12px',
                    marginBottom: '6px',
                  }}
                >
                  Or enter code manually
                </label>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <input
                    id="reg-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponError) setCouponError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    onFocus={() => setFocusedField('coupon')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Enter coupon code"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: '42px',
                      border: couponError
                        ? '1px solid #D94040'
                        : focusedField === 'coupon'
                          ? '1px solid #0D3D2B'
                          : '1px solid #dddddd',
                      borderRadius: '8px',
                      padding: '0 12px',
                      fontSize: '14px',
                      color: '#111111',
                      backgroundColor: '#FFFFFF',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                      fontFamily: 'inherit',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    onMouseEnter={() => setHoveredKey('apply')}
                    onMouseLeave={() => setHoveredKey(null)}
                    style={{
                      height: '42px',
                      padding: '0 18px',
                      backgroundColor: hoveredKey === 'apply' ? '#08291d' : '#0D3D2B',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginLeft: '8px',
                      transition: 'all 0.2s ease',
                      fontFamily: 'inherit',
                      flexShrink: 0,
                    }}
                  >
                    Apply
                  </button>
                </div>

                {couponError && (
                  <p style={{ fontSize: '12px', color: '#D94040', marginTop: '6px', fontWeight: 500 }}>
                    {couponError}
                  </p>
                )}

                {couponApplied && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '8px',
                      padding: '8px 12px',
                      backgroundColor: COLORS.successBg,
                      border: `1px solid ${COLORS.successBorder}`,
                      borderRadius: '8px',
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#16a34a' }}>
                      ₹50 discount applied!
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      style={{
                        marginLeft: 'auto',
                        background: 'none',
                        border: 'none',
                        padding: '2px 4px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#D94040',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        flexShrink: 0,
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Red Error Pill Above Submit Button */}
              {submitError && (
                <div
                  role="alert"
                  style={{
                    marginBottom: '14px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#fff5f5',
                    border: '1px solid #fecaca',
                    color: COLORS.accentRed,
                    fontSize: '13px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit Payment Button */}
              <button
                type="submit"
                disabled={isProcessing}
                onMouseEnter={() => setHoveredKey('pay')}
                onMouseLeave={() => setHoveredKey(null)}
                style={{
                  width: '100%',
                  height: '52px',
                  background:
                    hoveredKey === 'pay' && !isProcessing
                      ? 'linear-gradient(135deg, #c93434, #aa2626)'
                      : 'linear-gradient(135deg, #D94040, #c03030)',
                  color: '#FFFFFF',
                  fontSize: '16px',
                  fontWeight: 700,
                  borderRadius: '10px',
                  border: 'none',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  opacity: isProcessing ? 0.85 : 1,
                  boxShadow:
                    hoveredKey === 'pay' && !isProcessing
                      ? '0 8px 22px rgba(217,64,64,0.44)'
                      : '0 4px 16px rgba(217,64,64,0.35)',
                  transform: hoveredKey === 'pay' && !isProcessing ? 'translateY(-1px)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                }}
              >
                {isProcessing ? (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: '2.5px solid rgba(255,255,255,0.3)',
                        borderTopColor: '#FFFFFF',
                        animation: 'spin 0.78s linear infinite',
                        display: 'inline-block',
                      }}
                    />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>Pay ₹{finalAmount} →</span>
                )}
              </button>
            </form>
          </section>

          {/* RIGHT: ORDER SUMMARY STICKY CARD */}
          <aside
            aria-label="Order Summary"
            style={{
              flex: 1,
              position: isCompact ? 'static' : 'sticky',
              top: '80px',
              backgroundColor: COLORS.cardBg,
              borderRadius: '16px',
              border: COLORS.cardBorder,
              boxShadow: COLORS.cardShadow,
              padding: '24px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.7px',
                color: COLORS.primary,
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              Order Summary
            </div>

            <h2
              style={{
                fontSize: '18px',
                fontWeight: 800,
                color: '#0D1A12',
                letterSpacing: '-0.3px',
                lineHeight: 1.3,
                margin: '0 0 14px',
              }}
            >
              Heart &amp; Bone Health Screening Camp
            </h2>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                paddingBottom: '18px',
                borderBottom: '1px solid rgba(0,0,0,0.07)',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '13px', color: '#555555' }}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={COLORS.primary}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Sunday, 6 Dec 2026, 10:00 AM</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '13px', color: '#555555' }}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={COLORS.primary}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>The Pavilion Club, Sector 89, Gurgaon</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#444444' }}>
                <span>Camp Fee</span>
                <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>₹{BASE_PRICE}</span>
              </div>

              {couponApplied === true && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#666666' }}>Coupon discount</span>
                  <span
                    style={{
                      fontSize: '13px',
                      color: '#16a34a',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    -₹{discount}
                  </span>
                </div>
              )}

              <div style={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.08)', margin: '4px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#111111' }}>Total</span>
                <span
                  style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    color: '#0D1A12',
                    letterSpacing: '-0.5px',
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'all 0.2s ease',
                  }}
                >
                  ₹{finalAmount}
                </span>
              </div>
            </div>

            {/* Secured by Cashfree Badge */}
            <div
              style={{
                marginTop: '20px',
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: '#F8FAF8',
                border: '1px solid rgba(0,0,0,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#555555',
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke={COLORS.primary}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Secured by Cashfree</span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
