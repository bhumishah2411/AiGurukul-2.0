'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useLanguage } from '../../../lib/language';
import { SITE_I18N } from '../../../lib/i18n';
import { validateEmailAddress } from '../../../lib/email-validation';
import { GoogleContinueButton } from '../../../components/auth/GoogleContinueButton';

export default function LoginPage() {
  const router = useRouter();
  const { user, quickLogin, googleLogin, loading, submitting, error } = useAuth();
  const { lang } = useLanguage();
  const tAuth = SITE_I18N[lang].auth;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submitInFlightRef = useRef(false);

  const emailCheck = useMemo(() => validateEmailAddress(email), [email]);

  // If already logged in, navigate immediately to the appropriate dashboard
  useEffect(() => {
    if (!loading && user && !isRedirecting) {
      const redirectUrl =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect')
          : null;
      if (user.role === 'admin') {
        router.replace(redirectUrl || '/admin');
      } else {
        router.replace(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/');
      }
    }
  }, [loading, user, isRedirecting, router]);

  const handleGoogleCredential = async (idToken: string) => {
    if (submitInFlightRef.current || submitting) return;
    setValidationError(null);
    setGoogleNotice(null);
    submitInFlightRef.current = true;
    try {
      const authenticatedUser = await googleLogin(idToken);
      if (authenticatedUser) {
        setIsRedirecting(true);
        const redirectUrl =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('redirect')
            : null;
        if (authenticatedUser.role === 'admin') {
          router.replace(redirectUrl || '/admin');
        } else {
          router.replace(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/');
        }
      }
    } finally {
      submitInFlightRef.current = false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current || submitting) return;
    setValidationError(null);
    setGoogleNotice(null);
    setEmailTouched(true);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setValidationError(tAuth.nameError);
      return;
    }

    const check = validateEmailAddress(trimmedEmail);
    if (!check.isValid) {
      setValidationError(check.message || tAuth.emailError);
      return;
    }

    submitInFlightRef.current = true;
    try {
      const authenticatedUser = await quickLogin({
        fullName: trimmedName,
        email: trimmedEmail,
      });

      if (authenticatedUser) {
        setIsRedirecting(true);
        const isAdmin = authenticatedUser.role === 'admin';
        const redirectUrl =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('redirect')
            : null;

        if (isAdmin) {
          router.replace(redirectUrl || '/admin');
        } else {
          router.replace(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/');
        }
      }
    } finally {
      submitInFlightRef.current = false;
    }
  };

  const displayError = validationError || googleNotice || error;
  const isBusy = submitting || isRedirecting;
  const showLiveEmailStatus = email.trim().length > 0 && (emailTouched || email.includes('@') || email.trim().length >= 3);

  return (
    <div className="auth-page-shell">
      <div className="temple-card auth-card">
        <div style={{ marginBottom: '1.15rem' }}>
          <span className="badge">{tAuth.sanctumAccess}</span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.55rem, 3.8vw, 1.95rem)',
            marginBottom: '0.5rem',
            lineHeight: 1.22,
            textWrap: 'balance',
          }}
          className="gold-gradient-text"
        >
          {tAuth.welcomePrefix}{' '}
          <span style={{ whiteSpace: 'nowrap' }}>{tAuth.brandName}</span>
        </h1>
        <p style={{ color: 'var(--text-dust)', fontSize: '0.94rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {tAuth.loginSubtitle}
        </p>

        {displayError && (
          <div
            role="alert"
            style={{
              padding: '0.8rem 0.9rem',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--accent-red-title)',
              fontSize: '0.88rem',
              marginBottom: '1.25rem',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertTriangle size={16} strokeWidth={1.6} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>{displayError}</span>
          </div>
        )}

        {isRedirecting && (
          <div
            role="status"
            style={{
              padding: '0.8rem',
              borderRadius: '8px',
              background: 'rgba(58, 155, 140, 0.15)',
              border: '1px solid var(--accent-vaidya)',
              color: 'var(--gold-radiance)',
              fontSize: '0.88rem',
              marginBottom: '1.25rem',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
            }}
          >
            <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{tAuth.enteringSanctum}</span>
          </div>
        )}

        <GoogleContinueButton
          disabled={isBusy}
          onCredential={handleGoogleCredential}
          onError={(msg) => setGoogleNotice(msg)}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            margin: '1.15rem 0',
            color: 'var(--text-dust)',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          <span style={{ flex: 1, height: '1px', background: 'var(--border-soft)' }} />
          <span>or continue with email</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border-soft)' }} />
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-fullname">
              {tAuth.fullNameLabel}
            </label>
            <input
              id="login-fullname"
              type="text"
              required
              autoComplete="name"
              className="input-sacred"
              placeholder={tAuth.fullNamePlaceholder}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              {tAuth.emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              className="input-sacred"
              placeholder={tAuth.emailPlaceholder}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={emailCheck.status === 'invalid'}
              aria-describedby={showLiveEmailStatus ? 'login-email-status' : undefined}
              style={{
                borderColor:
                  showLiveEmailStatus && emailCheck.status === 'valid'
                    ? 'rgba(15, 118, 110, 0.6)'
                    : showLiveEmailStatus && emailCheck.status === 'invalid'
                      ? 'rgba(220, 38, 38, 0.65)'
                      : undefined,
              }}
            />

            {showLiveEmailStatus && emailCheck.status !== 'empty' && (
              <div
                id="login-email-status"
                role="status"
                aria-live="polite"
                style={{
                  marginTop: '0.42rem',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.38rem',
                  color: emailCheck.isValid ? 'var(--accent-teal-text, #0F766E)' : 'var(--accent-red-title, #DC2626)',
                  fontWeight: 600,
                }}
              >
                {emailCheck.isValid ? (
                  <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0 }} />
                ) : (
                  <XCircle size={14} strokeWidth={2} aria-hidden="true" style={{ flexShrink: 0 }} />
                )}
                <span>{emailCheck.message}</span>
                {emailCheck.suggestion && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(emailCheck.suggestion!);
                      setValidationError(null);
                    }}
                    style={{
                      padding: '0.12rem 0.48rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(15, 118, 110, 0.4)',
                      background: 'rgba(15, 118, 110, 0.1)',
                      color: '#0F766E',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Use {emailCheck.suggestion}
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-sacred"
            disabled={isBusy}
            style={{
              width: '100%',
              marginTop: '0.75rem',
              padding: '0.82rem',
              fontSize: '0.96rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            {isBusy ? (
              <>
                <span
                  aria-hidden="true"
                  style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    border: '2px solid rgba(18, 16, 12, 0.35)',
                    borderTopColor: '#12100C',
                    display: 'inline-block',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <span>{tAuth.signingIn}</span>
              </>
            ) : (
              tAuth.continueBtn
            )}
          </button>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </form>
      </div>
    </div>
  );
}
