import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { LegalDocumentLayout, LegalSection } from '../../components/LegalDocumentLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy | AI Gurukul 2.0',
  description:
    'Learn how AiGurukul Technologies handles account details, authentication cookies, AI mentor chats, Ayurveda study logs, analytics telemetry, and your privacy rights.',
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'introduction',
    title: '1. Introduction & Scope',
    paragraphs: [
      <>
        This Privacy Policy explains how <strong>AiGurukul Technologies</strong> (&ldquo;AiGurukul&rdquo;,
        &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) collects, uses, stores, and protects
        information when you access or use the AiGurukul web platform and progressive web application
        (collectively, the &ldquo;Platform&rdquo;).
      </>,
      <>
        AiGurukul provides interactive Indian heritage and cultural learning experiences, including the
        Digital Scripture Library, AI Wisdom Mentors, Ayurveda Studio, Vedic Knowledge Graph, Interactive
        Quizzes, Gamification puzzles and quests, and Multi-Language Translation tools.
      </>,
      <>
        This policy applies to information collected through our web interface, backend APIs, and
        authentication workflows. Please read it alongside our{' '}
        <Link href="/terms">Terms of Service</Link>.
      </>,
    ],
  },
  {
    id: 'information-provided',
    title: '2. Information You Provide Directly',
    paragraphs: [
      'When you enroll, sign in, or actively use learning tools on AiGurukul, we store the information you choose to submit:',
    ],
    bullets: [
      <>
        <strong>Account Registration &amp; Profile Details:</strong> Your email address (stored in
        lowercase), display name (2 to 80 characters), account role (<code>learner</code>,{' '}
        <code>scholar</code>, or <code>admin</code>), and for email/password accounts, a cryptographic
        password hash (never your plaintext password).
      </>,
      <>
        <strong>Learning Preferences:</strong> Your default AI mentor persona (<code>krishna</code>,{' '}
        <code>chanakya</code>, <code>vaidya</code>, <code>vyasa</code>, or <code>patanjali</code>),
        preferred interface language (<code>en</code>, <code>hi</code>, <code>gu</code>, etc.), and
        notification preference flag.
      </>,
      <>
        <strong>AI Wisdom Mentor Conversations:</strong> Conversation titles, selected mentor persona,
        questions and messages you type, scriptural citations attached to replies, token usage counts, and
        any optional 1–5 star ratings or feedback comments you submit on responses.
      </>,
      <>
        <strong>Ayurveda Studio Inputs:</strong> Self-reported Prakriti constitution scores (Vata, Pitta,
        Kapha), selected imbalances, and optional Vikriti symptom logs (symptom labels, elevated doshas,
        dates, and notes up to 500 characters).
      </>,
      <>
        <strong>Quizzes &amp; Gamification Activity:</strong> Selected quiz answers, quiz scores, weak
        areas, completion times, XP, virtual coins, unlocked badges, quest progress, virtual inventory
        items, and sliding-puzzle completion history.
      </>,
      <>
        <strong>Feedback &amp; Support Messages:</strong> Name, email address, feedback category, optional
        rating, subject, message content, and the page path where feedback was submitted.
      </>,
      <>
        <strong>Uploaded Knowledge Documents (where permitted):</strong> Files, titles, mime types,
        language/domain metadata, and uploader identifier for documents ingested into the Platform library
        or RAG index.
      </>,
    ],
  },
  {
    id: 'google-signin',
    title: '3. Information Collected via Authentication & Google Sign-In',
    paragraphs: [
      <>
        AiGurukul supports three sign-in methods: quick sign-in with name and email, standard email and
        password login, and <strong>Continue with Google</strong> powered by{' '}
        <strong>Google Identity Services</strong>.
      </>,
    ],
    bullets: [
      <>
        When you choose Google Sign-In, Google issues an OAuth 2.0 ID token that our backend verifies
        with Google&apos;s public keys via <code>google-auth-library</code>.
      </>,
      <>
        From the verified token, we read your Google account identifier (<code>sub</code>), email address,
        email verification status (<code>email_verified</code>), and Google display name. We persist your
        email, display name, verification flag, and the linked <code>google</code> provider ID on your user
        record so future Google sign-ins recognize your account.
      </>,
      <>
        We do <strong>not</strong> request OAuth scopes to access your Gmail, Google Drive, Contacts, or
        Calendar.
      </>,
    ],
  },
  {
    id: 'automatic-data',
    title: '4. Automatically Collected Usage, Activity & Device Data',
    paragraphs: [
      'To secure sessions and understand how learners use educational modules, our systems record technical and activity events:',
    ],
    bullets: [
      <>
        <strong>Session &amp; Security Metadata:</strong> Each authenticated session stores your login method
        (<code>name_email</code>, <code>password</code>, or <code>google</code>), IP address, browser user
        agent string, inferred device category (<code>desktop</code>, <code>tablet</code>,{' '}
        <code>mobile</code>, or <code>unknown</code>), session activity timestamps, logout time, duration,
        and expiration date.
      </>,
      <>
        <strong>Authenticated Page &amp; Feature Telemetry:</strong> Only while you are signed in, the web
        client sends non-blocking activity events recording the page path visited, feature category (
        <code>library</code>, <code>translation</code>, <code>mentor</code>, <code>ayurveda</code>,{' '}
        <code>graph</code>, <code>quiz</code>, <code>gamification</code>, <code>auth</code>,{' '}
        <code>feedback</code>, or <code>general</code>), page dwell duration in seconds, and viewport
        device category. Activity telemetry is disabled on login, registration, offline, and admin views.
      </>,
      <>
        <strong>Rate-Limiting Checks:</strong> API rate limiters inspect request IP addresses, truncated
        token tails, or login email identifiers in memory/Redis for 60-second sliding windows to defend
        against brute-force logins and automated abuse.
      </>,
    ],
  },
  {
    id: 'cookies-storage',
    title: '5. Cookies, Browser Storage & Offline PWA Cache',
    paragraphs: [
      'AiGurukul uses strictly functional cookies and browser storage for authentication, user preferences, and performance. We do not use third-party advertising trackers or cross-site behavioral ad networks.',
    ],
    bullets: [
      <>
        <strong>HttpOnly Session Cookies:</strong> Upon login, the API sets HttpOnly cookies named{' '}
        <code>access_token</code> (15-minute lifespan) and <code>refresh_token</code> (7-day lifespan). In
        production over HTTPS these use <code>Secure</code> and <code>SameSite=None</code> attributes; in
        local HTTP environments they use <code>SameSite=Lax</code>.
      </>,
      <>
        <strong>Local Storage (<code>localStorage</code>):</strong> The browser stores{' '}
        <code>aigurukul_access_token</code> and <code>aigurukul_user</code> (session state),{' '}
        <code>aigurukul_theme_v1</code> (light/dark mode preference), and{' '}
        <code>aigurukul_language_v1</code> / <code>aigurukul_quiz_language_v1</code> (selected language).
      </>,
      <>
        <strong>Session Storage (<code>sessionStorage</code>):</strong> Used temporarily to cache loaded
        Knowledge Graph views for faster navigation during your current tab session.
      </>,
      <>
        <strong>PWA Service Worker Cache (<code>ag-static-v2</code>):</strong> In production builds, the
        service worker caches public static assets and GET page shells locally on your device to speed up
        reloads and support offline fallback. Requests under <code>/api/</code>, <code>/admin/</code>,{' '}
        <code>/login</code>, <code>/register</code>, and <code>/auth/</code> are intentionally bypassed and
        never stored in the static cache.
      </>,
    ],
  },
  {
    id: 'how-we-use',
    title: '6. How We Use Your Information',
    paragraphs: ['We use collected information strictly to operate, personalize, and safeguard AiGurukul:'],
    bullets: [
      'Authenticate your identity, issue and rotate session tokens, and keep your account secure.',
      'Provide interactive learning features, save quiz attempts, track gamification XP/quests, persist Ayurveda Prakriti/Vikriti records, and maintain AI Wisdom Mentor conversation histories.',
      'Remember your preferred language and visual theme across sessions.',
      'Respond to bug reports, content accuracy reports, and support emails.',
      'Generate internal feature usage analytics in the Admin Dashboard to monitor platform health and improve educational materials.',
      'Enforce platform security via rate limiting, input sanitization, and administrative audit logging.',
    ],
  },
  {
    id: 'ai-and-third-parties',
    title: '7. AI Processing & Third-Party Service Providers',
    paragraphs: [
      'Certain Platform features rely on external infrastructure or service providers configured by the deployment operator:',
    ],
    bullets: [
      <>
        <strong>External AI Inference Providers:</strong> When external AI providers are enabled (for
        example, <strong>Groq</strong> as configured via <code>AI_PROVIDER</code>, or OpenAI, Anthropic, or
        Google Gemini where configured), the prompts you submit to AI Wisdom Mentors or quiz/translation
        generators—along with relevant conversation context—are transmitted to that provider to generate a
        response. When running in local fallback mode, prompts stay within our application infrastructure.
      </>,
      <>
        <strong>Google Identity Services &amp; Google Fonts:</strong> Used respectively when you choose
        Google Sign-In and to serve typography assets in the browser.
      </>,
      <>
        <strong>Database, Cache &amp; Storage Infrastructure:</strong> Data is stored in{' '}
        <strong>MongoDB</strong> (via Mongoose models), optional <strong>Redis</strong> caches/rate-limit
        stores, and configured file storage (local server storage or S3-compatible object storage if enabled
        for uploaded documents).
      </>,
    ],
    callout: {
      title: 'Mindful Prompting Reminder',
      tone: 'gold',
      body: (
        <>
          Please avoid entering sensitive personal medical records, government ID numbers, banking
          details, or confidential third-party information into AI chat prompts or feedback forms.
        </>
      ),
    },
  },
  {
    id: 'data-sharing',
    title: '8. Data Sharing & Disclosure',
    paragraphs: [
      <>
        <strong>We do not sell, rent, or trade your personal information</strong> to third parties or data
        brokers.
      </>,
    ],
    bullets: [
      <>
        <strong>Authorized Administrators:</strong> Verified administrators (authenticated against MongoDB
        and the backend admin allowlist) can view learner lists, session status, aggregated analytics,
        mentor prompt history logs, and feedback tickets inside the Admin Dashboard for moderation,
        troubleshooting, and platform governance.
      </>,
      <>
        <strong>Operational Service Providers:</strong> Infrastructure, database hosting, authentication, and
        configured AI inference providers receive only the data needed to perform their technical functions.
      </>,
      <>
        <strong>Legal &amp; Safety Disclosures:</strong> We may disclose information if required by
        applicable Indian or local law, court order, or lawful government request, or when necessary to
        prevent security threats, fraud, or abuse.
      </>,
    ],
  },
  {
    id: 'data-retention',
    title: '9. Data Retention',
    bullets: [
      <>
        <strong>Authentication Sessions:</strong> MongoDB <code>user_sessions</code> include an automatic
        TTL expiration index on <code>expiresAt</code>, which automatically deletes expired session records
        after their 7-day lifespan. Signing out immediately marks the session invalid.
      </>,
      <>
        <strong>Learning Profiles, Conversations, Quizzes, Telemetry &amp; Feedback:</strong> Account
        profiles, AI mentor conversations/history, quiz attempts, Ayurveda logs, gamification profiles,
        user activity records, and feedback tickets remain stored in our database to preserve your learning
        progress until removed via an individual deletion request or administrative cleanup.{' '}
        <em>
          (An automated multi-year archival/purge schedule for non-session collections is not currently
          configured in code and will be finalized with the platform operator.)
        </em>
      </>,
      <>
        <strong>Browser Storage:</strong> Tokens and preferences stored in your browser remain until you
        sign out or clear your browser site data.
      </>,
    ],
  },
  {
    id: 'security',
    title: '10. Data Security Measures',
    paragraphs: [
      'AiGurukul implements technical safeguards observed in the application architecture, including:',
    ],
    bullets: [
      'Cryptographic hashing for account passwords and SHA-256 hashing of stored refresh tokens so raw refresh secrets are not persisted in MongoDB.',
      'Short-lived JWT access tokens paired with HttpOnly refresh cookies and CORS origin validation.',
      'Helmet HTTP security headers, NoSQL-injection and path-traversal input sanitization, Zod schema validation, and sliding-window rate limiting on auth and API routes.',
      'Strict server-side role and allowlist verification for administrative routes.',
    ],
    afterBullets: [
      <>
        Despite these precautions, no online transmission or electronic database can be guaranteed 100%
        secure. Please use strong credentials and avoid reusing passwords across services.
      </>,
    ],
  },
  {
    id: 'rights-and-choices',
    title: '11. Your Rights & Choices',
    paragraphs: [
      "Depending on your jurisdiction, including rights principles under India's Digital Personal Data Protection (DPDP) Act, 2023 once applicable provisions are in force, you may exercise choices over your personal data:",
    ],
    bullets: [
      <>
        <strong>In-App Controls:</strong> You may update your display name and preferences, change your
        password (for password-based accounts), archive/delete Wisdom Mentor conversations, delete active
        quiz sessions, or sign out at any time (which invalidates your session and clears local auth storage).
      </>,
      <>
        <strong>Access, Correction &amp; Account Deletion Requests:</strong> AiGurukul does{' '}
        <strong>not</strong> currently provide an automated self-service &ldquo;Delete Account&rdquo; or
        full JSON data-export button in the user interface. To request a copy, correction, or complete
        deletion of your account and associated database records, email{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a> from your registered email address.
      </>,
      <>
        <strong>Browser Controls:</strong> You may block third-party scripts or clear cookies,{' '}
        <code>localStorage</code>, and service worker caches via your browser settings (note that blocking
        essential auth cookies or storage may prevent sign-in).
      </>,
    ],
  },
  {
    id: 'childrens-privacy',
    title: '12. Children’s Privacy & Parental Consent',
    paragraphs: [
      <>
        AiGurukul is designed as an educational resource for students and learners exploring Indian heritage.
        Where you are under the age of majority (18 years in India under applicable digital privacy
        frameworks such as the DPDP Act, 2023), you should enroll and use the Platform only with the
        knowledge, supervision, and verifiable consent of a parent or legal guardian, or through an
        authorized educational context.
      </>,
      <>
        We do not knowingly serve targeted behavioral advertising or profiling to minors. If you are a
        parent or guardian and believe a minor has provided personal data without appropriate consent,
        please write to <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a> so we can review
        and remove the information promptly.
      </>,
    ],
  },
  {
    id: 'policy-changes',
    title: '13. Changes to This Privacy Policy',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect new features, AI provider updates, or legal requirements. When changes are made, we will update the "Last Updated" date at the top of this page. Continued use of the Platform after updates take effect indicates acknowledgement of the revised policy.',
    ],
  },
  {
    id: 'contact',
    title: '14. Contact & Grievance Information',
    paragraphs: [
      'For privacy questions, account access or deletion requests, or grievance inquiries, please contact us:',
    ],
    bullets: [
      <>
        <strong>Entity:</strong> AiGurukul Technologies
      </>,
      <>
        <strong>Email:</strong> <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a>
      </>,
      <>
        <strong>Location:</strong> India <em>(Full registered correspondence address and designated Grievance Officer details to be confirmed prior to commercial expansion.)</em>
      </>,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      docType="privacy"
      eyebrow="Privacy & Data Governance"
      title="Privacy Policy"
      subtitle="A transparent explanation of how AiGurukul handles your account details, learning progress, AI mentor inquiries, Ayurveda study notes, browser storage, and privacy rights."
      lastUpdated="December 27, 2026"
      companionLink={{
        href: '/terms',
        label: 'Terms of Service',
        description:
          'Review acceptable use rules, AI accuracy limitations, Ayurveda educational disclaimers, and governing terms.',
      }}
      summaryCards={[
        {
          title: 'No Data Selling',
          detail:
            'AiGurukul does not sell personal learner information or serve third-party behavioral ad trackers.',
          tone: 'teal',
        },
        {
          title: 'Session Security',
          detail:
            'HttpOnly auth cookies, SHA-256 refresh hashes, and 7-day MongoDB TTL session auto-expiry.',
          tone: 'gold',
        },
        {
          title: 'Mindful AI Use',
          detail:
            'Mentor prompts may be processed by configured LLM APIs (e.g., Groq); avoid entering private medical or financial secrets.',
          tone: 'warn',
        },
      ]}
      sections={PRIVACY_SECTIONS}
    />
  );
}
