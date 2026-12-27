'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '../lib/language';
import { SITE_I18N } from '../lib/i18n';
import { useThemeMode } from '../lib/theme';
import { LotusLogo } from './LotusLogo';

export function GlobalFooter() {
  const { lang } = useLanguage();
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';
  const ft = SITE_I18N[lang].footer;
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const closeModal = () => setActiveModal(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!activeModal || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModal]);

  return (
    <footer className="ag-footer-shell">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        footer.ag-footer-shell {
          margin-top: auto;
          width: 100%;
          padding: 0 !important;
          background: rgba(243, 236, 221, 0.88);
          backdrop-filter: blur(16px) saturate(135%);
          -webkit-backdrop-filter: blur(16px) saturate(135%);
          border-top: 1px solid rgba(184, 144, 72, 0.32);
          box-shadow: inset 0 1px 0 rgba(252, 246, 234, 0.65);
          font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
          box-sizing: border-box;
          overflow: hidden;
          color: #2B2118;
        }

        .ag-footer-card {
          position: relative;
          width: 100%;
          background: transparent;
          border: none;
          border-radius: 0;
          color: #2B2118;
        }

        .ag-footer-top {
          position: relative;
          max-width: 1460px;
          margin: 0 auto;
          padding: 1.75rem clamp(250px, 21.5vw, 315px) 1.65rem clamp(24px, 2.5vw, 40px);
        }

        .ag-footer-grid {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: minmax(195px, 1.15fr) 1px minmax(104px, 0.72fr) minmax(145px, 0.96fr) minmax(104px, 0.72fr) 1px minmax(185px, 0.92fr);
          align-items: start;
          gap: clamp(1rem, 1.5vw, 1.5rem);
        }

        .ag-footer-grid > * {
          min-width: 0;
        }

        .ag-footer-vdivider {
          width: 1px;
          height: 146px;
          align-self: center;
          background: linear-gradient(
            180deg,
            rgba(184, 144, 72, 0) 0%,
            rgba(184, 144, 72, 0.35) 20%,
            rgba(184, 144, 72, 0.35) 80%,
            rgba(184, 144, 72, 0) 100%
          );
        }

        .ag-footer-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0 0.5rem;
        }

        .ag-footer-brand-name {
          font-family: var(--font-serif, Georgia, serif);
          font-size: 1.72rem;
          font-weight: 600;
          letter-spacing: 0.015em;
          color: #6E4710;
          line-height: 1.15;
          margin-top: 0.25rem;
        }

        .ag-footer-brand-tagline {
          font-family: var(--font-serif, Georgia, serif);
          font-style: italic;
          font-size: 0.84rem;
          color: #8A5E1B;
          margin-top: 0.22rem;
        }

        .ag-footer-brand-desc {
          font-size: 0.81rem;
          color: #5A4A3A;
          line-height: 1.42;
          margin-top: 0.78rem;
          max-width: 230px;
        }

        .ag-footer-col-title {
          font-family: var(--font-serif, Georgia, serif);
          font-size: 0.96rem;
          font-weight: 600;
          color: #6E4710;
          margin: 0 0 0.82rem 0;
          letter-spacing: 0.015em;
        }

        .ag-footer-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.52rem;
        }

        .ag-footer-link {
          background: none;
          border: none;
          padding: 0;
          color: #2B2118;
          opacity: 0.88;
          font-size: 0.85rem;
          font-family: inherit;
          text-decoration: none;
          cursor: pointer;
          text-align: left;
          transition: color 0.2s ease, opacity 0.2s ease;
          display: inline-block;
        }

        .ag-footer-link:hover {
          color: #8A5E1B;
          opacity: 1;
        }

        .ag-footer-follow {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .ag-footer-social-row {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 0.92rem;
        }

        .ag-footer-social-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(184, 144, 72, 0.38);
          background: rgba(245, 238, 223, 0.84);
          color: #6E4710;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
          flex-shrink: 0;
        }

        .ag-footer-social-btn:hover {
          border-color: rgba(184, 144, 72, 0.7);
          background: rgba(229, 188, 100, 0.22);
          color: #2B2118;
          transform: translateY(-1px);
        }

        .ag-footer-made-pill {
          width: 185px;
          height: 36px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.38rem;
          padding: 0 0.85rem;
          border-radius: 999px;
          border: 1px solid rgba(184, 144, 72, 0.38);
          background: rgba(245, 238, 223, 0.84);
          color: #2B2118;
          font-size: 0.79rem;
          white-space: nowrap;
        }

        .ag-footer-temple-wrap {
          position: absolute;
          right: 0;
          bottom: 0;
          width: clamp(250px, 21.8vw, 315px);
          height: auto;
          aspect-ratio: 680 / 455;
          pointer-events: none;
          z-index: 1;
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          overflow: hidden;
        }

        .ag-footer-temple-img {
          width: 100%;
          height: auto;
          object-fit: contain;
          object-position: right bottom;
          display: block;
          filter: invert(0.92) sepia(0.38) saturate(1.15);
          mix-blend-mode: multiply;
          opacity: 0.22;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.55) 14%, #000 32%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.55) 14%, #000 32%);
          user-select: none;
        }

        .ag-footer-bottom {
          position: relative;
          z-index: 2;
          border-top: 1px solid rgba(184, 144, 72, 0.24);
          padding: 0.82rem 24px 0.88rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.55rem 1.05rem;
          font-size: 0.78rem;
          color: #5A4A3A;
          text-align: center;
          background: rgba(238, 229, 210, 0.76);
        }

        .ag-footer-bottom-sep {
          color: #8A5E1B;
          opacity: 0.5;
          user-select: none;
        }

        .ag-footer-legal-btn {
          background: none;
          border: none;
          padding: 0.25rem 0;
          color: #5A4A3A;
          font-size: 0.78rem;
          font-family: inherit;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .ag-footer-legal-btn:hover {
          color: #8A5E1B;
        }

        .ag-footer-follow-list {
          list-style: none;
          margin: 0 0 0.85rem 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          align-items: inherit;
          gap: 0.48rem;
          width: 100%;
        }

        @media (max-width: 1259px) {
          .ag-footer-top {
            padding: 1.6rem clamp(185px, 18vw, 245px) 1.5rem 24px;
          }

          .ag-footer-grid {
            gap: clamp(0.85rem, 1.35vw, 1.25rem);
            grid-template-columns: minmax(175px, 1.05fr) 1px minmax(92px, 0.72fr) minmax(130px, 0.96fr) minmax(92px, 0.72fr) 1px minmax(170px, 0.9fr);
          }

          .ag-footer-social-row {
            gap: 9px;
          }

          .ag-footer-social-btn {
            width: 35px;
            height: 35px;
          }

          .ag-footer-made-pill {
            width: 168px;
            height: 34px;
            font-size: 0.76rem;
          }

          .ag-footer-temple-wrap {
            width: clamp(195px, 18.5vw, 248px);
          }
        }

        @media (max-width: 1059px) {
          .ag-footer-top {
            padding: 1.75rem 28px 1.6rem;
          }

          .ag-footer-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 1.5rem 1.5rem;
          }

          .ag-footer-vdivider {
            display: none;
          }

          .ag-footer-brand {
            grid-column: 1 / -1;
            padding-bottom: 0.9rem;
            border-bottom: 1px solid rgba(184, 144, 72, 0.28);
          }

          .ag-footer-follow {
            grid-column: 1 / -1;
            align-items: flex-start;
            text-align: left;
            padding-top: 0.35rem;
            padding-right: clamp(160px, 24vw, 240px);
          }

          .ag-footer-social-row {
            gap: 10px;
            justify-content: flex-start;
          }

          .ag-footer-social-btn {
            width: 37px;
            height: 37px;
          }

          .ag-footer-made-pill {
            width: 178px;
            height: 36px;
            font-size: 0.78rem;
          }

          .ag-footer-temple-wrap {
            width: clamp(175px, 24vw, 240px);
            opacity: 0.78;
          }
        }

        @media (max-width: 767px) {
          footer.ag-footer-shell {
            padding: 0 !important;
          }

          .ag-footer-top {
            padding: 1.5rem 18px 1.35rem;
          }

          .ag-footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.35rem 1.15rem;
          }

          .ag-footer-brand {
            padding-bottom: 0.85rem;
          }

          .ag-footer-brand-name {
            font-size: 1.55rem;
          }

          .ag-footer-col-about {
            grid-column: 1 / -1;
          }

          .ag-footer-col-about .ag-footer-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.52rem 1.15rem;
          }

          .ag-footer-follow {
            padding-top: 0.3rem;
            padding-bottom: 0.2rem;
            padding-right: 125px;
          }

          .ag-footer-temple-wrap {
            width: clamp(135px, 36vw, 175px);
            opacity: 0.58;
          }

          .ag-footer-bottom {
            padding: 0.85rem 16px;
            gap: 0.35rem 0.75rem;
            font-size: 0.76rem;
          }

          .ag-footer-legal-btn {
            min-height: 32px;
            padding: 0.25rem 0.15rem;
          }

          .ag-footer-copyright {
            flex-basis: 100%;
          }

          .ag-footer-bottom-sep-first {
            display: none;
          }
        }

        @media (max-width: 420px) {
          .ag-footer-top {
            padding: 1.35rem 16px 1.25rem;
          }

          .ag-footer-follow {
            padding-right: 105px;
          }

          .ag-footer-social-row {
            gap: 8px;
          }

          .ag-footer-social-btn {
            width: 34px;
            height: 34px;
          }

          .ag-footer-made-pill {
            width: 164px;
            height: 34px;
            font-size: 0.75rem;
          }

          .ag-footer-temple-wrap {
            width: 132px;
            opacity: 0.48;
          }
        }

        @media (max-width: 359px) {
          .ag-footer-follow {
            align-items: center;
            text-align: center;
            padding-right: 0;
          }

          .ag-footer-social-row {
            justify-content: center;
          }

          .ag-footer-temple-wrap {
            width: 118px;
            opacity: 0.26;
          }
        }
      `
        }}
      />

      <div className="ag-footer-card">
        <div className="ag-footer-top">
          <div className="ag-footer-grid">
            {/* Section 1: Brand */}
            <div className="ag-footer-brand">
              <LotusLogo width={76} height={46} isDark={isDark} style={{ marginBottom: '2px' }} />

              <div className="ag-footer-brand-name">AiGurukul</div>
              <div className="ag-footer-brand-tagline">{ft.tagline}</div>
              <div className="ag-footer-brand-desc">{ft.desc}</div>
            </div>

            <div className="ag-footer-vdivider" aria-hidden="true" />

            {/* Section 2: Explore */}
            <div>
              <h4 className="ag-footer-col-title">{ft.explore}</h4>
              <ul className="ag-footer-list">
                <li>
                  <Link href="/concepts" className="ag-footer-link">
                    {ft.links.library}
                  </Link>
                </li>
                <li>
                  <Link href="/quizzes" className="ag-footer-link">
                    {ft.links.quizzes}
                  </Link>
                </li>
                <li>
                  <Link href="/graph" className="ag-footer-link">
                    {ft.links.graph}
                  </Link>
                </li>
                <li>
                  <Link href="/wisdom" className="ag-footer-link">
                    {ft.links.aiAssistant}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Section 3: Resources */}
            <div>
              <h4 className="ag-footer-col-title">{ft.resources}</h4>
              <ul className="ag-footer-list">
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    {ft.links.ramayanMahabharat}
                  </Link>
                </li>
                <li>
                  <Link href="/ayurveda" className="ag-footer-link">
                    {ft.links.ayurveda}
                  </Link>
                </li>
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    {ft.links.temples}
                  </Link>
                </li>
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    {ft.links.indianCulture}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Section 4: About */}
            <div className="ag-footer-col-about">
              <h4 className="ag-footer-col-title">{ft.about}</h4>
              <ul className="ag-footer-list">
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('about')}
                    className="ag-footer-link"
                  >
                    {ft.links.aboutUs}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('howItWorks')}
                    className="ag-footer-link"
                  >
                    {ft.links.howItWorks}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('faq')}
                    className="ag-footer-link"
                  >
                    {ft.links.faqs}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('contact')}
                    className="ag-footer-link"
                  >
                    {ft.links.contactUs}
                  </button>
                </li>
              </ul>
            </div>

            <div className="ag-footer-vdivider" aria-hidden="true" />

            {/* Section 5: Connect & Legal */}
            <div className="ag-footer-follow">
              <h4 className="ag-footer-col-title">{ft.support} &amp; Legal</h4>
              <ul className="ag-footer-follow-list">
                <li>
                  <Link href="/privacy" className="ag-footer-link">
                    {ft.privacy}
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="ag-footer-link">
                    {ft.terms}
                  </Link>
                </li>
              </ul>

              <div className="ag-footer-made-pill">
                <span>{ft.madeWith}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#D9483B" aria-label="love">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>{ft.inIndia}</span>
              </div>
            </div>
          </div>

          {/* Decorative Antique Gold Temple Illustration on Bottom-Right */}
          <div className="ag-footer-temple-wrap" aria-hidden="true">
            <Image
              src="/images/footer-temple.webp"
              alt=""
              width={680}
              height={455}
              className="ag-footer-temple-img"
              priority
              unoptimized
            />
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="ag-footer-bottom">
          <span className="ag-footer-copyright">{ft.copyright}</span>
          <span className="ag-footer-bottom-sep ag-footer-bottom-sep-first" aria-hidden="true">|</span>
          <Link href="/privacy" className="ag-footer-legal-btn">
            {ft.privacy}
          </Link>
          <span className="ag-footer-bottom-sep" aria-hidden="true">|</span>
          <Link href="/terms" className="ag-footer-legal-btn">
            {ft.terms}
          </Link>
          <span className="ag-footer-bottom-sep" aria-hidden="true">|</span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setActiveModal('contact')}
            className="ag-footer-legal-btn"
          >
            {ft.support}
          </button>
        </div>
      </div>

      {/* Interactive Information Modals rendered in document.body so footer backdrop-filter/overflow never traps fixed positioning */}
      {mounted &&
        activeModal &&
        createPortal(
          <div
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'var(--surface-overlay, rgba(43, 33, 24, 0.42))',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              zIndex: 10050,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(0.85rem, 3vw, 1.5rem)',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'var(--surface-modal)',
                backdropFilter: 'blur(18px) saturate(135%)',
                WebkitBackdropFilter: 'blur(18px) saturate(135%)',
                border: '1px solid var(--border-strong)',
                borderRadius: '16px',
                maxWidth: '540px',
                width: '100%',
                padding: 'clamp(1.25rem, 3.2vw, 1.85rem)',
                boxShadow: 'var(--shadow-elevated)',
                color: 'var(--text-vellum)',
                maxHeight: 'calc(100dvh - 2rem)',
                overflowY: 'auto',
                position: 'relative',
              }}
            >
              <button
                type="button"
                aria-label={ft.close}
                onClick={closeModal}
                style={{
                  position: 'sticky',
                  top: 0,
                  float: 'right',
                  marginLeft: '0.75rem',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--surface-pill)',
                  color: 'var(--text-vellum)',
                  fontSize: '1.1rem',
                  lineHeight: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                &times;
              </button>

              {activeModal === 'about' && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 0.85rem 0', paddingRight: '2.25rem' }}>
                    About AiGurukul
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-dust)', lineHeight: 1.65, margin: '0 0 0.75rem 0' }}>
                    AiGurukul is an educational and cultural learning platform created to bring India&apos;s timeless knowledge and classical scriptures into everyday modern learning.
                  </p>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-dust)', lineHeight: 1.65, margin: 0 }}>
                    We combine authentic traditions—such as the Ramayan, Mahabharat, Ayurveda, sacred temples, and Indian culture—with interactive games, quizzes, a knowledge graph, and an AI assistant.
                  </p>
                </div>
              )}

              {activeModal === 'howItWorks' && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 0.85rem 0', paddingRight: '2.25rem' }}>
                    How It Works
                  </h3>
                  <ul style={{ paddingLeft: '1.2rem', fontSize: '0.9rem', color: 'var(--text-dust)', lineHeight: 1.7, margin: 0 }}>
                    <li><strong>Games:</strong> Solve progressive sliding puzzles across Ramayan, Mahabharat, Ayurveda, Temples, and Indian Culture.</li>
                    <li><strong>Quiz Generator:</strong> Test and strengthen your knowledge with topic-based interactive quizzes.</li>
                    <li><strong>Knowledge Graph:</strong> Explore visual connections across ancient texts, concepts, sages, and traditions.</li>
                    <li><strong>AI Assistant:</strong> Ask questions and learn with guided scriptural wisdom.</li>
                  </ul>
                </div>
              )}

              {activeModal === 'faq' && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 0.85rem 0', paddingRight: '2.25rem' }}>
                    Frequently Asked Questions
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', fontSize: '0.9rem' }}>
                    <div>
                      <strong style={{ color: 'var(--gold-radiance)' }}>Q: Is AiGurukul free to use?</strong>
                      <p style={{ margin: '0.25rem 0 0', color: 'var(--text-dust)', lineHeight: 1.6 }}>Yes! All learning tools, games, quizzes, and knowledge explorers are free for learners.</p>
                    </div>
                    <div>
                      <strong style={{ color: 'var(--gold-radiance)' }}>Q: How are puzzle levels structured?</strong>
                      <p style={{ margin: '0.25rem 0 0', color: 'var(--text-dust)', lineHeight: 1.6 }}>Each realm has 20 progressive levels that scale from 3×3 to 4×4 and 5×5 grids with position-locked hints.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeModal === 'contact' && (
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 0.85rem 0', paddingRight: '2.25rem' }}>
                    Contact Us &amp; Support
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-dust)', lineHeight: 1.65, margin: 0 }}>
                    We welcome suggestions, feedback, and support inquiries from students, educators, and learners.
                  </p>
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.88rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(229, 188, 100, 0.14)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                      <strong style={{ color: 'var(--gold-radiance)' }}>Email:</strong>{' '}
                      <span style={{ color: 'var(--text-vellum)' }}>contact@aigurukul.org</span>
                    </div>
                    <div style={{ padding: '0.75rem', background: 'rgba(229, 188, 100, 0.14)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                      <strong style={{ color: 'var(--gold-radiance)' }}>Location:</strong>{' '}
                      <span style={{ color: 'var(--text-vellum)' }}>India</span>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                suppressHydrationWarning
                onClick={closeModal}
                style={{
                  marginTop: '1.35rem',
                  width: '100%',
                  background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                  color: '#2B1D0E',
                  border: '1px solid rgba(184, 144, 72, 0.5)',
                  borderRadius: '8px',
                  padding: '0.65rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {ft.close}
              </button>
            </div>
          </div>,
          document.body
        )}
    </footer>
  );
}
