import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { LegalDocumentLayout, LegalSection } from '../../components/LegalDocumentLayout';

export const metadata: Metadata = {
  title: 'Terms of Service | AI Gurukul 2.0',
  description:
    'Clear rules for using AiGurukul, covering educational purpose, student supervision, user responsibilities, and AI limitations.',
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'acceptance',
    heading: '1. Acceptance of Terms',
    paragraphs: [
      <>
        By using AiGurukul, you agree to these Terms of Service and our{' '}
        <Link href="/privacy">Privacy Policy</Link>. If you do not agree, please stop using the
        platform.
      </>,
    ],
  },
  {
    id: 'educational-purpose',
    heading: '2. Educational Purpose',
    paragraphs: [
      'AiGurukul is a free cultural and educational platform offering classical scripture reading, quizzes, sliding puzzles, a Vedic Knowledge Graph, multi-language translation, Ayurveda study material, and AI Wisdom Mentors.',
    ],
  },
  {
    id: 'student-eligibility',
    heading: '3. Student Use & Supervision',
    paragraphs: [
      'If you are under 18 years old, please use AiGurukul only with the permission and supervision of a parent, legal guardian, or teacher.',
    ],
  },
  {
    id: 'user-responsibilities',
    heading: '4. Accounts & User Responsibilities',
    paragraphs: ['When using AiGurukul, you agree to:'],
    bullets: [
      'Provide truthful sign-in information and keep your login credentials secure.',
      'Not misuse the platform, attempt unauthorized access, scrape content with automated bots, or upload unlawful, abusive, or copyright-infringing material.',
    ],
  },
  {
    id: 'ai-limitations',
    heading: '5. AI & Translation Limitations',
    paragraphs: [
      'AI Wisdom Mentors, generated quizzes, and automated translations rely on language models and retrieval systems. They may make mistakes, omit context, or quote imprecisely, so always verify important facts with primary texts and teachers.',
    ],
  },
  {
    id: 'ayurveda-disclaimer',
    heading: '6. Ayurveda Educational Disclaimer',
    paragraphs: [
      'All Ayurveda guides, herb notes, and wellness tools on AiGurukul are strictly for general cultural and educational learning. They do not provide medical advice, diagnosis, or treatment—always consult a qualified doctor or licensed Vaidya before making health decisions.',
    ],
  },
  {
    id: 'content-and-rewards',
    heading: '7. Platform Content & Virtual Rewards',
    paragraphs: [
      'Original platform code, visual design, and curated compilations belong to AiGurukul Technologies, excluding public-domain classical texts. Experience points (XP), coins, badges, and quests are purely virtual study rewards with no monetary value.',
    ],
  },
  {
    id: 'availability-and-liability',
    heading: '8. Changes, Availability & Liability',
    paragraphs: [
      'We may update or discontinue features at any time and suspend accounts that violate these Terms. AiGurukul is provided "as is" without warranties, and to the extent permitted by law, AiGurukul Technologies is not liable for indirect damages or decisions made from AI or educational content.',
    ],
  },
  {
    id: 'law-and-contact',
    heading: '9. Governing Law & Contact',
    paragraphs: [
      <>
        These Terms are governed by the laws of <strong>India</strong>{' '}
        <em>([Insert Jurisdiction City/State])</em>. For questions, contact{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a>{' '}
        <em>([confirm official legal contact email/address])</em>.
      </>,
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalDocumentLayout
      title="Terms of Service"
      lastUpdated="[Insert Effective Date — e.g. December 27, 2026]"
      intro="These Terms explain the basic rules for using AiGurukul, the educational purpose of our content, and important limits on AI-generated responses."
      sections={TERMS_SECTIONS}
      companionHref="/privacy"
      companionLabel="Privacy Policy"
    />
  );
}
