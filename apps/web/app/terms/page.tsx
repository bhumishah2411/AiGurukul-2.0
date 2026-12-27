import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { LegalDocumentLayout, LegalSection } from '../../components/LegalDocumentLayout';

export const metadata: Metadata = {
  title: 'Terms of Service | AI Gurukul 2.0',
  description:
    'Terms governing the use of AiGurukul, including AI Wisdom Mentor accuracy limitations, Ayurveda educational-only disclaimers, user responsibilities, and Indian law.',
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    paragraphs: [
      <>
        By accessing, browsing, registering for, or using the <strong>AiGurukul</strong> web platform or
        progressive web application (operated by <strong>AiGurukul Technologies</strong>), you agree to be
        bound by these Terms of Service (&ldquo;Terms&rdquo;) and our{' '}
        <Link href="/privacy">Privacy Policy</Link>.
      </>,
      'If you do not agree with any part of these Terms, please discontinue using the Platform.',
    ],
  },
  {
    id: 'service-description',
    title: '2. Description of the Service',
    paragraphs: [
      'AiGurukul is an educational and cultural heritage platform designed to help learners explore classical Indian knowledge systems through modern interactive modules, including:',
    ],
    bullets: [
      'Digital Scripture Library featuring structured chapter/verse reading across classical texts (such as the Bhagavad Gita, Valmiki Ramayana, Mahabharata, Panchatantra, Arthashastra, Patanjali Yoga Sutras, and Charaka Samhita).',
      'AI Wisdom Mentors providing conversational exploration inspired by classical personas (Krishna, Chanakya, Vaidya, Vyasa, and Patanjali).',
      'Ayurveda Studio offering educational reference material on herbs, Prakriti constitutions, and Vikriti logs.',
      'Vedic Knowledge Graph, Interactive Quizzes, Multi-Language Translation tools, and Gamification puzzles, quests, and XP tracking.',
    ],
  },
  {
    id: 'eligibility',
    title: '3. Eligibility & Supervision for Minors',
    paragraphs: [
      'You represent that you are legally competent to enter into these Terms under applicable law, or—if you are under 18 years of age—that you are using AiGurukul with the consent and supervision of a parent, legal guardian, or authorized educator.',
    ],
  },
  {
    id: 'accounts-security',
    title: '4. Accounts & Authentication',
    paragraphs: [
      'Core learning features require signing in via Name & Email, Email & Password, or Google Sign-In. When using an account, you agree to:',
    ],
    bullets: [
      'Provide truthful, valid contact information and refrain from impersonating another person or administrator.',
      'Maintain the security of your device, browser session, and password credentials.',
      'Accept responsibility for activity carried out under your signed-in session, and notify us promptly if you suspect unauthorized access.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '5. Acceptable Use & Prohibited Conduct',
    paragraphs: ['You agree to use AiGurukul lawfully and respectfully. You must NOT:'],
    bullets: [
      'Attempt to bypass authentication gates, rate limits, input sanitization, or administrative access controls, or probe for NoSQL injection, path traversal, or security vulnerabilities.',
      'Use automated bots, scrapers, or bulk harvesting tools to extract datasets, API endpoints, or compiled library collections without written permission.',
      'Submit unlawful, defamatory, harassing, hateful, obscene, or harmful content in AI prompts, feedback forms, or uploaded documents.',
      'Interfere with platform availability, inject malicious payloads, or upload copyrighted material without authorization.',
    ],
  },
  {
    id: 'ai-disclaimer',
    title: '6. AI Wisdom Mentors & Accuracy Disclaimer',
    paragraphs: [
      "AiGurukul's AI Wisdom Mentors, automated quiz generators, RAG retrieval responses, and AI-assisted translations generate output using computational retrieval and configured Large Language Models (such as Groq or other enabled providers).",
    ],
    bullets: [
      <>
        <strong>No Guarantee of Accuracy:</strong> Artificial intelligence systems can make mistakes,
        misquote verses, conflate commentaries, omit nuance, or produce incomplete translations.
      </>,
      <>
        <strong>Educational Guidance Only:</strong> AI outputs do not constitute authoritative religious
        rulings, legal advice, financial advice, psychological counseling, or professional medical guidance.
      </>,
      <>
        <strong>Verification Responsibility:</strong> Always verify critical scriptural references,
        scholarly claims, or life decisions against primary authoritative texts and qualified human
        teachers or professionals.
      </>,
    ],
    callout: {
      title: 'Important Notice About AI Responses',
      tone: 'gold',
      body: (
        <>
          AI personas (such as Krishna, Chanakya, Vaidya, Vyasa, and Patanjali) are educational simulation
          interfaces grounded in classical texts—not real individuals, spiritual authorities, or licensed
          professionals.
        </>
      ),
    },
  },
  {
    id: 'ayurveda-disclaimer',
    title: '7. Ayurveda & Health Content Disclaimer (Educational Only)',
    paragraphs: [
      <>
        All information presented in the <strong>Ayurveda Studio</strong>, medicinal plant guides,
        Prakriti/Vikriti tools, Charaka Samhita excerpts, diet/routine notes, and AI Vaidya chats is provided{' '}
        <strong>exclusively for cultural, historical, and educational study</strong>.
      </>,
    ],
    bullets: [
      <>
        <strong>Not Medical Advice:</strong> Nothing on AiGurukul constitutes medical advice, clinical
        diagnosis, prescription, disease treatment, or prevention guidance.
      </>,
      <>
        <strong>Consult Qualified Professionals:</strong> Always consult a qualified physician or licensed
        Ayurvedic practitioner (Vaidya) before starting, stopping, or changing any herb, supplement, diet,
        or wellness regimen—especially during pregnancy, breastfeeding, chronic conditions, allergies, or
        prescription medication use.
      </>,
      <>
        <strong>Emergencies:</strong> Never ignore professional medical care or delay seeking emergency
        treatment because of educational content read on AiGurukul.
      </>,
    ],
    callout: {
      title: 'Medical & Wellness Warning',
      tone: 'warn',
      body: (
        <>
          AiGurukul does not evaluate individual medical safety. Classical Ayurvedic texts describe
          traditional concepts that may interact with modern medicines or personal health conditions.
        </>
      ),
    },
  },
  {
    id: 'classical-texts',
    title: '8. Classical Texts, Translations & Educational Reference',
    paragraphs: [
      'Classical Sanskrit scriptures, summaries, transliterations, and translations hosted in the Library are curated for accessible cultural education. Public-domain classical source texts belong to shared human heritage, while translated phrasing, UI annotations, and structured study guides remain educational interpretations rather than definitive canonical rulings.',
    ],
  },
  {
    id: 'intellectual-property',
    title: '9. Intellectual Property Rights',
    paragraphs: [
      <>
        Except for underlying public-domain classical works and third-party open-source libraries, the{' '}
        <strong>AiGurukul</strong> name, Lotus emblem, visual design, custom illustrations, curated puzzle
        assets, Knowledge Graph structure, source code, and original educational compilations are the
        intellectual property of <strong>AiGurukul Technologies</strong> or its licensors.
      </>,
      'You receive a limited, non-exclusive, revocable license to access and use the Platform for personal, non-commercial educational study.',
    ],
  },
  {
    id: 'user-content',
    title: '10. User Submissions & Uploaded Documents',
    paragraphs: [
      'You retain ownership of original notes, prompts, feedback submissions, and documents you submit. However, you grant AiGurukul Technologies a worldwide, non-exclusive license to store, process, index (where uploaded to the document knowledge base), and render your submissions as needed to operate, moderate, and improve the Platform.',
      'You confirm that you have the legal right to submit any text or document you upload and that it does not violate third-party copyright or privacy rights.',
    ],
  },
  {
    id: 'feedback-license',
    title: '11. Feedback & Suggestions',
    paragraphs: [
      'If you submit ratings, bug reports, or improvement ideas through the feedback widget or support channels, AiGurukul Technologies may freely adopt and implement those suggestions to improve the Platform without compensation or obligation to you.',
    ],
  },
  {
    id: 'gamification',
    title: '12. Gamification, XP, Coins & Virtual Collectibles',
    paragraphs: [
      'Experience points (XP), Gurukul coins, levels, streaks, quests, badges, and virtual inventory relics are purely educational game mechanics designed to encourage consistent study. They hold zero monetary value, cannot be transferred, sold, or redeemed for real-world currency, and may be adjusted or reset during platform updates.',
    ],
  },
  {
    id: 'third-party-services',
    title: '13. Third-Party Links & Integrations',
    paragraphs: [
      'Certain library modules acknowledge or link to external reference sites, and the Platform integrates third-party services such as Google Sign-In, Google Fonts, and configured external LLM inference providers. AiGurukul Technologies does not control and is not responsible for the availability, accuracy, or privacy practices of external websites or third-party platforms.',
    ],
  },
  {
    id: 'availability-termination',
    title: '14. Availability, Modifications & Account Suspension',
    paragraphs: [
      'We continually refine AiGurukul and may add, update, suspend, or discontinue features, datasets, or AI personas at any time without prior notice.',
      'Administrators may restrict or suspend accounts that violate these Terms, abuse API limits, compromise security, or upload harmful material. You may stop using AiGurukul at any time or request account deletion by contacting contact@aigurukul.org.',
    ],
  },
  {
    id: 'warranties',
    title: '15. Disclaimer of Warranties',
    paragraphs: [
      'To the fullest extent permitted by applicable law, the Platform and all content, translations, quizzes, Ayurveda materials, and AI outputs are provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind—whether express, implied, or statutory—including implied warranties of merchantability, fitness for a particular educational purpose, uninterrupted uptime, or accuracy.',
    ],
  },
  {
    id: 'limitation-liability',
    title: '16. Limitation of Liability',
    paragraphs: [
      'To the fullest extent permitted by applicable law, AiGurukul Technologies and its creators, contributors, and affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of data, academic outcomes, health decisions, or reliance placed on AI responses or educational Ayurveda descriptions arising out of or related to your use of the Platform.',
      <>
        <em>
          (Any statutory consumer rights that cannot lawfully be excluded remain unaffected; specific
          monetary liability cap wording is subject to final legal counsel review.)
        </em>
      </>,
    ],
  },
  {
    id: 'indemnification',
    title: '17. Indemnification',
    paragraphs: [
      'You agree to indemnify and hold harmless AiGurukul Technologies from claims, liabilities, damages, and reasonable legal expenses arising directly from your misuse of the Platform, violation of these Terms, or infringement of third-party rights through content you submit.',
    ],
  },
  {
    id: 'governing-law',
    title: '18. Governing Law & Dispute Resolution',
    paragraphs: [
      <>
        These Terms are governed by and construed in accordance with the laws of <strong>India</strong>.{' '}
        <em>
          (Exclusive court jurisdiction city/state in India to be confirmed by the operator prior to
          general public release.)
        </em>
      </>,
      <>
        Before commencing formal legal action, you agree to first contact us at{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a> with a brief description of your
        concern so both sides can attempt an amicable resolution in good faith.
      </>,
    ],
  },
  {
    id: 'changes-and-contact',
    title: '19. Changes to Terms & Contact Information',
    paragraphs: [
      'We may revise these Terms periodically to reflect new capabilities, legal requirements, or operational updates. Revised Terms become effective when posted on /terms with an updated "Last Updated" date. Continued use after posting constitutes acceptance of the updated Terms.',
      <>
        Questions or legal notices regarding these Terms may be directed to{' '}
        <strong>AiGurukul Technologies</strong> at{' '}
        <a href="mailto:contact@aigurukul.org">contact@aigurukul.org</a>.
      </>,
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalDocumentLayout
      docType="terms"
      eyebrow="Platform Rules & Disclaimers"
      title="Terms of Service"
      subtitle="The rules, educational boundaries, AI accuracy disclosures, Ayurveda non-medical disclaimers, and legal terms governing use of AiGurukul."
      lastUpdated="December 27, 2026"
      companionLink={{
        href: '/privacy',
        label: 'Privacy Policy',
        description:
          'See what account, AI chat, quiz, telemetry, and browser storage data AiGurukul collects and how to request deletion.',
      }}
      summaryCards={[
        {
          title: 'Educational Purpose',
          detail:
            'Scriptures, puzzles, quizzes, and translations are cultural learning aids—verify critical scholarly claims.',
          tone: 'gold',
        },
        {
          title: 'AI May Make Mistakes',
          detail:
            'AI Wisdom Mentor answers are generated programmatically and are not infallible authority or professional counsel.',
          tone: 'teal',
        },
        {
          title: 'Ayurveda Is Not Medical Advice',
          detail:
            'Herbs, Prakriti profiles, and classical remedies are strictly educational; consult a licensed doctor or Vaidya.',
          tone: 'warn',
        },
      ]}
      sections={TERMS_SECTIONS}
    />
  );
}
