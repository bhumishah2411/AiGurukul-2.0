'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, WifiOff, Home } from 'lucide-react';
import { GurukulLotusLogo } from '../../components/LotusLogo';
import { useThemeMode } from '../../lib/theme';

export default function OfflinePage() {
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';

  const handleRetry = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100dvh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        width: '100%',
      }}
    >
      <div
        className="temple-card"
        style={{
          maxWidth: '460px',
          width: '100%',
          padding: '2.25rem 1.75rem',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.85rem',
        }}
      >
        <GurukulLotusLogo width={56} height={34} isDark={isDark} title="AI Gurukul" />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.28rem 0.75rem',
            borderRadius: '999px',
            background: 'var(--surface-pill)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--gold-radiance)',
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <WifiOff size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>Offline Mode</span>
        </div>

        <h1
          className="gold-gradient-text"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.5rem, 3.8vw, 1.95rem)',
            margin: 0,
            lineHeight: 1.2,
          }}
        >
          You&apos;re Currently Offline
        </h1>

        <p
          style={{
            color: 'var(--text-dust)',
            fontSize: '0.94rem',
            lineHeight: 1.55,
            margin: '0 0 0.5rem 0',
          }}
        >
          Please reconnect to Wi-Fi or mobile data to access AI Gurukul wisdom, quizzes, and interactive tools.
        </p>

        <form
          onSubmit={handleRetry}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
            flexWrap: 'wrap',
            width: '100%',
            marginTop: '0.25rem',
          }}
        >
          <button
            type="submit"
            className="btn-sacred"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              padding: '0.65rem 1.25rem',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={15} strokeWidth={1.9} aria-hidden="true" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="btn-outline-sacred"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.62rem 1.15rem',
              fontSize: '0.9rem',
              textDecoration: 'none',
            }}
          >
            <Home size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>Home</span>
          </Link>
        </form>
      </div>
    </div>
  );
}
