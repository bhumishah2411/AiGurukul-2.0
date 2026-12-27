import React from 'react';
import Link from 'next/link';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: React.ReactNode[];
  bullets?: React.ReactNode[];
}

export interface LegalDocumentLayoutProps {
  title: string;
  lastUpdated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  companionHref: string;
  companionLabel: string;
}

export function LegalDocumentLayout({
  title,
  lastUpdated,
  intro,
  sections,
  companionHref,
  companionLabel,
}: LegalDocumentLayoutProps) {
  return (
    <div className="ag-legal-wrap">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ag-legal-wrap {
          width: 100%;
          max-width: 820px;
          margin: 0 auto;
          padding: 1.5rem 1.25rem 3.5rem;
          box-sizing: border-box;
        }

        .ag-legal-back {
          display: inline-block;
          margin-bottom: 1rem;
          font-family: var(--font-button, system-ui, sans-serif);
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--gold-sacred, #8A5E1B);
          text-decoration: none;
        }

        .ag-legal-back:hover {
          color: var(--gold-radiance, #6E4710);
          text-decoration: underline;
        }

        .ag-legal-card {
          padding: 2rem 2.25rem;
          border-radius: 14px;
          background: var(--surface-glass, rgba(243, 236, 221, 0.86));
          border: 1px solid var(--border-subtle, rgba(184, 144, 72, 0.32));
          box-shadow: var(--shadow-card, 0 8px 28px rgba(92, 67, 28, 0.08));
          color: var(--text-vellum, #2B2118);
        }

        .ag-legal-h1 {
          margin: 0 0 0.4rem;
          font-size: clamp(1.65rem, 3vw, 2.2rem);
          line-height: 1.2;
          color: var(--gold-radiance, #6E4710);
        }

        .ag-legal-updated {
          margin: 0 0 1.25rem;
          font-family: var(--font-button, system-ui, sans-serif);
          font-size: 0.84rem;
          color: var(--text-muted, #6E5B48);
        }

        .ag-legal-intro {
          margin: 0 0 1.6rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-soft, rgba(184, 144, 72, 0.22));
          font-size: 0.98rem;
          line-height: 1.68;
          color: var(--text-dust, #5A4A3A);
        }

        .ag-legal-sections {
          display: flex;
          flex-direction: column;
          gap: 1.45rem;
        }

        .ag-legal-section {
          min-width: 0;
        }

        .ag-legal-h2 {
          margin: 0 0 0.5rem;
          font-size: 1.1rem;
          line-height: 1.35;
          color: var(--gold-radiance, #6E4710);
        }

        .ag-legal-section p {
          margin: 0 0 0.65rem;
          font-size: 0.95rem;
          line-height: 1.68;
          color: var(--text-vellum, #2B2118);
          overflow-wrap: break-word;
        }

        .ag-legal-section p:last-child {
          margin-bottom: 0;
        }

        .ag-legal-section ul {
          margin: 0.35rem 0 0.65rem;
          padding-left: 1.35rem;
          display: flex;
          flex-direction: column;
          gap: 0.42rem;
        }

        .ag-legal-section li {
          font-size: 0.95rem;
          line-height: 1.65;
          color: var(--text-vellum, #2B2118);
          overflow-wrap: break-word;
        }

        .ag-legal-section a {
          color: var(--gold-sacred, #8A5E1B);
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .ag-legal-section a:hover {
          color: var(--gold-radiance, #6E4710);
        }

        .ag-legal-footer-note {
          margin-top: 2rem;
          padding-top: 1.15rem;
          border-top: 1px solid var(--border-soft, rgba(184, 144, 72, 0.22));
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem 1.25rem;
          font-size: 0.9rem;
          color: var(--text-dust, #5A4A3A);
        }

        .ag-legal-footer-note a {
          font-family: var(--font-button, system-ui, sans-serif);
          font-weight: 600;
          color: var(--gold-sacred, #8A5E1B);
          text-decoration: none;
        }

        .ag-legal-footer-note a:hover {
          color: var(--gold-radiance, #6E4710);
          text-decoration: underline;
        }

        @media (max-width: 767px) {
          .ag-legal-wrap {
            padding: 1.1rem 0.9rem 2.5rem;
          }

          .ag-legal-card {
            padding: 1.35rem 1.15rem;
          }

          .ag-legal-h2 {
            font-size: 1.03rem;
          }

          .ag-legal-section p,
          .ag-legal-section li,
          .ag-legal-intro {
            font-size: 0.92rem;
            line-height: 1.64;
          }
        }
      `,
        }}
      />

      <Link href="/" className="ag-legal-back">
        &larr; Back to AiGurukul
      </Link>

      <article className="temple-card ag-legal-card">
        <h1 className="ag-legal-h1">{title}</h1>
        <p className="ag-legal-updated">Last Updated: {lastUpdated}</p>
        <p className="ag-legal-intro">{intro}</p>

        <div className="ag-legal-sections">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="ag-legal-section">
              <h2 className="ag-legal-h2">{section.heading}</h2>
              {section.paragraphs?.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="ag-legal-footer-note">
          <span>AiGurukul Technologies &middot; India</span>
          <Link href={companionHref}>Read {companionLabel} &rarr;</Link>
        </div>
      </article>
    </div>
  );
}
