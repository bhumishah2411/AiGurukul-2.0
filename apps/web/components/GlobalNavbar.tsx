'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Globe, Menu, X, Sun, Moon, Download } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useThemeMode } from '../lib/theme';
import { useLanguage } from '../lib/language';
import { LANGUAGE_OPTIONS, SITE_I18N } from '../lib/i18n';
import { GurukulLotusLogo } from './LotusLogo';
import { usePwaInstall } from './PwaSupport';

export function GlobalNavbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { user, logout } = useAuth();
  const [theme, toggleTheme] = useThemeMode();
  const isDark = theme === 'dark';
  const { lang, setLang } = useLanguage();
  const tNav = SITE_I18N[lang].nav;
  const { isStandalone, triggerInstall } = usePwaInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileAccountExpanded, setMobileAccountExpanded] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  // Close menus on route change
  useEffect(() => {
    setAccountMenuOpen(false);
    setLangMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close menus on ESC key or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (accountMenuOpen) setAccountMenuOpen(false);
        if (langMenuOpen) setLangMenuOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [mobileMenuOpen, accountMenuOpen, langMenuOpen]);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    router.replace('/login');
  };

  const formatDisplayNameTitleCase = (name?: string | null) => {
    const raw = (name || 'Seeker').trim();
    if (!raw) return 'Seeker';
    return raw
      .split(/\s+/)
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''))
      .join(' ');
  };

  const getRoleLabel = (role?: string) => {
    if (role === 'admin') return tNav.roleAdmin;
    if (role === 'scholar') return tNav.roleScholar;
    return tNav.roleLearner;
  };

  const getStatusLabel = (status?: string) => {
    if (!status || status.toLowerCase() === 'active') return tNav.activeStatus;
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: '/concepts', label: tNav.library },
    { href: '/wisdom', label: tNav.wisdom },
    { href: '/ayurveda', label: tNav.ayurveda },
    { href: '/graph', label: tNav.graph },
    { href: '/quizzes', label: tNav.quizzes },
    { href: '/gamification', label: tNav.games },
    { href: '/languages', label: tNav.translate },
  ];

  const isGraphPage = pathname === '/graph';

  return (
    <header
      className={`global-navbar-header ${isGraphPage ? 'navbar-graph-page' : ''}`}
      style={{
        borderBottom: isDark ? '1px solid rgba(198, 164, 92, 0.22)' : '1px solid rgba(184, 144, 72, 0.3)',
        background: isDark ? 'rgba(18, 16, 12, 0.88)' : 'rgba(243, 236, 221, 0.88)',
        backdropFilter: mobileMenuOpen ? 'none' : 'blur(16px) saturate(135%)',
        WebkitBackdropFilter: mobileMenuOpen ? 'none' : 'blur(16px) saturate(135%)',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: isDark
          ? '0 4px 20px rgba(0, 0, 0, 0.45)'
          : '0 4px 20px rgba(92, 67, 28, 0.06), inset 0 1px 0 rgba(252, 246, 234, 0.6)',
      }}
    >
      {/* Top Sacred Gold Accent Beam */}
      <div
        style={{
          height: '2px',
          width: '100%',
          background: 'linear-gradient(90deg, rgba(200, 150, 62, 0.25), rgba(184, 144, 72, 0.65), rgba(200, 150, 62, 0.25))',
        }}
      />

      <div
        className={`global-navbar-container ${isGraphPage ? 'navbar-graph-container' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '3.6rem',
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 1.25rem',
          gap: '0.75rem',
          width: '100%',
        }}
      >
        {/* Brand Logo (Left) */}
        <Link
          href="/"
          className="navbar-brand-logo"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
            flexShrink: 0,
            transition: 'opacity 0.2s ease, transform 0.2s ease',
          }}
          aria-label="AI Gurukul 2.0 Home"
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.92';
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <GurukulLotusLogo
            width={46}
            height={28}
            isDark={isDark}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
            <span
              className="navbar-brand-title"
              style={{
                fontFamily: "var(--font-cinzel), 'Cinzel', var(--font-noto-serif-devanagari), var(--font-noto-serif-gujarati), serif",
                fontSize: '18px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                lineHeight: 1.1,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                color: isDark ? '#F5EFE4' : '#3A2612',
              }}
            >
              {tNav.brandTitle}
            </span>
            <span
              style={{
                fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', var(--font-noto-sans-devanagari), var(--font-noto-sans-gujarati), sans-serif",
                fontSize: '9px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                color: isDark ? '#C29F5D' : '#825B2D',
                textTransform: 'uppercase',
                lineHeight: 1.1,
              }}
              className="navbar-brand-subtitle"
            >
              {tNav.brandTagline}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links (Centered) */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            flex: '1 1 auto',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            padding: '0.2rem 0',
          }}
          className="desktop-nav"
          aria-label="Primary Navigation"
        >
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '15.5px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? (isDark ? '#D8BC7A' : '#6E4710') : (isDark ? '#F3EBDD' : '#2B2118'),
                  background: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? (isDark ? '2px solid #D8BC7A' : '2px solid #A87928') : '2px solid transparent',
                  padding: '0.35rem 0.55rem',
                  borderRadius: 0,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  position: 'relative',
                  transition: 'color 0.15s ease, border-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = isDark ? '#D8BC7A' : '#6E4710';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = isDark ? '#F3EBDD' : '#2B2118';
                  }
                }}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Side User / Auth Profile Widget & Install CTA (Right-aligned) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem', flexShrink: 0, position: 'relative' }}>
          {!isStandalone && (
            <button
              type="button"
              suppressHydrationWarning
              onClick={triggerInstall}
              aria-label="Install AI Gurukul App"
              title="Install AI Gurukul App"
              className="navbar-auth-desktop navbar-install-desktop-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.36rem',
                padding: '0.36rem 0.78rem',
                borderRadius: '999px',
                background: 'var(--surface-pill)',
                border: '1px solid var(--border-subtle)',
                color: isDark ? '#E6C987' : '#6E4710',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              <Download size={14} strokeWidth={1.85} aria-hidden="true" />
              <span>Install App</span>
            </button>
          )}

          {user ? (
            <div className="navbar-auth-desktop" ref={accountMenuRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.26rem 0.7rem 0.26rem 0.3rem',
                  borderRadius: '999px',
                  background: accountMenuOpen ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-pill)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                    border: '1px solid rgba(184, 144, 72, 0.5)',
                    color: '#2B1D0E',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-serif)',
                    flexShrink: 0,
                  }}
                >
                  {(user.displayName || user.email || 'S').trim().charAt(0).toUpperCase()}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    color: 'var(--text-vellum)',
                    maxWidth: '140px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user.displayName || user.email?.split('@')[0] || 'Seeker'}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--gold-sacred)',
                    transform: accountMenuOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s ease',
                  }}
                >
                  ▾
                </span>
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="User Account Menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 0.55rem)',
                    right: 0,
                    width: '288px',
                    maxWidth: 'calc(100vw - 24px)',
                    borderRadius: '16px',
                    backgroundColor: isDark ? '#1A150F' : '#FAF5EA',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: isDark ? '1px solid rgba(212, 175, 106, 0.28)' : '1px solid rgba(168, 126, 56, 0.28)',
                    boxShadow: isDark
                      ? '0 20px 48px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(0, 0, 0, 0.4)'
                      : '0 18px 42px rgba(58, 38, 18, 0.18)',
                    padding: '18px',
                    isolation: 'isolate',
                    zIndex: 9999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Unified Header: Title Case Name + Muted Email + Top-Right Theme Toggle */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: isDark ? '1px solid rgba(212, 175, 106, 0.16)' : '1px solid rgba(168, 126, 56, 0.22)',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '18px',
                          fontWeight: 600,
                          fontVariant: 'normal',
                          textTransform: 'none',
                          lineHeight: 1.25,
                          color: isDark ? '#F3EBDD' : '#2A1E12',
                          wordBreak: 'break-word',
                        }}
                      >
                        {formatDisplayNameTitleCase(user.displayName || user.email?.split('@')[0])}
                      </div>
                      <div
                        style={{
                          fontSize: '13.5px',
                          opacity: 0.78,
                          color: isDark ? '#D7CCBA' : '#5A4A3A',
                          marginTop: '3px',
                          wordBreak: 'break-all',
                          lineHeight: 1.35,
                        }}
                      >
                        {user.email}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTheme()}
                      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                      style={{
                        width: '32px',
                        height: '32px',
                        minWidth: '32px',
                        minHeight: '32px',
                        borderRadius: '50%',
                        border: isDark ? '1px solid rgba(212, 175, 106, 0.38)' : '1px solid rgba(168, 126, 56, 0.36)',
                        background: isDark ? 'rgba(212, 175, 106, 0.12)' : 'rgba(255, 252, 245, 0.78)',
                        color: isDark ? '#E6C987' : '#5C3D12',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'all 0.16s ease',
                      }}
                    >
                      {isDark ? (
                        <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Clean Account Info Card (Role, Status, Completed) */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      fontSize: '13px',
                      color: isDark ? '#B5AA99' : '#5A4A3A',
                      backgroundColor: isDark ? '#231D14' : '#F2EAD9',
                      border: isDark ? '1px solid rgba(212, 175, 106, 0.16)' : '1px solid rgba(168, 126, 56, 0.18)',
                      borderRadius: '12px',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{tNav.role}</span>
                      <strong style={{ color: isDark ? '#F3EBDD' : '#2A1E12', fontWeight: 700 }}>
                        {getRoleLabel(user.role)}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{tNav.status}</span>
                      <strong
                        style={{
                          color:
                            user.status === 'disabled'
                              ? isDark
                                ? '#F87171'
                                : '#B91C1C'
                              : isDark
                                ? '#6EC28E'
                                : '#4E9F6E',
                          fontWeight: 700,
                        }}
                      >
                        {getStatusLabel(user.status)}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{tNav.completed}</span>
                      <strong style={{ color: isDark ? '#F3EBDD' : '#2A1E12', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {user.loginCount ?? 1}
                      </strong>
                    </div>
                  </div>

                  {/* Language Switcher (Both Learner & Admin) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        opacity: 0.75,
                        color: isDark ? '#D7CCBA' : '#5A4A3A',
                      }}
                    >
                      {tNav.language}
                    </span>
                    <div
                      role="group"
                      aria-label={tNav.language}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '3px',
                        padding: '3px',
                        borderRadius: '9999px',
                        border: isDark ? '1px solid rgba(212, 175, 106, 0.2)' : '1px solid rgba(168, 126, 56, 0.22)',
                        backgroundColor: isDark ? '#15110C' : '#F4EFE2',
                      }}
                    >
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const active = lang === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => setLang(opt.code)}
                            style={{
                              padding: '0.32rem 0.3rem',
                              borderRadius: '9999px',
                              border: active ? '1px solid rgba(168, 126, 56, 0.55)' : '1px solid transparent',
                              background: active
                                ? isDark
                                  ? 'rgba(198, 164, 92, 0.22)'
                                  : 'linear-gradient(135deg, #E2B85E 0%, #C6933A 100%)'
                                : 'transparent',
                              color: active
                                ? isDark
                                  ? '#E6C987'
                                  : '#2A1C0D'
                                : isDark
                                  ? '#B5AA99'
                                  : '#5A4A3A',
                              fontSize: '0.75rem',
                              fontWeight: active ? 700 : 500,
                              letterSpacing: 0,
                              lineHeight: 1.45,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {opt.nativeLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Role-Based Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '2px' }}>
                    <Link
                      href="/gamification"
                      onClick={() => setAccountMenuOpen(false)}
                      className="btn-sacred"
                      style={{
                        width: '100%',
                        textAlign: 'center',
                        padding: '0.56rem 0.9rem',
                        fontSize: '0.84rem',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        boxSizing: 'border-box',
                      }}
                    >
                      {tNav.resumeGame}
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="btn-outline-sacred"
                        style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '0.5rem 0.9rem',
                          fontSize: '0.82rem',
                          borderRadius: '10px',
                          backgroundColor: isDark ? '#15110C' : '#F4EFE2',
                          textDecoration: 'none',
                          boxSizing: 'border-box',
                        }}
                      >
                        {tNav.adminDashboard}
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="btn-outline-sacred"
                      style={{
                        width: '100%',
                        padding: '0.5rem 0.9rem',
                        fontSize: '0.82rem',
                        borderRadius: '10px',
                        backgroundColor: isDark ? '#15110C' : '#F4EFE2',
                        cursor: 'pointer',
                      }}
                    >
                      {tNav.signOut}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div ref={langMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  aria-label={tNav.language}
                  title={tNav.language}
                  aria-expanded={langMenuOpen}
                  aria-haspopup="menu"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.32rem',
                    padding: '0.35rem 0.62rem',
                    borderRadius: '9999px',
                    border: '1px solid var(--border-subtle)',
                    background: langMenuOpen ? 'rgba(229, 188, 100, 0.25)' : 'var(--surface-pill)',
                    color: 'var(--text-vellum)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Globe size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span style={{ textTransform: 'uppercase' }}>{lang}</span>
                </button>

                {langMenuOpen && (
                  <div
                    role="menu"
                    aria-label={tNav.language}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 0.45rem)',
                      right: 0,
                      minWidth: '148px',
                      borderRadius: '12px',
                      backgroundColor: isDark ? '#1A150F' : '#FAF5EA',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      border: isDark ? '1px solid rgba(212, 175, 106, 0.28)' : '1px solid rgba(168, 126, 56, 0.28)',
                      boxShadow: isDark
                        ? '0 20px 48px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(0, 0, 0, 0.4)'
                        : '0 18px 42px rgba(58, 38, 18, 0.18)',
                      padding: '0.35rem',
                      isolation: 'isolate',
                      zIndex: 9999,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                    }}
                  >
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = lang === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setLang(opt.code);
                            setLangMenuOpen(false);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '0.42rem 0.65rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: active
                              ? isDark
                                ? 'rgba(198, 164, 92, 0.2)'
                                : 'rgba(226, 184, 94, 0.28)'
                              : 'transparent',
                            color: active ? (isDark ? '#E6C987' : '#2A1C0D') : 'var(--text-vellum)',
                            fontSize: '0.82rem',
                            fontWeight: active ? 700 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          {opt.nativeLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                href="/login"
                className="btn-sacred"
                style={{
                  padding: '0.36rem 0.95rem',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {tNav.login}
              </Link>
            </div>
          )}

          {/* Mobile/Tablet Compact Install Pill (< 1024px) */}
          {!isStandalone && (
            <button
              type="button"
              suppressHydrationWarning
              onClick={triggerInstall}
              aria-label="Install AI Gurukul App"
              title="Install AI Gurukul App"
              className="navbar-mobile-pill navbar-mobile-install-pill"
              style={{
                display: 'none',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.3rem 0.65rem',
                borderRadius: '999px',
                background: 'var(--surface-pill)',
                border: '1px solid var(--border-subtle)',
                color: isDark ? '#E6C987' : '#6E4710',
                fontSize: '0.76rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                minHeight: '36px',
                flexShrink: 0,
              }}
            >
              <Download size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Install</span>
            </button>
          )}

          {/* Mobile/Tablet Compact Profile or Login Pill (visible < 1024px) */}
          {user ? (
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                setMobileAccountExpanded(true);
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Open profile and menu"
              className="navbar-mobile-pill"
              style={{
                display: 'none',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.22rem 0.55rem 0.22rem 0.24rem',
                borderRadius: '999px',
                background: 'var(--surface-pill)',
                border: '1px solid var(--border-subtle)',
                cursor: 'pointer',
                minHeight: '36px',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                  border: '1px solid rgba(184, 144, 72, 0.5)',
                  color: '#2B1D0E',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-serif)',
                  flexShrink: 0,
                }}
              >
                {(user.displayName || user.email || 'S').trim().charAt(0).toUpperCase()}
              </span>
              <span
                className="navbar-mobile-pill-name"
                style={{
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  color: 'var(--text-vellum)',
                  maxWidth: '88px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {(user.displayName || user.email?.split('@')[0] || 'Seeker').split(' ')[0]}
              </span>
            </button>
          ) : (
            <Link
              href="/login"
              className="btn-outline-sacred navbar-mobile-pill navbar-mobile-login-pill"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.3rem 0.72rem',
                fontSize: '0.78rem',
                borderRadius: '999px',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                minHeight: '36px',
              }}
            >
              {tNav.login}
            </Link>
          )}

          {/* Mobile Menu Toggle Button (Lucide Menu / X) */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            style={{
              background: mobileMenuOpen ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-pill)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--gold-radiance)',
              padding: '0.45rem',
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              minWidth: '40px',
              minHeight: '40px',
              transition: 'all 0.2s ease',
              boxShadow: mobileMenuOpen ? '0 0 12px rgba(198, 164, 92, 0.32)' : 'none',
            }}
            className="mobile-menu-toggle"
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Full-screen Mobile Drawer Overlay with Backdrop Blur */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          style={{
            position: 'fixed',
            inset: 0,
            top: '3.6rem',
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: 'calc(100dvh - 3.6rem)',
            maxHeight: 'calc(100vh - 3.6rem)',
            background: isDark ? 'rgba(24, 19, 13, 0.98)' : 'rgba(250, 245, 234, 0.98)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            isolation: 'isolate',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            padding: '1.25rem 1.25rem 3.5rem',
            borderTop: '1px solid rgba(184, 144, 72, 0.28)',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              paddingBottom: '0.85rem',
              borderBottom: '1px solid rgba(184, 144, 72, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <GurukulLotusLogo width={36} height={22} isDark={isDark} />
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.95rem',
                  color: 'var(--gold-radiance)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Navigation Menu
              </span>
            </div>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setMobileMenuOpen(false)}
              style={{
                background: 'rgba(229, 188, 100, 0.2)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                color: 'var(--gold-radiance)',
                fontSize: '0.85rem',
                cursor: 'pointer',
                padding: '0.35rem 0.65rem',
                fontWeight: 600,
              }}
            >
              ✕ {tNav.close}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.6rem' }}>
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.65rem 0.95rem',
                    borderRadius: '6px',
                    color: isActive ? (isDark ? '#D8BC7A' : '#6E4710') : (isDark ? '#F3EBDD' : '#2B2118'),
                    background: 'transparent',
                    border: 'none',
                    borderBottom: isActive ? (isDark ? '2px solid #D8BC7A' : '2px solid #A87928') : '2px solid transparent',
                    textDecoration: 'none',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 700 : 500,
                    minHeight: '42px',
                    boxShadow: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid rgba(184, 144, 72, 0.28)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            {/* Mobile Drawer Install App Button */}
            {!isStandalone && (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setMobileMenuOpen(false);
                  triggerInstall();
                }}
                style={{
                  width: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.62rem 0.9rem',
                  borderRadius: '10px',
                  border: isDark
                    ? '1px solid rgba(212, 175, 106, 0.36)'
                    : '1px solid rgba(168, 126, 56, 0.38)',
                  background: isDark
                    ? 'rgba(198, 164, 92, 0.16)'
                    : 'rgba(229, 188, 100, 0.24)',
                  color: isDark ? '#E6C987' : '#6E4710',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Download size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>Install App</span>
              </button>
            )}

            {/* Theme Toggle inside Mobile Drawer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '10px',
                background: 'var(--surface-glass)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-vellum)' }}>
                {isDark ? 'Dark Theme' : 'Light Theme'}
              </span>
              <button
                type="button"
                onClick={() => toggleTheme()}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.75rem',
                  minHeight: '36px',
                  borderRadius: '9999px',
                  border: '1px solid var(--border-subtle)',
                  background: isDark ? 'rgba(198, 164, 92, 0.2)' : 'rgba(229, 188, 100, 0.26)',
                  color: isDark ? '#E6C987' : '#5C3D12',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {isDark ? (
                  <>
                    <Sun size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>

            <div
              style={{
                fontSize: '0.75rem',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
              }}
            >
              {tNav.language}
            </div>
            <div
              role="group"
              aria-label={tNav.language}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '4px',
                padding: '4px',
                borderRadius: '9999px',
                border: '1px solid var(--border-subtle)',
                background: isDark ? 'rgba(18, 16, 12, 0.72)' : 'rgba(232, 214, 178, 0.35)',
              }}
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    style={{
                      padding: '0.42rem 0.45rem',
                      borderRadius: '9999px',
                      border: active ? '1px solid rgba(168, 126, 56, 0.55)' : '1px solid transparent',
                      background: active
                        ? isDark
                          ? 'rgba(198, 164, 92, 0.22)'
                          : 'linear-gradient(135deg, #E2B85E 0%, #C6933A 100%)'
                        : 'transparent',
                      color: active ? (isDark ? '#E6C987' : '#2A1C0D') : 'var(--text-vellum)',
                      fontSize: '0.82rem',
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {opt.nativeLabel}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                fontSize: '0.75rem',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
              }}
            >
              {tNav.seekerIdentity}
            </div>

            {user ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => setMobileAccountExpanded((p) => !p)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    background: 'var(--surface-glass)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                        border: '1px solid rgba(184, 144, 72, 0.5)',
                        color: '#2B1D0E',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-serif)',
                      }}
                    >
                      {(user.displayName || user.email || 'S').trim().charAt(0).toUpperCase()}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-vellum)' }}>
                      {user.displayName || user.email?.split('@')[0] || 'Seeker'}
                    </span>
                  </div>
                  <span style={{ color: 'var(--gold-sacred)', fontSize: '0.8rem' }}>
                    {mobileAccountExpanded ? '▴' : '▾'}
                  </span>
                </button>

                {mobileAccountExpanded && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: 'var(--surface-glass-strong)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: isDark ? '#F3EBDD' : '#2A1E12', fontSize: '0.96rem', textTransform: 'none' }}>
                        {formatDisplayNameTitleCase(user.displayName || user.email?.split('@')[0])}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dust)', wordBreak: 'break-all' }}>
                        {user.email}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-dust)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{tNav.role}: <strong style={{ color: 'var(--text-vellum)' }}>{getRoleLabel(user.role)}</strong></span>
                      <span>{tNav.status}: <strong style={{ color: isDark ? '#6EC28E' : '#4E9F6E' }}>{getStatusLabel(user.status)}</strong></span>
                      <span>{tNav.completed}: <strong style={{ color: 'var(--text-vellum)' }}>{user.loginCount ?? 1}</strong></span>
                    </div>
                    <Link
                      href="/gamification"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-sacred"
                      style={{ textAlign: 'center', padding: '0.55rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.85rem' }}
                    >
                      {tNav.resumeGame}
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline-sacred"
                        style={{ textAlign: 'center', padding: '0.5rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.84rem' }}
                      >
                        {tNav.adminDashboard}
                      </Link>
                    )}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={handleSignOut}
                      className="btn-outline-sacred"
                      style={{ padding: '0.5rem', fontSize: '0.84rem', borderRadius: '8px', cursor: 'pointer' }}
                    >
                      {tNav.signOut}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex' }}>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-sacred"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  {tNav.login}
                </Link>
              </div>
            )}

            <div
              style={{
                fontSize: '0.75rem',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginTop: '0.5rem',
              }}
            >
              {tNav.sanctumShortcuts}
            </div>
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                color: 'var(--text-vellum)',
                fontSize: '0.95rem',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                background: 'var(--surface-glass)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span>🏛️</span>
              <span>{tNav.sanctumHomeOverview}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

