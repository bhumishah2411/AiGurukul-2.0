'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ChevronDown, Mail, Scale, ShieldCheck } from 'lucide-react';

export interface LegalCallout {
  title: string;
  body: React.ReactNode;
  tone?: 'gold' | 'teal' | 'warn';
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: React.ReactNode[];
  bullets?: React.ReactNode[];
  afterBullets?: React.ReactNode[];
  callout?: LegalCallout;
}

export interface LegalDocumentLayoutProps {
  docType: 'privacy' | 'terms';
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  effectiveNote?: string;
  companionLink: {
    href: string;
    label: string;
    description: string;
  };
  summaryCards?: Array<{
    title: string;
    detail: string;
    tone?: 'gold' | 'teal' | 'warn';
  }>;
  sections: LegalSection[];
}

function getCalloutStyles(tone: 'gold' | 'teal' | 'warn' = 'gold') {
  if (tone === 'warn') {
    return {
      background: 'rgba(180, 72, 54, 0.1)',
      borderColor: 'rgba(180, 72, 54, 0.38)',
      titleColor: 'var(--accent-red-title)',
      textColor: 'var(--text-vellum)',
    };
  }
  if (tone === 'teal') {
    return {
      background: 'rgba(45, 107, 101, 0.11)',
      borderColor: 'rgba(45, 107, 101, 0.36)',
      titleColor: 'var(--accent-teal-text)',
      textColor: 'var(--text-vellum)',
    };
  }
  return {
    background: 'rgba(212, 175, 99, 0.1)',
    borderColor: 'var(--border-strong)',
    titleColor: 'var(--gold-radiance)',
    textColor: 'var(--text-vellum)',
  };
}

export function LegalDocumentLayout({
  docType,
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  effectiveNote,
  companionLink,
  summaryCards,
  sections,
}: LegalDocumentLayoutProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || '');

  useEffect(() => {
    if (typeof window === 'undefined' || sections.length === 0) return;

    const handleScroll = () => {
      const offset = 120;
      let current = sections[0].id;
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = sec.id;
          }
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  return (
    <div className="ag-legal-shell">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ag-legal-shell {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: 1.5rem 1.25rem 3.75rem;
          box-sizing: border-box;
        }

        .ag-legal-topbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem 1rem;
          margin-bottom: 1.25rem;
        }

        .ag-legal-back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 0.85rem;
          border-radius: 999px;
          background: var(--surface-pill);
          border: 1px solid var(--border-subtle);
          color: var(--text-vellum);
          font-family: var(--font-button);
          font-size: 0.82rem;
          font-weight: 600;
          text-decoration: none;
          transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        }

        .ag-legal-back-link:hover {
          border-color: var(--border-strong);
          color: var(--gold-radiance);
          background: var(--surface-glass-hover);
        }

        .ag-legal-switch {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.28rem;
          border-radius: 999px;
          background: var(--surface-pill);
          border: 1px solid var(--border-subtle);
        }

        .ag-legal-switch-tab {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.35rem 0.85rem;
          border-radius: 999px;
          font-family: var(--font-button);
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
          color: var(--text-dust);
          transition: all 0.2s ease;
        }

        .ag-legal-switch-tab.active {
          background: linear-gradient(135deg, rgba(229, 188, 100, 0.24), rgba(184, 144, 72, 0.16));
          border: 1px solid var(--border-strong);
          color: var(--gold-radiance);
        }

        .ag-legal-hero {
          padding: 1.85rem 2rem;
          margin-bottom: 1.5rem;
        }

        .ag-legal-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.3rem 0.78rem;
          border-radius: 999px;
          background: var(--surface-inset);
          border: 1px solid var(--border-subtle);
          color: var(--gold-sacred);
          font-family: var(--font-button);
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 0.85rem;
        }

        .ag-legal-title {
          font-size: clamp(1.75rem, 3.2vw, 2.55rem);
          line-height: 1.18;
          color: var(--gold-radiance);
          margin: 0 0 0.65rem;
        }

        .ag-legal-subtitle {
          font-size: 1rem;
          line-height: 1.65;
          color: var(--text-dust);
          max-width: 72ch;
          margin: 0 0 1.1rem;
        }

        .ag-legal-meta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.65rem 1.25rem;
          padding-top: 0.9rem;
          border-top: 1px solid var(--border-soft);
          font-size: 0.84rem;
          color: var(--text-muted);
          font-family: var(--font-button);
        }

        .ag-legal-highlights {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.9rem;
          margin-bottom: 1.5rem;
        }

        .ag-legal-highlight-card {
          padding: 1rem 1.1rem;
          border-radius: 12px;
          border: 1px solid var(--border-subtle);
          background: var(--surface-glass-soft);
          box-shadow: var(--shadow-card);
        }

        .ag-legal-highlight-title {
          font-family: var(--font-heading);
          font-size: 0.92rem;
          font-weight: 700;
          margin: 0 0 0.35rem;
          color: var(--gold-radiance);
        }

        .ag-legal-highlight-detail {
          font-size: 0.86rem;
          line-height: 1.55;
          color: var(--text-dust);
          margin: 0;
        }

        .ag-legal-grid {
          display: grid;
          grid-template-columns: 270px minmax(0, 1fr);
          gap: 1.65rem;
          align-items: start;
        }

        .ag-legal-toc-desktop {
          position: sticky;
          top: 84px;
          max-height: calc(100vh - 106px);
          overflow-y: auto;
          padding: 1.15rem 1rem;
          border-radius: 14px;
          background: var(--surface-glass);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-card);
        }

        .ag-legal-toc-heading {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-family: var(--font-heading);
          font-size: 0.95rem;
          color: var(--gold-radiance);
          margin: 0 0 0.75rem;
          padding-bottom: 0.55rem;
          border-bottom: 1px solid var(--border-soft);
        }

        .ag-legal-toc-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.22rem;
        }

        .ag-legal-toc-link {
          display: block;
          padding: 0.36rem 0.6rem;
          border-radius: 8px;
          font-family: var(--font-button);
          font-size: 0.8rem;
          line-height: 1.38;
          color: var(--text-dust);
          text-decoration: none;
          border-left: 2px solid transparent;
          transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
        }

        .ag-legal-toc-link:hover {
          background: var(--surface-hover-soft);
          color: var(--text-vellum);
        }

        .ag-legal-toc-link.active {
          background: var(--surface-hover-soft);
          color: var(--gold-radiance);
          border-left-color: var(--gold-sacred);
          font-weight: 700;
        }

        .ag-legal-toc-mobile {
          display: none;
          margin-bottom: 1.2rem;
          border-radius: 12px;
          background: var(--surface-glass);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-card);
        }

        .ag-legal-toc-mobile summary {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.85rem 1rem;
          font-family: var(--font-button);
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--gold-radiance);
        }

        .ag-legal-toc-mobile summary::-webkit-details-marker {
          display: none;
        }

        .ag-legal-toc-mobile-body {
          padding: 0 0.85rem 0.85rem;
          border-top: 1px solid var(--border-soft);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.3rem 0.6rem;
          padding-top: 0.65rem;
        }

        .ag-legal-article {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }

        .ag-legal-section {
          scroll-margin-top: 86px;
          padding: 1.45rem 1.65rem;
          border-radius: 14px;
          background: var(--surface-glass);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-card);
        }

        .ag-legal-section-title {
          font-size: 1.15rem;
          line-height: 1.35;
          color: var(--gold-radiance);
          margin: 0 0 0.8rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--border-soft);
        }

        .ag-legal-body {
          max-width: 72ch;
          font-size: 0.96rem;
          line-height: 1.72;
          color: var(--text-vellum);
        }

        .ag-legal-body p {
          margin: 0 0 0.78rem;
          overflow-wrap: anywhere;
        }

        .ag-legal-body p:last-child {
          margin-bottom: 0;
        }

        .ag-legal-body ul {
          margin: 0.4rem 0 0.85rem;
          padding-left: 1.35rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .ag-legal-body li {
          color: var(--text-vellum);
          overflow-wrap: anywhere;
        }

        .ag-legal-body code {
          font-family: var(--font-mono-cite);
          font-size: 0.84em;
          padding: 0.1rem 0.38rem;
          border-radius: 5px;
          background: var(--surface-inset);
          border: 1px solid var(--border-soft);
          color: var(--gold-sacred);
          word-break: break-word;
        }

        .ag-legal-callout {
          margin-top: 0.9rem;
          padding: 0.95rem 1.1rem;
          border-radius: 10px;
          border: 1px solid;
          max-width: 72ch;
        }

        .ag-legal-callout-title {
          font-family: var(--font-heading);
          font-size: 0.94rem;
          font-weight: 700;
          margin: 0 0 0.35rem;
        }

        .ag-legal-callout-body {
          font-size: 0.9rem;
          line-height: 1.62;
          margin: 0;
        }

        .ag-legal-bottom-card {
          margin-top: 0.35rem;
          padding: 1.35rem 1.55rem;
          border-radius: 14px;
          background: var(--surface-glass-strong);
          border: 1px solid var(--border-strong);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .ag-legal-bottom-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.62rem 1.1rem;
          border-radius: 10px;
          background: linear-gradient(135deg, #E5BC64 0%, #C8963E 100%);
          color: #2B1D0E;
          font-family: var(--font-button);
          font-size: 0.86rem;
          font-weight: 700;
          text-decoration: none;
          border: 1px solid rgba(184, 144, 72, 0.55);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .ag-legal-bottom-btn:hover {
          transform: translateY(-1px);
          color: #1F1409;
          box-shadow: 0 6px 18px rgba(184, 144, 72, 0.28);
        }

        @media (max-width: 1023px) {
          .ag-legal-grid {
            grid-template-columns: 1fr;
          }

          .ag-legal-toc-desktop {
            display: none;
          }

          .ag-legal-toc-mobile {
            display: block;
          }

          .ag-legal-highlights {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 679px) {
          .ag-legal-shell {
            padding: 1rem 0.85rem 2.75rem;
          }

          .ag-legal-hero {
            padding: 1.25rem 1.1rem;
          }

          .ag-legal-highlights {
            grid-template-columns: 1fr;
          }

          .ag-legal-toc-mobile-body {
            grid-template-columns: 1fr;
          }

          .ag-legal-section {
            padding: 1.15rem 1.05rem;
          }

          .ag-legal-body {
            font-size: 0.93rem;
            line-height: 1.66;
          }

          .ag-legal-bottom-card {
            padding: 1.1rem;
          }
        }
      `,
        }}
      />

      <div className="ag-legal-topbar">
        <Link href="/" className="ag-legal-back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to AiGurukul</span>
        </Link>

        <div className="ag-legal-switch" role="navigation" aria-label="Legal documents">
          <Link
            href="/privacy"
            className={`ag-legal-switch-tab ${docType === 'privacy' ? 'active' : ''}`}
          >
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Privacy Policy</span>
          </Link>
          <Link
            href="/terms"
            className={`ag-legal-switch-tab ${docType === 'terms' ? 'active' : ''}`}
          >
            <Scale size={14} aria-hidden="true" />
            <span>Terms of Service</span>
          </Link>
        </div>
      </div>

      <header className="temple-card ag-legal-hero">
        <div className="ag-legal-eyebrow">
          {docType === 'privacy' ? (
            <ShieldCheck size={14} aria-hidden="true" />
          ) : (
            <Scale size={14} aria-hidden="true" />
          )}
          <span>{eyebrow}</span>
        </div>
        <h1 className="ag-legal-title">{title}</h1>
        <p className="ag-legal-subtitle">{subtitle}</p>
        <div className="ag-legal-meta-row">
          <span>
            <strong>Last Updated:</strong> {lastUpdated}
          </span>
          <span>
            <strong>Operator:</strong> AiGurukul Technologies (India)
          </span>
          <span>
            <strong>Contact:</strong>{' '}
            <a href="mailto:contact@aigurukul.org" style={{ fontWeight: 600 }}>
              contact@aigurukul.org
            </a>
          </span>
          {effectiveNote && <span>{effectiveNote}</span>}
        </div>
      </header>

      {summaryCards && summaryCards.length > 0 && (
        <section className="ag-legal-highlights" aria-label="Key highlights">
          {summaryCards.map((card) => {
            const palette = getCalloutStyles(card.tone);
            return (
              <div
                key={card.title}
                className="ag-legal-highlight-card"
                style={{
                  borderColor: palette.borderColor,
                }}
              >
                <h2 className="ag-legal-highlight-title" style={{ color: palette.titleColor }}>
                  {card.title}
                </h2>
                <p className="ag-legal-highlight-detail">{card.detail}</p>
              </div>
            );
          })}
        </section>
      )}

      <details className="ag-legal-toc-mobile">
        <summary>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <BookOpen size={15} aria-hidden="true" />
            <span>Jump to Section ({sections.length})</span>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <nav aria-label="Mobile table of contents" className="ag-legal-toc-mobile-body">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className={`ag-legal-toc-link ${activeId === sec.id ? 'active' : ''}`}
            >
              {sec.title}
            </a>
          ))}
        </nav>
      </details>

      <div className="ag-legal-grid">
        <aside className="ag-legal-toc-desktop" aria-label="Table of contents">
          <h2 className="ag-legal-toc-heading">
            <BookOpen size={15} aria-hidden="true" />
            <span>Contents</span>
          </h2>
          <nav>
            <ul className="ag-legal-toc-list">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className={`ag-legal-toc-link ${activeId === sec.id ? 'active' : ''}`}
                  >
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="ag-legal-article">
          {sections.map((sec) => {
            const calloutPalette = sec.callout ? getCalloutStyles(sec.callout.tone) : null;
            return (
              <section key={sec.id} id={sec.id} className="ag-legal-section">
                <h2 className="ag-legal-section-title">{sec.title}</h2>
                <div className="ag-legal-body">
                  {sec.paragraphs?.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul>
                      {sec.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                  {sec.afterBullets?.map((para, idx) => (
                    <p key={`after-${idx}`}>{para}</p>
                  ))}
                </div>
                {sec.callout && calloutPalette && (
                  <div
                    className="ag-legal-callout"
                    style={{
                      background: calloutPalette.background,
                      borderColor: calloutPalette.borderColor,
                    }}
                  >
                    <div
                      className="ag-legal-callout-title"
                      style={{ color: calloutPalette.titleColor }}
                    >
                      {sec.callout.title}
                    </div>
                    <div
                      className="ag-legal-callout-body"
                      style={{ color: calloutPalette.textColor }}
                    >
                      {sec.callout.body}
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          <div className="ag-legal-bottom-card">
            <div style={{ minWidth: 0, flex: '1 1 260px' }}>
              <div
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--gold-radiance)',
                  marginBottom: '0.25rem',
                }}
              >
                {companionLink.label}
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-dust)' }}>
                {companionLink.description}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <a
                href="mailto:contact@aigurukul.org"
                className="ag-legal-back-link"
                style={{ padding: '0.6rem 0.95rem' }}
              >
                <Mail size={14} aria-hidden="true" />
                <span>contact@aigurukul.org</span>
              </a>
              <Link href={companionLink.href} className="ag-legal-bottom-btn">
                <span>Read {companionLink.label}</span>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
