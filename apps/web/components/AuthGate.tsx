'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';

const PUBLIC_AUTH_ROUTES = ['/login', '/register', '/offline', '/privacy', '/terms'];

export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { user, loading } = useAuth();

  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    if (loading || isPublicAuthRoute) return;
    if (!user) {
      const target =
        pathname && pathname !== '/'
          ? `/login?redirect=${encodeURIComponent(pathname)}`
          : '/login';
      router.replace(target);
    }
  }, [loading, isPublicAuthRoute, user, pathname, router]);

  if (isPublicAuthRoute) {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div
        className="temple-container"
        style={{
          minHeight: '65vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.5rem',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '2px solid rgba(198, 164, 92, 0.25)',
            borderTopColor: 'var(--gold-radiance)',
            animation: 'spin 0.9s linear infinite',
            marginBottom: '1rem',
          }}
        />
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            color: 'var(--gold-radiance)',
            fontSize: '1.05rem',
            margin: 0,
          }}
        >
          {loading ? 'Verifying your sanctuary session...' : 'Redirecting to login...'}
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return <>{children}</>;
}
