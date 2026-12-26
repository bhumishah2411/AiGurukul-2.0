'use client';

import { useEffect, useRef, useState } from 'react';
import { apiClient } from '../../lib/api';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              width?: number;
              logo_alignment?: 'left' | 'center';
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export interface GoogleContinueButtonProps {
  disabled?: boolean;
  onCredential: (idToken: string) => void | Promise<void>;
  onError?: (message: string) => void;
}

const GSI_SCRIPT_ID = 'google-identity-services-script';

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = GSI_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
    document.head.appendChild(script);
  });
}

function sanitizeGoogleClientId(raw?: string | null): string | null {
  const val = raw?.trim();
  if (!val || val.includes('your_client_id_here')) return null;
  return val;
}

export function GoogleContinueButton({
  disabled = false,
  onCredential,
  onError,
}: GoogleContinueButtonProps) {
  const envClientId = sanitizeGoogleClientId(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
  const [clientId, setClientId] = useState<string | null>(envClientId);
  const [gisReady, setGisReady] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  useEffect(() => {
    let cancelled = false;
    if (envClientId) {
      setClientId(envClientId);
      return;
    }
    apiClient<{ enabled: boolean; clientId: string | null }>('/auth/google/config')
      .then((res) => {
        const apiId = res.success && res.data?.enabled ? sanitizeGoogleClientId(res.data.clientId) : null;
        if (!cancelled && apiId) {
          setClientId(apiId);
        }
      })
      .catch(() => {
        // Silently leave clientId null when API config endpoint is unreachable
      });
    return () => {
      cancelled = true;
    };
  }, [envClientId]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;
    let cancelled = false;

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) {
              void callbackRef.current(response.credential);
            } else {
              onError?.('Google Sign-In did not return a valid credential.');
            }
          },
        });
        containerRef.current.innerHTML = '';
        const targetWidth = Math.min(376, Math.max(240, containerRef.current.offsetWidth || 360));
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: targetWidth,
          logo_alignment: 'center',
        });
        setGisReady(true);
      })
      .catch(() => {
        if (!cancelled) setGisReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, onError]);

  const handleFallbackClick = () => {
    if (disabled) return;
    if (clientId && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
      return;
    }
    onError?.(
      'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID and NEXT_PUBLIC_GOOGLE_CLIENT_ID to your .env file, or sign in below using a valid email / Gmail ID.'
    );
  };

  return (
    <div style={{ width: '100%' }}>
      {clientId && (
        <div
          ref={containerRef}
          style={{
            display: gisReady ? 'flex' : 'none',
            justifyContent: 'center',
            width: '100%',
            minHeight: '44px',
            pointerEvents: disabled ? 'none' : 'auto',
            opacity: disabled ? 0.6 : 1,
          }}
        />
      )}

      {(!clientId || !gisReady) && (
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleFallbackClick}
          disabled={disabled}
          style={{
            width: '100%',
            minHeight: '44px',
            padding: '0.68rem 1rem',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--surface-input)',
            color: 'var(--text-vellum)',
            fontSize: '0.92rem',
            fontWeight: 600,
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
            transition: 'border-color 0.2s ease, background 0.2s ease',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      )}
    </div>
  );
}
