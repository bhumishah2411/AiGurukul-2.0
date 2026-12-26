'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { apiClient, resetRefreshCooldown } from '../lib/api';
import { clearClientQuizSessionsAndCache } from '../lib/session-cleanup';
import {
  UserDTO,
  RegisterRequestDTO,
  LoginRequestDTO,
  SimpleLoginRequestDTO,
  AuthResponseData,
} from '@ai-gurukul/types';

const TOKEN_KEY = 'aigurukul_access_token';
const USER_KEY = 'aigurukul_user';
const AUTH_EVENT = 'aigurukul_auth_state_changed';

function getStoredUser(): UserDTO | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserDTO) : null;
  } catch {
    return null;
  }
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function notifyAuthState(user: UserDTO | null) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { user } }));
  }
}

let inFlightProfilePromise: Promise<any> | null = null;
let hasCompletedInitialVerify = false;
let authGeneration = 0;

export function useAuth() {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Synchronize auth state on mount and subscribe to cross-component auth events
  useEffect(() => {
    const cached = getStoredUser();
    const token = getStoredToken();

    if (cached && token) {
      setUser(cached);
      setLoading(false);
    } else if (!cached && !token) {
      setUser(null);
      setLoading(false);
    }

    const handleAuthChange = () => {
      const current = getStoredUser();
      setUser(current);
      setLoading(false);
    };

    window.addEventListener(AUTH_EVENT, handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    return () => {
      window.removeEventListener(AUTH_EVENT, handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  const fetchProfile = useCallback(async (force = false) => {
    if (typeof window === 'undefined') return;

    const cached = getStoredUser();
    const token = getStoredToken();

    // Never call /auth/me when no session token/user exists (prevents spurious 401 + refresh loops)
    if (!force && !token && !cached) {
      hasCompletedInitialVerify = true;
      if (mountedRef.current) {
        setUser(null);
        setLoading(false);
      }
      return;
    }

    // Avoid redundant /auth/me calls across multiple mounted components once initial verify ran
    if (!force && hasCompletedInitialVerify) {
      if (mountedRef.current) {
        setUser(cached);
        setLoading(false);
      }
      return;
    }

    const startGen = authGeneration;
    if (mountedRef.current && !cached) {
      setLoading(true);
    }
    setError(null);

    if (!inFlightProfilePromise) {
      inFlightProfilePromise = apiClient<{
        authenticated: boolean;
        user: UserDTO | null;
        accessToken?: string;
      }>('/auth/session').finally(() => {
        inFlightProfilePromise = null;
      });
    }

    const res = await inFlightProfilePromise;
    hasCompletedInitialVerify = true;

    // Discard stale responses if login/logout/account switch happened while in flight
    if (startGen !== authGeneration) {
      if (mountedRef.current) setLoading(false);
      return;
    }

    if (res.success && res.data?.authenticated && res.data.user) {
      const activeUser = res.data.user;
      if (res.data.accessToken) {
        localStorage.setItem(TOKEN_KEY, res.data.accessToken);
      }
      localStorage.setItem(USER_KEY, JSON.stringify(activeUser));
      notifyAuthState(activeUser);
      if (mountedRef.current) {
        setUser(activeUser);
      }
    } else if (
      (res.success && res.data && !res.data.authenticated) ||
      res.error?.code === 'UNAUTHORIZED'
    ) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      notifyAuthState(null);
      if (mountedRef.current) {
        setUser(null);
      }
    }

    if (mountedRef.current) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile(false);
  }, [fetchProfile]);

  const applyAuthenticatedSession = useCallback(
    (authenticatedUser: UserDTO, accessToken?: string) => {
      authGeneration += 1;
      hasCompletedInitialVerify = true;
      inFlightProfilePromise = null;
      resetRefreshCooldown();

      if (typeof window !== 'undefined') {
        const previousUser = getStoredUser();
        if (previousUser?.id && previousUser.id !== authenticatedUser.id) {
          clearClientQuizSessionsAndCache(previousUser.id);
        }
        if (accessToken) {
          localStorage.setItem(TOKEN_KEY, accessToken);
        }
        localStorage.setItem(USER_KEY, JSON.stringify(authenticatedUser));
        notifyAuthState(authenticatedUser);
      }

      if (mountedRef.current) {
        setUser(authenticatedUser);
        setLoading(false);
      }
    },
    []
  );

  const quickLogin = async (dto: SimpleLoginRequestDTO): Promise<UserDTO | null> => {
    if (submitting) return null;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiClient<AuthResponseData>('/auth/quick-login', {
        method: 'POST',
        body: JSON.stringify(dto),
      });

      if (res.success && res.data?.user) {
        applyAuthenticatedSession(res.data.user, res.data.tokens?.accessToken);
        return res.data.user;
      }

      if (mountedRef.current) {
        setError(res.error?.message || 'Unable to sign in');
      }
      return null;
    } catch {
      if (mountedRef.current) {
        setError('Unable to reach server. Please try again.');
      }
      return null;
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const googleLogin = async (idToken: string): Promise<UserDTO | null> => {
    if (submitting) return null;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiClient<AuthResponseData>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });

      if (res.success && res.data?.user) {
        applyAuthenticatedSession(res.data.user, res.data.tokens?.accessToken);
        return res.data.user;
      }

      if (mountedRef.current) {
        setError(res.error?.message || 'Google authentication failed');
      }
      return null;
    } catch {
      if (mountedRef.current) {
        setError('Unable to reach server for Google authentication.');
      }
      return null;
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const login = async (dto: LoginRequestDTO): Promise<boolean> => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiClient<AuthResponseData>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(dto),
      });

      if (res.success && res.data?.user) {
        applyAuthenticatedSession(res.data.user, res.data.tokens?.accessToken);
        return true;
      }

      if (mountedRef.current) {
        setError(res.error?.message || 'Authentication failed');
      }
      return false;
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const register = async (dto: RegisterRequestDTO): Promise<boolean> => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiClient<AuthResponseData>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(dto),
      });

      if (res.success && res.data?.user) {
        applyAuthenticatedSession(res.data.user, res.data.tokens?.accessToken);
        return true;
      }

      if (mountedRef.current) {
        setError(res.error?.message || 'Registration failed');
      }
      return false;
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const logout = async (): Promise<void> => {
    authGeneration += 1;
    hasCompletedInitialVerify = false;
    inFlightProfilePromise = null;
    setSubmitting(true);

    const previousUserId = user?.id || getStoredUser()?.id;
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during logout
    }

    if (typeof window !== 'undefined') {
      clearClientQuizSessionsAndCache(previousUserId);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new CustomEvent('aigurukul_user_logout', { detail: { previousUserId } }));
      notifyAuthState(null);
    }

    if (mountedRef.current) {
      setUser(null);
      setLoading(false);
      setSubmitting(false);
    }
  };

  return {
    user,
    isAuthenticated: Boolean(user),
    loading,
    submitting,
    error,
    quickLogin,
    googleLogin,
    login,
    register,
    logout,
    refreshProfile: () => fetchProfile(true),
  };
}
