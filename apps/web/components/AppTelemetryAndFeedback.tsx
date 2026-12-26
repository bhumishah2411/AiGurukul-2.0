'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquare, Sparkles, X } from 'lucide-react';
import { ActivityEventType, ActivityFeature, FeedbackCategory } from '@ai-gurukul/types';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../lib/api';
import { trackActivity } from '../lib/activity';

function mapPathToTelemetry(pathname: string): {
  feature: ActivityFeature;
  eventType: ActivityEventType;
  label: string;
} | null {
  if (
    !pathname ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/offline')
  ) {
    return null;
  }
  if (pathname.startsWith('/concepts')) {
    return { feature: 'library', eventType: 'scripture_read', label: 'Digital Scripture Library' };
  }
  if (pathname.startsWith('/languages')) {
    return { feature: 'translation', eventType: 'translation_used', label: 'Translation Studio' };
  }
  if (pathname.startsWith('/wisdom')) {
    return { feature: 'mentor', eventType: 'page_view', label: 'AI Wisdom Mentors' };
  }
  if (pathname.startsWith('/ayurveda')) {
    return { feature: 'ayurveda', eventType: 'ayurveda_view', label: 'Ayurveda Studio' };
  }
  if (pathname.startsWith('/graph')) {
    return { feature: 'graph', eventType: 'graph_interaction', label: 'Vedic Knowledge Graph' };
  }
  if (pathname.startsWith('/quizzes')) {
    return { feature: 'quiz', eventType: 'page_view', label: 'Sacred Quizzes' };
  }
  if (pathname.startsWith('/gamification')) {
    return { feature: 'gamification', eventType: 'gamification_event', label: 'Gamification Sanctuary' };
  }
  return { feature: 'general', eventType: 'page_view', label: pathname === '/' ? 'Home Sanctuary' : pathname };
}

export function AppTelemetryAndFeedback() {
  const pathname = usePathname() || '/';
  const { user } = useAuth();
  const routeStartRef = useRef<{ path: string; startedAt: number }>({
    path: pathname,
    startedAt: Date.now(),
  });

  // Feedback modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [rating, setRating] = useState<number>(5);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setUserName((prev) => prev || user.displayName || '');
      setUserEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  // Automatic, deduplicated non-blocking page activity tracker (only after authentication)
  useEffect(() => {
    if (!user?.id) return;

    const prev = routeStartRef.current;
    const now = Date.now();
    if (prev.path !== pathname) {
      const prevTelemetry = mapPathToTelemetry(prev.path);
      const elapsedSec = Math.round((now - prev.startedAt) / 1000);
      if (prevTelemetry && elapsedSec >= 3 && elapsedSec <= 7200) {
        trackActivity({
          feature: prevTelemetry.feature,
          eventType: prevTelemetry.eventType,
          path: prev.path,
          entityTitle: prevTelemetry.label,
          durationSeconds: elapsedSec,
          metadata: { trigger: 'dwell' },
        });
      }
      routeStartRef.current = { path: pathname, startedAt: now };
    }

    const telemetry = mapPathToTelemetry(pathname);
    if (telemetry) {
      trackActivity({
        feature: telemetry.feature,
        eventType: telemetry.eventType,
        path: pathname,
        entityTitle: telemetry.label,
        metadata: { trigger: 'route_visit' },
      });
    }
  }, [pathname, user?.id]);

  const hideFeedbackButton =
    !user ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/offline');

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (userName.trim().length < 2) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (!userEmail.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 5) {
      setSubmitError('Please provide both a subject and message.');
      return;
    }

    setSubmitting(true);
    const res = await apiClient('/feedback', {
      method: 'POST',
      body: JSON.stringify({
        userName: userName.trim(),
        userEmail: userEmail.trim().toLowerCase(),
        category,
        rating,
        subject: subject.trim(),
        message: message.trim(),
        pagePath: pathname,
      }),
    });
    setSubmitting(false);

    if (res.success) {
      setSubmitSuccess(true);
      setSubject('');
      setMessage('');
      setTimeout(() => {
        setModalOpen(false);
        setSubmitSuccess(false);
      }, 1400);
    } else {
      setSubmitError(res.error?.message || 'Unable to submit feedback right now.');
    }
  };

  if (hideFeedbackButton) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        aria-label="Send Feedback or Report an Issue"
        title="Feedback"
        className="ag-feedback-fab"
        style={{
          position: 'fixed',
          right: '1rem',
          bottom: '1rem',
          zIndex: 900,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.52rem 0.92rem',
          borderRadius: '999px',
          background: 'var(--surface-glass-strong)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-vellum)',
          fontSize: '0.8rem',
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: 'var(--shadow-card)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <MessageSquare size={15} strokeWidth={1.75} aria-hidden="true" />
        <span className="ag-feedback-fab-label">Feedback</span>
      </button>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit Feedback"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'var(--surface-overlay)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px',
          }}
        >
          <div
            className="temple-card ag-feedback-modal"
            style={{
              width: '100%',
              maxWidth: 'min(480px, calc(100vw - 24px))',
              maxHeight: '88dvh',
              overflowY: 'auto',
              padding: '1.5rem',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
              }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  margin: 0,
                }}
                className="gold-gradient-text"
              >
                Share Feedback
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close feedback modal"
                style={{
                  background: 'rgba(198, 164, 92, 0.1)',
                  border: '1px solid rgba(198, 164, 92, 0.3)',
                  color: 'var(--gold-radiance)',
                  borderRadius: '6px',
                  padding: '0.3rem 0.55rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {submitError && (
              <div
                style={{
                  padding: '0.7rem',
                  borderRadius: '6px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#B91C1C',
                  fontSize: '0.85rem',
                  marginBottom: '1rem',
                }}
              >
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '6px',
                  background: 'rgba(58, 155, 140, 0.15)',
                  border: '1px solid rgba(58, 155, 140, 0.4)',
                  color: 'var(--gold-radiance)',
                  fontSize: '0.88rem',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>Thank you! Your feedback has been recorded for the Gurukul team.</span>
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div className="ag-feedback-form-row">
                <div>
                  <label className="form-label" htmlFor="fb-name">
                    Name
                  </label>
                  <input
                    id="fb-name"
                    className="input-sacred"
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="fb-email">
                    Email
                  </label>
                  <input
                    id="fb-email"
                    className="input-sacred"
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="ag-feedback-form-row">
                <div>
                  <label className="form-label" htmlFor="fb-category">
                    Category
                  </label>
                  <select
                    id="fb-category"
                    className="input-sacred"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                  >
                    <option value="general">General Feedback</option>
                    <option value="bug">Bug Report</option>
                    <option value="feature">Feature Idea</option>
                    <option value="content">Scripture / Content</option>
                    <option value="accuracy">Translation / AI Accuracy</option>
                    <option value="ux">Design & Usability</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="fb-rating">
                    Rating
                  </label>
                  <select
                    id="fb-rating"
                    className="input-sacred"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value={5}>5 — Excellent</option>
                    <option value={4}>4 — Good</option>
                    <option value={3}>3 — Average</option>
                    <option value={2}>2 — Needs Work</option>
                    <option value={1}>1 — Poor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="fb-subject">
                  Subject
                </label>
                <input
                  id="fb-subject"
                  className="input-sacred"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary..."
                />
              </div>

              <div>
                <label className="form-label" htmlFor="fb-message">
                  Details
                </label>
                <textarea
                  id="fb-message"
                  className="input-sacred"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share suggestions, issues, or verse/translation corrections..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  className="btn-outline-sacred"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-sacred"
                  disabled={submitting}
                  style={{ padding: '0.5rem 1.2rem' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
