'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useLanguage } from '../../../lib/language';
import { SITE_I18N } from '../../../lib/i18n';
import { validateEmailAddress } from '../../../lib/email-validation';
import { GoogleContinueButton } from '../../../components/auth/GoogleContinueButton';
import { WisdomPersona } from '@ai-gurukul/types';

export default function RegisterPage() {
  const router = useRouter();
  const { register, googleLogin, loading, submitting, error } = useAuth();
  const { lang } = useLanguage();
  const tAuth = SITE_I18N[lang].auth;
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [preferredPersona, setPreferredPersona] = useState<WisdomPersona>('krishna');
  const [success, setSuccess] = useState(false);

  const emailCheck = useMemo(() => validateEmailAddress(email), [email]);
  const showLiveEmailStatus = email.trim().length > 0 && (emailTouched || email.includes('@') || email.trim().length >= 3);

  const handleGoogleCredential = async (idToken: string) => {
    setValidationError(null);
    setGoogleNotice(null);
    const okUser = await googleLogin(idToken);
    if (okUser) {
      setSuccess(true);
      const redirectUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      router.replace(redirectUrl || '/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setGoogleNotice(null);
    setEmailTouched(true);

    if (!emailCheck.isValid) {
      setValidationError(emailCheck.message || tAuth.emailError);
      return;
    }

    const ok = await register({
      email: email.trim().toLowerCase(),
      password,
      displayName,
      preferredPersona,
    });
    if (ok) {
      setSuccess(true);
      const redirectUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      setTimeout(() => {
        router.push(redirectUrl || '/');
      }, 800);
    }
  };

  return (
    <div className="auth-page-shell">
      <div className="temple-card auth-card auth-card-register">
        <div style={{ marginBottom: '1.1rem' }}>
          <span className="badge">{tAuth.sacredEnrollment}</span>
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
          {tAuth.beginQuest}
        </h1>
        <p style={{ color: 'var(--text-dust)', fontSize: '0.93rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {tAuth.registerSubtitle}
        </p>

        {(validationError || googleNotice || error) && (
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
            <span>{validationError || googleNotice || error}</span>
          </div>
        )}

        {success && (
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
            <span>Enrollment complete. Preparing your sanctum...</span>
          </div>
        )}

        <GoogleContinueButton
          disabled={loading || submitting}
          onCredential={handleGoogleCredential}
          onError={(msg) => setGoogleNotice(msg)}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            margin: '1.1rem 0',
            color: 'var(--text-dust)',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          <span style={{ flex: 1, height: '1px', background: 'var(--border-soft)' }} />
          <span>or register with email</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border-soft)' }} />
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              {tAuth.fullNameLabel}
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              maxLength={50}
              className="input-sacred"
              placeholder={tAuth.fullNamePlaceholder}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              {tAuth.emailLabel}
            </label>
            <input
              id="register-email"
              type="email"
              required
              className="input-sacred"
              placeholder={tAuth.emailPlaceholder}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={emailCheck.status === 'invalid'}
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
                role="status"
                aria-live="polite"
                style={{
                  marginTop: '0.4rem',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.35rem',
                  color: emailCheck.isValid ? 'var(--accent-teal-text, #0F766E)' : 'var(--accent-red-title, #DC2626)',
                  fontWeight: 600,
                }}
              >
                {emailCheck.isValid ? (
                  <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <XCircle size={14} strokeWidth={2} aria-hidden="true" />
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

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password (Min 8 characters)
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              className="input-sacred"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-persona">
              Chosen Wisdom Guide (Persona)
            </label>
            <select
              id="register-persona"
              className="input-sacred"
              value={preferredPersona}
              onChange={(e) => setPreferredPersona(e.target.value as WisdomPersona)}
              style={{ cursor: 'pointer' }}
            >
              <option value="krishna" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Lord Krishna – Bhagavad Gita &amp; Dharma
              </option>
              <option value="chanakya" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Chanakya – Strategic Intellect &amp; Neeti
              </option>
              <option value="vaidya" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Vaidya – Ayurveda &amp; Holistic Balance
              </option>
              <option value="vyasa" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Sage Vyasa – Epic Narratives &amp; Mahabharata
              </option>
              <option value="patanjali" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Patanjali – Yoga Sutras &amp; Mental Mastery
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-sacred"
            disabled={loading}
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.82rem' }}
          >
            {loading ? tAuth.creatingAccount : tAuth.enrollBtn}
          </button>
        </form>

        <div style={{ marginTop: '1.35rem', fontSize: '0.88rem', color: 'var(--text-dust)' }}>
          {tAuth.alreadyHaveAccount}{' '}
          <Link href="/login" style={{ fontWeight: 600 }}>
            {tAuth.logInLink}
          </Link>
        </div>
      </div>
    </div>
  );
}
