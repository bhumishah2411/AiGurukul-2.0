'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Download, Monitor, Share, PlusSquare, X } from 'lucide-react';
import { useThemeMode } from '../lib/theme';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type InstallModalKind = 'ios' | 'desktop' | null;

interface PwaInstallContextValue {
  isStandalone: boolean;
  canPromptNatively: boolean;
  isIosSafari: boolean;
  triggerInstall: () => void;
}

const PwaInstallContext = createContext<PwaInstallContextValue>({
  isStandalone: false,
  canPromptNatively: false,
  isIosSafari: false,
  triggerInstall: () => {},
});

export function usePwaInstall() {
  return useContext(PwaInstallContext);
}

function checkStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const displayModeStandalone =
    typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  return Boolean(displayModeStandalone || nav.standalone === true);
}

function checkIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIosDevice =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (!isIosDevice) return false;
  const isThirdPartyIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(ua);
  return !isThirdPartyIosBrowser && /Safari/i.test(ua);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';

  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [modalKind, setModalKind] = useState<InstallModalKind>(null);

  // Register lightweight service worker in production; clean up any stale SW/caches in dev
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Non-blocking: ignore if browser disallows service workers
      });
    } else {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          regs.forEach((reg) => {
            void reg.unregister();
          });
        })
        .catch(() => {});

      if ('caches' in window) {
        caches
          .keys()
          .then((keys) => {
            keys
              .filter((key) => key.startsWith('ag-'))
              .forEach((key) => {
                void caches.delete(key);
              });
          })
          .catch(() => {});
      }
    }
  }, []);

  // Track standalone state, iOS Safari, and global beforeinstallprompt event
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsStandalone(checkStandaloneMode());
    setIsIosSafari(checkIosSafari());

    const mql = typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)')
      : null;

    const handleDisplayModeChange = () => {
      setIsStandalone(checkStandaloneMode());
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setModalKind(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (mql?.addEventListener) {
      mql.addEventListener('change', handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (mql?.removeEventListener) {
        mql.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  // Close install instructions modal on Escape
  useEffect(() => {
    if (!modalKind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalKind(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalKind]);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        if (choice.outcome === 'accepted') {
          setIsStandalone(true);
          setModalKind(null);
        }
        return;
      } catch {
        setDeferredPrompt(null);
      }
    }

    if (checkIosSafari()) {
      setModalKind('ios');
    } else {
      setModalKind('desktop');
    }
  }, [deferredPrompt]);

  return (
    <PwaInstallContext.Provider
      value={{
        isStandalone,
        canPromptNatively: Boolean(deferredPrompt),
        isIosSafari,
        triggerInstall,
      }}
    >
      {children}

      {modalKind && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install AI Gurukul App"
          onClick={() => setModalKind(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: isDark ? 'rgba(8, 7, 5, 0.72)' : 'rgba(43, 33, 24, 0.45)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '410px',
              borderRadius: '18px',
              backgroundColor: isDark ? '#1A150F' : '#FAF5EA',
              border: isDark
                ? '1px solid rgba(212, 175, 106, 0.34)'
                : '1px solid rgba(168, 126, 56, 0.34)',
              boxShadow: isDark
                ? '0 24px 56px rgba(0, 0, 0, 0.78)'
                : '0 22px 50px rgba(58, 38, 18, 0.22)',
              padding: '1.35rem 1.4rem',
              color: isDark ? '#F3EBDD' : '#2B2118',
              isolation: 'isolate',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    background: isDark ? 'rgba(212, 175, 106, 0.16)' : 'rgba(200, 150, 62, 0.16)',
                    border: isDark
                      ? '1px solid rgba(212, 175, 106, 0.32)'
                      : '1px solid rgba(168, 126, 56, 0.32)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isDark ? '#E6C987' : '#8A5E1B',
                    flexShrink: 0,
                  }}
                >
                  <Download size={16} strokeWidth={1.85} />
                </span>
                <h2
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.12rem',
                    fontWeight: 700,
                    color: isDark ? '#E6C987' : '#6E4710',
                  }}
                >
                  Install AI Gurukul App
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setModalKind(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: isDark ? '#B5AA99' : '#5A4A3A',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            {modalKind === 'ios' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '12px',
                    backgroundColor: isDark ? '#231D14' : '#F2EAD9',
                    border: isDark
                      ? '1px solid rgba(212, 175, 106, 0.2)'
                      : '1px solid rgba(168, 126, 56, 0.22)',
                    fontSize: '0.88rem',
                    lineHeight: 1.4,
                  }}
                >
                  <Share size={17} strokeWidth={1.85} style={{ color: isDark ? '#E6C987' : '#8A5E1B', flexShrink: 0 }} aria-hidden="true" />
                  <span>
                    <strong>1.</strong> Tap the <strong>Share</strong> button at the bottom of Safari.
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '12px',
                    backgroundColor: isDark ? '#231D14' : '#F2EAD9',
                    border: isDark
                      ? '1px solid rgba(212, 175, 106, 0.2)'
                      : '1px solid rgba(168, 126, 56, 0.22)',
                    fontSize: '0.88rem',
                    lineHeight: 1.4,
                  }}
                >
                  <PlusSquare size={17} strokeWidth={1.85} style={{ color: isDark ? '#E6C987' : '#8A5E1B', flexShrink: 0 }} aria-hidden="true" />
                  <span>
                    <strong>2.</strong> Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.65rem',
                    padding: '0.78rem 0.9rem',
                    borderRadius: '12px',
                    backgroundColor: isDark ? '#231D14' : '#F2EAD9',
                    border: isDark
                      ? '1px solid rgba(212, 175, 106, 0.2)'
                      : '1px solid rgba(168, 126, 56, 0.22)',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                  }}
                >
                  <Monitor size={17} strokeWidth={1.85} style={{ color: isDark ? '#E6C987' : '#8A5E1B', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>
                    Click the <strong>Install</strong> icon in the browser address bar, or open the browser menu &rarr; <strong>Install AI Gurukul</strong>.
                  </span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.78rem',
                    lineHeight: 1.45,
                    color: isDark ? '#B5AA99' : '#5A4A3A',
                  }}
                >
                  If you&apos;ve already installed the app on this device, launch it directly from your desktop or home screen.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setModalKind(null)}
                className="btn-sacred"
                style={{
                  padding: '0.48rem 1.15rem',
                  fontSize: '0.84rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                }}
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </PwaInstallContext.Provider>
  );
}

export const PwaSupport = PwaProvider;
export default PwaProvider;
