import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { LegalDocumentLayout, LegalSection } from '../../components/LegalDocumentLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy | AI Gurukul 2.0',
  description:
    'Simple overview of how AiGurukul collects, uses, and protects learner information, including Google Sign-In and student privacy.',
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'information-collected',
    heading: '1. Information We Collect',
    paragraphs: [
      'When you create an account or use learning features on AiGurukul, we collect only the information needed to run the platform:',
    ],
    bullets: [
      <>
        <strong>Account Details:</strong> Your name, email address, hashed password (if you use
        email and password sign-in), and preferred language or wisdom mentor setting.
      </>,
      <>
        <strong>Learning Activity:</strong> Questions sent to AI Wisdom Mentors, quiz answers and
        scores, Ayurveda self-assessment and log entries, puzzle progress, and feedback messages you
        submit.
      </>,
      <>
        <strong>Basic Technical &amp; Usage Data:</strong> IP address, browser type, device type
        (mobile, tablet, or desktop), session timestamps, and page activity recorded while you are
        signed in.
      </>,
    ],
  },
  {
    id: 'google-signin',
    heading: '2. Google Sign-In',
    paragraphs: [
      'If you sign in with Google, AiGurukul uses Google Identity Services to verify your Google account. We receive your name, verified email address, and Google account identifier so we can create or open your AiGurukul account.',
      'We do not request access to your Gmail, Google Drive, Contacts, or Calendar.',
    ],
  },
  {
    id: 'how-we-use',
    heading: '3. How We Use Your Information',
    paragraphs: ['We use your information strictly to operate and improve AiGurukul:'],
    bullets: [
      'To authenticate your account and keep your login session active and secure.',
      'To save your quiz history, puzzle progress, language choice, and AI mentor conversations.',
      'To review feedback or support inquiries and protect the platform from abuse via rate limiting.',
    ],
    // No selling of learner data
  },
  {
    id: 'cookies-storage',
    heading: '4. Cookies & Browser Storage',
    paragraphs: [
      'AiGurukul uses essential HttpOnly authentication cookies and local browser storage to keep you signed in and remember your light/dark theme and language choice. In production, static assets may also be cached locally for offline app support.',
      'We do not use third-party advertising trackers or sell personal information.',
    ],
  },
  {
    id: 'third-party-services',
    heading: '5. Third-Party Services',
    paragraphs: [
      'Depending on server configuration, prompts entered in AI features may be processed by external AI providers (such as Groq when enabled), sign-in uses Google Identity Services, and typography loads via Google Fonts. Please avoid typing sensitive personal, financial, or medical details into AI chats.',
    ],
  },
  {
    id: 'childrens-privacy',
    heading: "6. Children's & School Student Privacy",
    paragraphs: [
      'AiGurukul is built for students and learners exploring Indian heritage and philosophy. Students under 18 should use the platform with parent, legal guardian, or school supervision and consent where required by applicable law.',
      <>
        We do not serve targeted ads to students. Parents or guardians who wish to review or request
        deletion of a student&apos;s information can contact us at{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a> (or{' '}
        <em>[confirm dedicated student/grievance contact email if different]</em>).
      </>,
    ],
  },
  {
    id: 'retention-and-choices',
    heading: '7. Data Retention & Your Choices',
    paragraphs: [
      'Login sessions automatically expire after 7 days. You can sign out at any time, delete active quiz sessions, or archive saved AI mentor conversations inside the app.',
      <>
        Automated self-service account deletion is not currently built into the app. To request
        access, correction, or deletion of your account data, email{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a>.{' '}
        <em>[Confirm exact data retention period and Grievance Officer details before launch.]</em>
      </>,
    ],
  },
  {
    id: 'changes-and-contact',
    heading: '8. Updates & Contact',
    paragraphs: [
      <>
        We may update this Privacy Policy as AiGurukul grows, and changes will appear on this page
        with a new &ldquo;Last Updated&rdquo; date. Please also read our{' '}
        <Link href="/terms">Terms of Service</Link>.
      </>,
      <>
        <strong>Contact:</strong> AiGurukul Technologies &middot;{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a> &middot; India{' '}
        <em>([Insert official postal address])</em>.
      </>,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      lastUpdated="[December 27, 2026]"
      intro="AiGurukul Technologies respects your privacy. This policy explains simply what information is collected when you use AiGurukul, how it is used, and how students and families stay in control."
      sections={PRIVACY_SECTIONS}
      companionHref="/terms"
      companionLabel="Terms of Service"
    />
  );
}
