'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../hooks/useAuth';
import { trackActivity } from '../../lib/activity';

// =========================================================================
// DATA STRUCTURES
// =========================================================================

interface WordMeaning {
  sanskrit: string;
  transliteration: string;
  meaning: string;
}

interface ChapterDetail {
  id: string;
  number: number;
  sanskritTitle: string;
  transliteration: string;
  englishTitle: string;
  summary: string;
  tags: string[];
  keyShloka: {
    speaker?: string;
    sanskrit: string;
    transliteration: string;
    translation: string;
    wordBreakdown?: WordMeaning[];
  };
  coreLesson: string;
  modernConnection: string;
  onlineReadUrl: string;
}

interface AncientBook {
  id: string;
  title: string;
  sanskritTitle: string;
  heroImage: string;
  heroHighlights: [string, string, string];
  heroQuote: string;
  heroQuoteSource: string;
  icon: string;
  color: string;
  author: string;
  period: string;
  scope: string;
  tradition: string;
  overview: string;
  fullOnlineUrl: string;
  chapters: ChapterDetail[];
}

// =========================================================================
// CANONICAL ANCIENT BOOKS REPOSITORY
// =========================================================================

const ANCIENT_BOOKS: AncientBook[] = [
  // -----------------------------------------------------------------------
  // 1. BHAGAVAD GITA (All 18 Chapters)
  // -----------------------------------------------------------------------
  {
    id: 'gita',
    title: 'Bhagavad Gita',
    sanskritTitle: 'श्रीमद्भगवद्गीता',
    heroImage: '/images/library/gita.webp',
    heroHighlights: ['18 Chapters', '700 Shlokas', 'Timeless Wisdom'],
    heroQuote: 'Whenever there is a decline in righteousness and a rise in unrighteousness, I manifest Myself.',
    heroQuoteSource: 'Bhagavad Gita (4.7)',
    icon: '🕉️',
    color: '#C6A45C',
    author: 'Maharishi Vedavyasa (Krishna-Arjuna Dialogue)',
    period: '~500 BCE – 200 BCE',
    scope: '18 Chapters · 700 Shlokas',
    tradition: 'Prasthanatrayi · Bhishma Parva of Mahabharata',
    overview:
      'A famous 700-verse conversation between Prince Arjuna and Lord Krishna on the battlefield of Kurukshetra. Each of the 18 chapters shares a clear lesson on doing your duty, staying calm, and living with wisdom and kindness.',
    fullOnlineUrl: 'https://www.holy-bhagavad-gita.org/',
    chapters: [
      {
        id: 'gita-ch-1',
        number: 1,
        sanskritTitle: 'अर्जुन विषाद योग',
        transliteration: 'Arjuna Vishada Yoga',
        englishTitle: "The Yoga of Arjuna's Grief",
        summary:
          'Arjuna sees his own teachers, elders, and family ready for battle. Filled with sadness and doubt, he lowers his bow and feels unable to fight.',
        tags: ['Grief', 'Duty', 'Doubt', 'Courage'],
        keyShloka: {
          speaker: 'धृतराष्ट्र उवाच —',
          sanskrit:
            'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥',
          transliteration:
            'dharma-kṣetre kuru-kṣetre samavetā yuyutsavaḥ |\nmāmakāḥ pāṇḍavāś caiva kim akurvata sañjaya ||',
          translation:
            'Dhritarashtra said: O Sanjaya, assembled on the sacred plain of Kurukshetra with a desire to fight, what did my sons and the sons of Pandu do?',
          wordBreakdown: [
            { sanskrit: 'धर्मक्षेत्रे', transliteration: 'dharma-kṣetre', meaning: 'in the field of righteousness' },
            { sanskrit: 'कुरुक्षेत्रे', transliteration: 'kuru-kṣetre', meaning: 'at the sacred field of Kurukshetra' },
            { sanskrit: 'समवेताः', transliteration: 'samavetāḥ', meaning: 'assembled together' },
            { sanskrit: 'युयुत्सवः', transliteration: 'yuyutsavaḥ', meaning: 'desiring to fight' },
            { sanskrit: 'मामकाः', transliteration: 'māmakāḥ', meaning: 'my people' },
            { sanskrit: 'पाण्डवाः', transliteration: 'pāṇḍavāḥ', meaning: 'the sons of Pandu' },
          ],
        },
        coreLesson:
          'Even brave and skilled people can feel overwhelmed by worry. Accepting your feelings honestly is the first step toward finding clarity.',
        modernConnection:
          'Before a tough exam, match, or big decision, stress can make your mind freeze. Taking a breath and facing what is bothering you helps you move forward calmly.',
        onlineReadUrl: 'https://www.updesh.app/chapter/1/',
      },
      {
        id: 'gita-ch-2',
        number: 2,
        sanskritTitle: 'सांख्य योग',
        transliteration: 'Sankhya Yoga',
        englishTitle: 'The Yoga of Knowledge',
        summary:
          'Krishna explains that the soul never dies while the body changes over time, and teaches Arjuna to work sincerely without worrying over the final result.',
        tags: ['Soul', 'Effort', 'Inner Calm', 'Duty'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
          transliteration:
            'karmaṇy evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo \'stv akarmaṇi ||',
          translation:
            'You have a right only to perform your duty, but never to the fruits of action. Never consider yourself the cause of results, nor let your attachment be to inaction.',
          wordBreakdown: [
            { sanskrit: 'कर्मणि', transliteration: 'karmaṇi', meaning: 'in action / duty' },
            { sanskrit: 'एव', transliteration: 'eva', meaning: 'only' },
            { sanskrit: 'अधिकारः', transliteration: 'adhikāraḥ', meaning: 'right / mastery' },
            { sanskrit: 'ते', transliteration: 'te', meaning: 'your' },
            { sanskrit: 'मा फलेषु', transliteration: 'mā phaleṣu', meaning: 'never in the results' },
            { sanskrit: 'अकर्मणि', transliteration: 'akarmaṇi', meaning: 'in inaction / sloth' },
          ],
        },
        coreLesson:
          'Put 100% of your energy into your effort and preparation instead of stressing over the final result.',
        modernConnection:
          'Worrying too much about marks or winning makes students nervous during exams and interviews. Focusing on doing your best right now keeps you calm and helps you perform better.',
        onlineReadUrl: 'https://www.updesh.app/chapter/2/',
      },
      {
        id: 'gita-ch-3',
        number: 3,
        sanskritTitle: 'कर्म योग',
        transliteration: 'Karma Yoga',
        englishTitle: 'The Yoga of Action',
        summary:
          'Krishna teaches that everyone must stay active in life. Good work means doing your duty honestly to help others without being selfish.',
        tags: ['Action', 'Duty', 'Selfless Work', 'Teamwork'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यद्यदाचरति श्रेष्ठस्तत्तदेवेतरोजनः।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते॥',
          transliteration:
            'yad yad ācarati śreṣṭhas tat tad evetaro janaḥ |\nsa yat pramāṇaṁ kurute lokas tad anuvartate ||',
          translation:
            'Whatever standard a great person sets by exemplary action, ordinary people follow. Whatever benchmark they establish, the entire world pursues.',
        },
        coreLesson:
          'True leadership is not about commanding others; it is about setting a good example through your own honest actions.',
        modernConnection:
          'At school, at home, or on a team, people learn more from what you do than from what you say. When you stay honest and hardworking, others naturally follow your example.',
        onlineReadUrl: 'https://www.updesh.app/chapter/3/',
      },
      {
        id: 'gita-ch-4',
        number: 4,
        sanskritTitle: 'ज्ञान कर्म संन्यास योग',
        transliteration: 'Jnana Karma Sanyasa Yoga',
        englishTitle: 'The Yoga of Knowledge & Renunciation of Action',
        summary:
          'Explains how timeless wisdom has been passed down through generations, and how working with understanding keeps your heart free from selfishness.',
        tags: ['Wisdom', 'Dharma', 'Fairness', 'Truth'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
          transliteration:
            'yadā yadā hi dharmasya glānir bhavati bhārata |\nabhyutthānam adharmasya tadātmānaṁ sṛjāmy aham ||',
          translation:
            'Whenever there is a decline in righteousness and a rise in unrighteousness, O Bharata, at that time I manifest Myself.',
        },
        coreLesson:
          'Whenever fairness and goodness weaken, wise forces and brave people step up to restore balance.',
        modernConnection:
          'Whenever a school, workplace, or community becomes unfair, honest people stand up, speak the truth, and help make things right again.',
        onlineReadUrl: 'https://www.updesh.app/chapter/4/',
      },
      {
        id: 'gita-ch-5',
        number: 5,
        sanskritTitle: 'कर्म संन्यास योग',
        transliteration: 'Karma Sanyasa Yoga',
        englishTitle: 'The Yoga of Renunciation',
        summary:
          'Shows how you can work actively in the world while keeping your heart peaceful—just like a lotus leaf that stays dry even while floating on water.',
        tags: ['Detachment', 'Inner Peace', 'Lotus Example'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः।\nलिप्यते न स पापेन पद्मपत्रमिवाम्भसा॥',
          transliteration:
            'brahmaṇy ādhāya karmāṇi saṅgaṁ tyaktvā karoti yaḥ |\nlipyate na sa pāpena padma-patram ivāmbhasā ||',
          translation:
            'One who acts offering all deeds to the Supreme, abandoning all selfish attachment, remains untouched by negativity, like a lotus leaf in water.',
        },
        coreLesson:
          'You do not have to run away from daily life to be peaceful. Do your work well without letting greed or selfishness stick to your heart.',
        modernConnection:
          'Even in competitive classrooms, sports, or busy workplaces, you can work hard while staying honest, kind, and calm.',
        onlineReadUrl: 'https://www.updesh.app/chapter/5/',
      },
      {
        id: 'gita-ch-6',
        number: 6,
        sanskritTitle: 'आत्मसंयम योग',
        transliteration: 'Atma Samyama Yoga',
        englishTitle: 'The Yoga of Meditation & Mind Mastery',
        summary:
          'Gives simple steps for meditation and self-discipline. Your mind can be your best friend or your worst enemy, depending on how you train it.',
        tags: ['Meditation', 'Mind Control', 'Habits', 'Self-Mastery'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
          transliteration:
            'uddhared ātmanātmānaṁ nātmānam avasādayet |\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ ||',
          translation:
            'Elevate yourself through your own mind; do not degrade yourself. For the mind alone is your best ally, and the mind alone is your worst enemy.',
        },
        coreLesson:
          'No one can hold you back when your mind is calm and disciplined; negative self-talk is what weakens you most.',
        modernConnection:
          'Replacing negative thoughts ("I cannot do this") with calm step-by-step effort helps students overcome stress and build real confidence.',
        onlineReadUrl: 'https://www.updesh.app/chapter/6/',
      },
      {
        id: 'gita-ch-7',
        number: 7,
        sanskritTitle: 'ज्ञान विज्ञान योग',
        transliteration: 'Jnana Vijnana Yoga',
        englishTitle: 'The Yoga of Knowledge & Realization',
        summary:
          'Krishna explains the visible world around us and the quiet inner spirit that holds all of creation together like pearls on a single thread.',
        tags: ['Creation', 'Nature', 'Unity'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥',
          transliteration:
            'mattaḥ parataraṁ nānyat kiñcid asti dhanañjaya |\nmayi sarvam idaṁ protaṁ sūtre maṇi-gaṇā iva ||',
          translation:
            'There is nothing higher than Me, O Arjuna. All this universe is strung upon Me, like pearls upon a sacred thread.',
        },
        coreLesson:
          'Beneath all the differences we see around us, one shared thread connects every living being.',
        modernConnection:
          'Just as science searches for simple laws that connect everything in nature, ancient Indian wisdom teaches us to respect all people and living things as connected.',
        onlineReadUrl: 'https://www.updesh.app/chapter/7/',
      },
      {
        id: 'gita-ch-8',
        number: 8,
        sanskritTitle: 'अक्षरब्रह्म योग',
        transliteration: 'Akshara Brahma Yoga',
        englishTitle: 'The Yoga of the Imperishable Absolute',
        summary:
          'Explains why remembering what truly matters every day builds lasting inner peace throughout life and even at life’s end.',
        tags: ['Mindfulness', 'Daily Habits', 'Focus'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अन्तकाले च मामेव स्मरन्मुक्त्वा कलेवरम्।\nयः प्रयाति स मद्भावं याति नास्त्यत्र संशयः॥',
          transliteration:
            'anta-kāle ca mām eva smaran muktvā kalevaram |\nyaḥ prayāti sa mad-bhāvaṁ yāti nāsty atra saṁśayaḥ ||',
          translation:
            'Whoever remembers Me at the time of leaving the body attains My divine state; of this there is no doubt.',
        },
        coreLesson:
          'What you practice every day is what naturally guides you when a sudden challenge arrives.',
        modernConnection:
          'During a big exam, match, or emergency, students, athletes, and musicians rely on the calm habits they practiced every day beforehand.',
        onlineReadUrl: 'https://www.updesh.app/chapter/8/',
      },
      {
        id: 'gita-ch-9',
        number: 9,
        sanskritTitle: 'राजविद्या राजगुह्य योग',
        transliteration: 'Raja Vidya Raja Guhya Yoga',
        englishTitle: 'The Yoga of Sovereign Science & Secret',
        summary:
          'Shares the simple strength of pure devotion: when you stay faithful to goodness with a sincere heart, you always feel supported.',
        tags: ['Grace', 'Devotion', 'Protection'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
          transliteration:
            'ananyāś cintayanto māṁ ye janāḥ paryupāsate |\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham ||',
          translation:
            'To those who constantly contemplate Me with undivided devotion, I personally provide what they lack and preserve what they possess.',
        },
        coreLesson:
          'Deep trust in what is good and right takes away constant worry and fear.',
        modernConnection:
          'When you stop worrying endlessly about things you cannot control and put your heart into honest effort, your mind feels much calmer and clearer.',
        onlineReadUrl: 'https://www.updesh.app/chapter/9/',
      },
      {
        id: 'gita-ch-10',
        number: 10,
        sanskritTitle: 'विभूति योग',
        transliteration: 'Vibhuti Yoga',
        englishTitle: 'The Yoga of Divine Splendors',
        summary:
          'Krishna explains that every wonderful quality in nature and life—courage, beauty, wisdom, and kindness—reflects a spark of the Divine.',
        tags: ['Excellence', 'Divine Spark', 'Wonder'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यद्यद्विभूतिमत्सत्त्वं श्रीमदूर्जितमेव वा।\nतत्तदेवावगच्छ त्वं मम तेजोऽंशसम्भवम्॥',
          transliteration:
            'yad yad vibhūtimat sattvaṁ śrīmad ūrjitam eva vā |\ntat tad evāvagaccha tvaṁ mama tejo-\'ṁśa-sambhavam ||',
          translation:
            'Whatever is glorious, majestic, beautiful, or mighty in this world, understand it to be born of a mere spark of My supreme splendor.',
        },
        coreLesson:
          'Notice and appreciate the beauty, kindness, and excellence all around you every day.',
        modernConnection:
          'Taking a few minutes each day to appreciate nature, good books, and helpful people lowers stress and refreshes your mind.',
        onlineReadUrl: 'https://www.updesh.app/chapter/10/',
      },
      {
        id: 'gita-ch-11',
        number: 11,
        sanskritTitle: 'विश्वरूप दर्शन योग',
        transliteration: 'Vishwarupa Darshana Yoga',
        englishTitle: 'The Yoga of the Cosmic Vision',
        summary:
          'Arjuna is given special sight and sees the vast, awe-inspiring cosmic form of Krishna holding all worlds, life, and time.',
        tags: ['Cosmic Vision', 'Time', 'Wonder', 'Humility'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'कालोऽस्मि लोकक्षयकृत्प्रवृद्धो लोकान्समाहर्तुमिह प्रवृत्ततः।\nऋतेऽपि त्वां न भविष्यन्ति सर्वे येऽवस्थिताः प्रत्यनीकेषु योधाः॥',
          transliteration:
            'kālo \'smi loka-kṣaya-kṛt pravṛddho lokān samāhartum iha pravṛttaḥ |\nṛte \'pi tvāṁ na bhaviṣyanti sarve ye \'vasthitāḥ pratyanīkeṣu yodhāḥ ||',
          translation:
            'I am mighty Time, the shatterer of worlds, engaged in subduing the realms. Even without your fight, all the warriors assembled in enemy ranks will cease to be.',
        },
        coreLesson:
          'You are part of a much bigger world and timeline. Do your duty humbly without letting pride fool you into thinking you control everything.',
        modernConnection:
          'Looking up at the night sky or learning about the size of the universe reminds us to stay humble, care for nature, and do our own small part responsibly.',
        onlineReadUrl: 'https://www.updesh.app/chapter/11/',
      },
      {
        id: 'gita-ch-12',
        number: 12,
        sanskritTitle: 'भक्ति योग',
        transliteration: 'Bhakti Yoga',
        englishTitle: 'The Yoga of Devotion',
        summary:
          'Describes the gentle qualities of a true devotee: kind, patient, free from jealousy, and steady in both happiness and hard times.',
        tags: ['Devotion', 'Compassion', 'Emotional Balance'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः॥',
          transliteration:
            'yasmān nodvijate loko lokān nodvijate ca yaḥ |\nharṣāmarṣa-bhayodvegair mukto yaḥ sa ca me priyaḥ ||',
          translation:
            'One by whom the world is not agitated and who is not agitated by the world, free from euphoric extremes, anger, fear, and anxiety — such a person is dear to Me.',
        },
        coreLesson:
          'True inner strength means you stay calm—you do not trouble others, and harsh words do not easily upset your peace.',
        modernConnection:
          'A calm student does not brag when winning or get angry at every criticism, and treats classmates with patience and kindness.',
        onlineReadUrl: 'https://www.updesh.app/chapter/12/',
      },
      {
        id: 'gita-ch-13',
        number: 13,
        sanskritTitle: 'क्षेत्र क्षेत्रज्ञ विभाग योग',
        transliteration: 'Kshetra Kshetragnya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Field & the Knower',
        summary:
          'Explains the difference between the body (the "field" that changes) and the quiet aware self inside (the "knower" who watches your thoughts).',
        tags: ['Awareness', 'Self-Knowledge', 'Calm Mind'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते।\nएतद्यो वेत्ति तं प्राहुः क्षेत्रज्ञ इति तद्विदः॥',
          transliteration:
            'idaṁ śarīraṁ kaunteya kṣetram ity abhidhīyate |\netad yo vetti taṁ prāhuḥ kṣetrajña iti tad-vidaḥ ||',
          translation:
            'This physical body, O son of Kunti, is called the Field; and the one who knows it is called the Knower of the Field by the wise.',
        },
        coreLesson:
          'You are not your passing anger or sadness; you are the calm awareness watching those thoughts come and go.',
        modernConnection:
          'Saying to yourself, "I notice I am feeling upset right now" instead of getting swept away by anger gives you space to breathe and choose a wiser response.',
        onlineReadUrl: 'https://www.updesh.app/chapter/13/',
      },
      {
        id: 'gita-ch-14',
        number: 14,
        sanskritTitle: 'गुणत्रय विभाग योग',
        transliteration: 'Gunatraya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Three Gunas',
        summary:
          'Explains the three natural moods that shape our habits: Sattva (clear and peaceful), Rajas (restless and busy), and Tamas (lazy or confused).',
        tags: ['Gunas', 'Sattva', 'Rajas', 'Tamas', 'Habits'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'गुणानेतानतीत्य त्रीन्देही देहसमुद्भवान्।\nजन्ममृत्युजरादुःखैर्विमुक्तोऽमृतमश्नुते॥',
          transliteration:
            'guṇān etān atītya trīn dehī deha-samudbhavān |\njanma-mṛtyu-jarā-duḥkhair vimukto \'mṛtam aśnute ||',
          translation:
            'Transcending these three qualities that arise from material nature, the embodied soul is freed from birth, death, decay, and sorrow, tasting immortality.',
        },
        coreLesson:
          'Notice whether your mind feels sluggish (Tamas), restless (Rajas), or clear and calm (Sattva), and choose healthy habits that bring Sattva.',
        modernConnection:
          'Watching endless videos late at night leaves your mind tired and foggy (Tamas/Rajas), while good sleep, fresh food, and quiet study make your mind sharp and peaceful (Sattva).',
        onlineReadUrl: 'https://www.updesh.app/chapter/14/',
      },
      {
        id: 'gita-ch-15',
        number: 15,
        sanskritTitle: 'पुरुषोत्तम योग',
        transliteration: 'Purushottama Yoga',
        englishTitle: 'The Yoga of the Supreme Divine Person',
        summary:
          'Uses the picture of a great cosmic tree to show how attachments spread, and teaches how letting go of greed brings peace.',
        tags: ['Cosmic Tree', 'Detachment', 'Supreme Being'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'सर्वस्य चाहं हृदि सन्निविष्टो मत्तः स्मृतिर्ज्ञानमपोहनं च।\nवेदैश्च सर्वैरहमेव वेद्यो वेदान्तकृद्वेदविदेव चाहम्॥',
          transliteration:
            'sarvasya cāhaṁ hṛdi sanniviṣṭo mattaḥ smṛtir jñānam apohanaṁ ca |\nvedaiś ca sarvair aham eva vedyo vedānta-kṛd veda-vid eva cāham ||',
          translation:
            'I am seated in everyone’s heart, and from Me come memory, knowledge, and their loss. By all the Vedas, I alone am to be known; I am the author of Vedanta and the knower of the Vedas.',
        },
        coreLesson:
          'Clear wisdom and good judgment grow stronger when you connect with the quiet truth inside your heart.',
        modernConnection:
          'When your mind is rushed and noisy, good answers feel hard to find; when you slow down and think calmly, the right choice becomes much clearer.',
        onlineReadUrl: 'https://www.updesh.app/chapter/15/',
      },
      {
        id: 'gita-ch-16',
        number: 16,
        sanskritTitle: 'दैवासुर सम्पद् विभाग योग',
        transliteration: 'Daivasura Sampad Vibhaga Yoga',
        englishTitle: 'The Yoga of Divine & Demonic Qualities',
        summary:
          'Compares good qualities like courage, honesty, kindness, and forgiveness with harmful habits like pride, anger, greed, and harshness.',
        tags: ['Ethics', 'Honesty', 'Kindness', 'Virtue'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः।\nकामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत्॥',
          transliteration:
            'tri-vidhaṁ narakasyedaṁ dvāraṁ nāśanam ātmanaḥ |\nkāmaḥ krodhas tathā lobhas tasmād etat trayaṁ tyajet ||',
          translation:
            'There are three gateways leading to the ruin of the self: Lust, Anger, and Greed. Therefore, one must renounce these three.',
        },
        coreLesson:
          'Uncontrolled desire, anger, and greed slowly damage your peace of mind and your friendships.',
        modernConnection:
          'Cheating in class, shouting in anger, or caring only about money creates trouble everywhere. Honesty and self-control protect your friendships and future.',
        onlineReadUrl: 'https://www.updesh.app/chapter/16/',
      },
      {
        id: 'gita-ch-17',
        number: 17,
        sanskritTitle: 'श्रद्धात्रय विभाग योग',
        transliteration: 'Shraddhatraya Vibhaga Yoga',
        englishTitle: 'The Yoga of the Threefold Faith',
        summary:
          'Explains how our faith, food choices, speech, and generosity reflect our inner nature, highlighting speech that is truthful, kind, and helpful.',
        tags: ['Speech', 'Diet', 'Faith', 'Charity'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥',
          transliteration:
            'anudvega-karaṁ vākyaṁ satyaṁ priya-hitaṁ ca yat |\nsvādhyāyābhyasanaṁ caiva vāṅ-mayaṁ tapa ucyate ||',
          translation:
            'Speech that causes no agitation, that is truthful, pleasant, and beneficial, combined with regular self-study, is declared the austerity of speech.',
        },
        coreLesson:
          'Never use honesty as an excuse to hurt someone. Speak what is true, gentle, and helpful.',
        modernConnection:
          'Before replying in an argument or typing a message when upset, pause and ask: Is it true? Is it kind? Is it helpful?',
        onlineReadUrl: 'https://www.updesh.app/chapter/17/',
      },
      {
        id: 'gita-ch-18',
        number: 18,
        sanskritTitle: 'मोक्ष संन्यास योग',
        transliteration: 'Moksha Sanyasa Yoga',
        englishTitle: 'The Yoga of Liberation by Renunciation',
        summary:
          'Brings together the whole teaching of the Gita: understand your strengths, do your work sincerely, and stay devoted to truth and goodness.',
        tags: ['Freedom', 'Duty', 'Trust', 'Mastery'],
        keyShloka: {
          speaker: 'श्रीभगवानुवाच —',
          sanskrit:
            'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
          transliteration:
            'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja |\nahaṁ tvā sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ ||',
          translation:
            'Abandoning all conventional dependencies, surrender unto Me alone. I shall deliver you from all distress and sins; do not grieve!',
        },
        coreLesson:
          'When you let go of selfish fear and trust in doing what is right, courage and peace naturally follow.',
        modernConnection:
          'Real freedom is not doing whatever sudden whim pops into your head; it is knowing your strengths, doing your part honestly, and letting go of what you cannot control.',
        onlineReadUrl: 'https://www.updesh.app/chapter/18/',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 2. VALMIKI RAMAYANA (7 Kandas)
  // -----------------------------------------------------------------------
  {
    id: 'ramayana',
    title: 'Valmiki Ramayana',
    sanskritTitle: 'श्रीमद्वाल्मीकिरामायणम्',
    heroImage: '/images/library/ramayana.webp',
    heroHighlights: ['7 Kandas', '24,000 Shlokas', 'Adi Kavya Epic'],
    heroQuote: 'Truthfulness alone triumphs; steadfast Dharma upholds the cosmos and guards all righteous beings.',
    heroQuoteSource: 'Valmiki Ramayana · Ayodhya Kanda',
    icon: '🏹',
    color: '#E06C75',
    author: 'Adi Kavi Maharishi Valmiki',
    period: '~1000 BCE – 500 BCE',
    scope: '7 Kandas · 24,000 Shlokas',
    tradition: 'Itihasa · Maryada Purushottama Canon',
    overview:
      'The classic Sanskrit epic celebrating Sri Rama — an inspiring example of honesty, respect for parents, loyalty in friendship, fair leadership, and the victory of good over evil.',
    fullOnlineUrl: 'https://www.valmikiramayan.net/',
    chapters: [
      {
        id: 'ram-kanda-1',
        number: 1,
        sanskritTitle: 'बालकाण्डम्',
        transliteration: 'Bala Kanda',
        englishTitle: 'The Book of Divine Youth & Promise',
        summary:
          'Tells the story of Rama’s birth in Ayodhya, learning under Sage Vishvamitra, protecting peaceful sages, and lifting Shiva’s bow in Mithila to marry Sita.',
        tags: ['Youth', 'Mentorship', 'Character', 'Preparation'],
        keyShloka: {
          sanskrit:
            'को न्वस्मिन् साम्प्रतं लोके गुणवान् कश्च वीर्यवान्।\nधर्मज्ञश्च कृतज्ञश्च सत्यवाक्यो दृढव्रतः॥',
          transliteration:
            'ko nv asmin sāmprataṁ loke guṇavān kaś ca vīryavān |\ndharmajñaś ca kṛtajñaś ca satya-vākyo dṛḍha-vrataḥ ||',
          translation:
            'Valmiki asks Narada: Who in this world today possesses noble virtue, unmatched prowess, deep knowledge of righteousness, gratitude, truthfulness, and steadfast resolve?',
        },
        coreLesson:
          'Great character is not born by luck; it grows through good teachers, gratitude, and steady self-discipline.',
        modernConnection:
          'Building good study habits, respecting teachers and mentors, and staying focused despite distractions prepare students for lifelong success.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/bala-kanda',
      },
      {
        id: 'ram-kanda-2',
        number: 2,
        sanskritTitle: 'अयोध्याकाण्डम्',
        transliteration: 'Ayodhya Kanda',
        englishTitle: 'The Book of Ayodhya & Sacrificial Duty',
        summary:
          'Right before Rama is crowned king, Queen Kaikeyi sends him to live in the forest for fourteen years. Rama accepts calmly to honor his father’s promise.',
        tags: ['Duty', 'Sacrifice', 'Parental Respect', 'Honor'],
        keyShloka: {
          sanskrit:
            'न ह्यतो धर्मचरणं किञ्चिदस्ति महत्तरम्।\nयथा पितरि शुश्रूषा तस्य वा वचनक्रिया॥',
          transliteration:
            'na hy ato dharma-caraṇaṁ kiñcid asti mahattaram |\nyathā pitari śuśrūṣā tasya vā vacana-kriyā ||',
          translation:
            'There is indeed no higher practice of righteousness than honoring one’s parents and upholding their honorable pledge with dignity.',
        },
        coreLesson:
          'True character shows up when sudden trouble arrives just when everything seemed ready to go your way.',
        modernConnection:
          'When plans fall apart unexpectedly—like losing a match or missing an expected prize—staying calm and respectful instead of turning bitter shows real strength.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/ayodhya-kanda',
      },
      {
        id: 'ram-kanda-3',
        number: 3,
        sanskritTitle: 'अरण्यकाण्डम्',
        transliteration: 'Aranya Kanda',
        englishTitle: 'The Book of the Forest & Ordeal',
        summary:
          'Follows Rama, Sita, and Lakshmana living simply in the forest, meeting wise sages, being tricked by the golden deer, and Sita’s abduction by Ravana.',
        tags: ['Forest', 'Alertness', 'Trickery', 'Courage'],
        keyShloka: {
          sanskrit:
            'रामो विग्रहवान् धर्मः साधुः सत्यपराक्रमः।\nराजा सर्वस्य लोकस्य देवानां मघवानिव॥',
          transliteration:
            'rāmo vigrahavān dharmaḥ sādhuḥ satya-parākramaḥ |\nrājā sarvasya lokasya devānāṁ maghavān iva ||',
          translation:
            'Rama is the living embodiment of righteousness, noble, valiant in truth, and protector of all worlds like Indra is to the gods.',
        },
        coreLesson:
          'Do not get fooled by shiny promises or traps that look exciting on the outside; stay alert to what is truly safe and right.',
        modernConnection:
          'Fake online offers, misleading videos, and unhealthy peer pressure act like modern "golden deers" that distract students when they stop being careful.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/aranya-kanda',
      },
      {
        id: 'ram-kanda-4',
        number: 4,
        sanskritTitle: 'किष्किन्धाकाण्डम्',
        transliteration: 'Kishkindha Kanda',
        englishTitle: 'The Book of Kishkindha & Sacred Alliance',
        summary:
          'Rama meets Hanuman and becomes loyal friends with Sugriva. Working together, they unite the Vanara army to search in every direction for Sita.',
        tags: ['Friendship', 'Hanuman', 'Alliance', 'Determination'],
        keyShloka: {
          sanskrit:
            'उत्साहो बलवान् आर्य नास्त्युत्साहात् परं बलम्।\nसोत्साहस्य हि लोकेषु न किञ्चिदपि दुर्लभम्॥',
          transliteration:
            'utsāho balavān ārya nāsty utsāhāt paraṁ balam |\nsotsāhasya hi lokeṣu na kiñcid api durlabham ||',
          translation:
            'Enthusiasm and resolve are the greatest strength, O noble one! There is no power superior to unyielding enthusiasm. For one with enthusiasm, nothing in this world is unattainable.',
        },
        coreLesson:
          'Giving up solves nothing. Courage, enthusiasm, and loyal friends working together can solve problems that look impossible.',
        modernConnection:
          'When classmates or teammates stop blaming each other and work enthusiastically toward one goal, even the hardest school project becomes achievable.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/kishkindha-kanda',
      },
      {
        id: 'ram-kanda-5',
        number: 5,
        sanskritTitle: 'सुन्दरकाण्डम्',
        transliteration: 'Sundara Kanda',
        englishTitle: 'The Book of Beauty, Courage & Hanuman’s Leap',
        summary:
          'Hanuman leaps across the ocean to Lanka, finds Sita in the garden, delivers Rama’s ring as proof, faces Ravana boldly, and brings back hope.',
        tags: ['Courage', 'Hanuman', 'Devotion', 'Hope'],
        keyShloka: {
          sanskrit:
            'नमोऽस्तु रामाय सलक्ष्मणाय देव्यै च तस्यै जनकात्मजायै।\nनमोऽस्तु रुद्रेन्द्रयमानिलेभ्यो नमोऽस्तु चन्द्रार्कमरुद्गणेभ्यः॥',
          transliteration:
            'namo \'stu rāmāya sa-lakṣmaṇāya devyai ca tasyai janakātmajāyai |\nnamo \'stu rudrendra-yamānilebhyo namo \'stu candrārka-marud-gaṇebhyaḥ ||',
          translation:
            'Salutations to Rama along with Lakshmana, and to the divine Sita, daughter of Janaka! Salutations to Rudra, Indra, Yama, Vayu, and the celestial forces of Sun, Moon, and Maruts!',
        },
        coreLesson:
          'You already have hidden strength inside you. When you act to help others with a brave heart, fear disappears.',
        modernConnection:
          'Self-doubt fades when you stop worrying only about looking foolish and focus instead on helping your team, family, or community.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/sundara-kanda',
      },
      {
        id: 'ram-kanda-6',
        number: 6,
        sanskritTitle: 'युद्धकाण्डम्',
        transliteration: 'Yuddha Kanda',
        englishTitle: 'The Book of War, Justice & Victory',
        summary:
          'Tells how the bridge across the sea (Ram Setu) is built, how Dharma defeats Ravana in the great battle, and how Rama and Sita return safely home to Ayodhya.',
        tags: ['Justice', 'Motherland', 'Leadership', 'Dharma'],
        keyShloka: {
          sanskrit:
            'अपि स्वर्णमयी लङ्का न मे लक्ष्मण रोचते।\nजननी जन्मभूमिश्च स्वर्गादपि गरीयसी॥',
          transliteration:
            'api svarṇamayī laṅkā na me lakṣmaṇa rocate |\njananī janmabhūmiś ca svargād api garīyasī ||',
          translation:
            'Even though Lanka is made of solid gold, Lakshmana, it does not appeal to my heart. Mother and Motherland are far more exalted than heaven itself!',
        },
        coreLesson:
          'Wealth and golden palaces can never replace honesty, love for family, and respect for your own roots.',
        modernConnection:
          'No shiny gadget or big salary can make up for forgetting your family, good values, and the community that raised and supported you.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/yuddha-kanda',
      },
      {
        id: 'ram-kanda-7',
        number: 7,
        sanskritTitle: 'उत्तरकाण्डम्',
        transliteration: 'Uttara Kanda',
        englishTitle: 'The Book of the Sovereign Ideal (Ramrajya)',
        summary:
          'Describes Ramrajya—a fair, peaceful society where everyone is cared for—and tells the story of young Lava and Kusha singing the Ramayana.',
        tags: ['Ramrajya', 'Fairness', 'Kindness', 'Public Care'],
        keyShloka: {
          sanskrit:
            'न पर्यदेवयन् वृद्धा बालप्रेतेषु कर्मसु।\nसर्वं मुदितमेवासीत् सर्वो धर्मपरोऽभवत्॥',
          transliteration:
            'na paryadevayan vṛddhā bāla-preteṣu karmasu |\nsarvaṁ muditam evāsīt sarvo dharma-paro \'bhavat ||',
          translation:
            'In Ramrajya, no elder ever wept over the loss of a youth. All hearts were joyful, and every citizen was naturally devoted to righteousness.',
        },
        coreLesson:
          'A truly great society is measured by how safely and fairly it protects ordinary, vulnerable people.',
        modernConnection:
          'Good leaders—whether school captains, teachers, or community heads—always care about fairness and helping everyone feel safe and respected.',
        onlineReadUrl: 'https://ramayana.com/valmiki-ramayana/uttara-kanda',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 3. MAHABHARATA (18 Parvas)
  // -----------------------------------------------------------------------
  {
    id: 'mahabharata',
    title: 'Mahabharata',
    sanskritTitle: 'श्रीमन्महाभारतम्',
    heroImage: '/images/library/mahabharata.webp',
    heroHighlights: ['18 Parvas', '100,000 Shlokas', 'Fifth Veda Epic'],
    heroQuote: 'Where there is Dharma and truthful conduct, there alone dwells lasting victory and peace.',
    heroQuoteSource: 'Mahabharata · Bhishma & Svargarohana Parva',
    icon: '🛞',
    color: '#D4A853',
    author: 'Maharishi Krishna Dvaipayana Vedavyasa',
    period: '~900 BCE – 400 CE',
    scope: '18 Parvas · 100,000 Shlokas',
    tradition: 'Itihasa · Jaya & Panchama Veda',
    overview:
      'The world’s longest epic poem, chronicling the Kurukshetra war and the moral dilemmas of Dharma, duty, statecraft, friendship, and spiritual liberation across eighteen great books (Parvas).',
    fullOnlineUrl: 'https://www.itihasa.io/mahabharata',
    chapters: [
      {
        id: 'maha-parva-1',
        number: 1,
        sanskritTitle: 'आदिपर्व',
        transliteration: 'Adi Parva',
        englishTitle: 'The Book of Origins & Youthful Rivalry',
        summary:
          'Introduces the Kuru lineage, the childhood of the Pandavas and Kauravas, their training under Drona, Draupadi’s swayamvara, and the founding of Indraprastha.',
        tags: ['Origins', 'Lineage', 'Upbringing', 'Rivalry'],
        keyShloka: {
          sanskrit:
            'नारायणं नमस्कृत्य नरं चैव नरोत्तमम्।\nदेवीं सरस्वतीं व्यासं ततो जयमुदीरयेत्॥',
          transliteration:
            'nārāyaṇaṁ namaskṛtya naraṁ caiva narottamam |\ndevīṁ sarasvatīṁ vyāsaṁ tato jayam udīrayet ||',
          translation:
            'Bowing before Narayana, Nara the foremost of beings, Goddess Sarasvati, and Sage Vyasa, let the sacred epic of victory (Jaya) be recited.',
        },
        coreLesson:
          'Deep resentments planted in youth grow into crises unless guided early by humility, fairness, and wise mentorship.',
        modernConnection:
          'Healthy competition in classrooms and sports builds excellence, whereas jealousy and unfair privilege divide whole teams.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/1/1',
      },
      {
        id: 'maha-parva-2',
        number: 2,
        sanskritTitle: 'सभापर्व',
        transliteration: 'Sabha Parva',
        englishTitle: 'The Book of the Assembly Hall & Dice Game',
        summary:
          'Describes Yudhishthira’s Rajasuya sacrifice in Indraprastha, Duryodhana’s envy, the rigged game of dice, Draupadi’s courageous questioning in court, and the exile decree.',
        tags: ['Ethics', 'Accountability', 'Justice', 'Pride'],
        keyShloka: {
          sanskrit:
            'न सा सभा यत्र न सन्ति वृद्धा\nवृद्धा न ते ये न वदन्ति धर्मम्।',
          transliteration:
            'na sā sabhā yatra na santi vṛddhā\nvṛddhā na te ye na vadanti dharmam |',
          translation:
            'That is no true assembly where wise elders are absent; and they are no true elders who fail to speak up for what is right.',
        },
        coreLesson:
          'Silence in the face of injustice weakens every institution; true courage means questioning unfairness respectfully and firmly.',
        modernConnection:
          'Standing up when someone is treated unfairly in a group or online space takes more strength than silently going along with the crowd.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/2/1',
      },
      {
        id: 'maha-parva-3',
        number: 3,
        sanskritTitle: 'वनपर्व',
        transliteration: 'Vana Parva',
        englishTitle: 'The Book of the Forest Exile & Reflection',
        summary:
          'Follows the Pandavas through twelve years in the forest, rich with wisdom tales of Nala-Damayanti, Savitri, and the famous Yaksha Prashna dialogue on Dharma.',
        tags: ['Patience', 'Wisdom', 'Resilience', 'Inquiry'],
        keyShloka: {
          sanskrit:
            'धर्म एव हतो हन्ति धर्मो रक्षति रक्षितः।\nतस्माद्धर्मो न हन्तव्यो मा नो धर्मो हतोऽवधीत्॥',
          transliteration:
            'dharma eva hato hanti dharmo rakṣati rakṣitaḥ |\ntasmād dharmo na hantavyo mā no dharmo hato’vadhīt ||',
          translation:
            'Righteousness destroyed destroys the destroyer; righteousness protected protects the protector. Therefore Dharma must never be abandoned.',
        },
        coreLesson:
          'Hardship tests character more reliably than comfort; periods of setback can become seasons of deep learning and inner strength.',
        modernConnection:
          'Using a difficult year or missed opportunity to read, reflect, and sharpen skills prepares you better than bitterness ever can.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/3/1',
      },
      {
        id: 'maha-parva-4',
        number: 4,
        sanskritTitle: 'विराटपर्व',
        transliteration: 'Virata Parva',
        englishTitle: 'The Book of Disguise & Humility',
        summary:
          'Recounts the Pandavas’ thirteenth year living incognito in King Virata’s court, serving in humble roles before revealing their identities to defend the kingdom.',
        tags: ['Humility', 'Adaptability', 'Discipline', 'Service'],
        keyShloka: {
          sanskrit:
            'सुखस्य दुःखस्य न कोऽपि दाता\nपरो ददातीति कुबुद्धिरेषा।',
          transliteration:
            'sukhasya duḥkhasya na ko’pi dātā\nparo dadātīti kubuddhir eṣā |',
          translation:
            'No external person simply hands out joy or sorrow; blaming others for every turn of fortune is narrow thinking.',
        },
        coreLesson:
          'True dignity does not depend on titles or rank; great people perform modest duties faithfully when circumstances require it.',
        modernConnection:
          'Helping with everyday unglamorous tasks in a project or family teaches grounded confidence and teamwork.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/4/1',
      },
      {
        id: 'maha-parva-5',
        number: 5,
        sanskritTitle: 'उद्योगपर्व',
        transliteration: 'Udyoga Parva',
        englishTitle: 'The Book of Effort & Peace Negotiations',
        summary:
          'Details tireless diplomatic efforts for peace, including Vidura Niti and Sri Krishna’s final peace mission to Hastinapura before war becomes unavoidable.',
        tags: ['Diplomacy', 'Peace', 'Communication', 'Statecraft'],
        keyShloka: {
          sanskrit:
            'अक्रोधेन जयेत् क्रोधमसाधुं साधुना जयेत्।\nजयेत् कदर्यं दानेन जयेत् सत्येन चानृतम्॥',
          transliteration:
            'akrodhena jayet krodham asādhuṁ sādhunā jayet |\njayet kadaryaṁ dānena jayet satyena cānṛtam ||',
          translation:
            'Conquer anger with calmness, unkindness with goodness, greed with generosity, and falsehood with steadfast truth.',
        },
        coreLesson:
          'Exhaust every honest path toward dialogue and reconciliation before choosing conflict.',
        modernConnection:
          'Listening calmly during heated disagreements at school or work often resolves issues before they escalate.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/5/1',
      },
      {
        id: 'maha-parva-6',
        number: 6,
        sanskritTitle: 'भीष्मपर्व',
        transliteration: 'Bhishma Parva',
        englishTitle: 'The Book of Bhishma & the Bhagavad Gita',
        summary:
          'Covers the opening ten days of the Kurukshetra battle, Arjuna’s crisis of conscience, the revelation of the Bhagavad Gita, and Bhishma’s fall onto a bed of arrows.',
        tags: ['Duty', 'Courage', 'Bhagavad Gita', 'Detachment'],
        keyShloka: {
          sanskrit:
            'यतो धर्मः कृष्णततो यतः कृष्णस्ततो जयः।\nयत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः॥',
          transliteration:
            'yato dharmaḥ kṛṣṇatato yataḥ kṛṣṇas tato jayaḥ |\nyatra yogeśvaraḥ kṛṣṇo yatra pārtho dhanurdharaḥ ||',
          translation:
            'Wherever Dharma and the Lord of Yoga Krishna unite with sincere effort and skill, there dwell lasting prosperity, victory, and righteousness.',
        },
        coreLesson:
          'Clarity of purpose conquers hesitation: act rightly without being paralyzed by fear or selfish attachment.',
        modernConnection:
          'Before exams or major decisions, calming anxiety and focusing on honest effort brings out steady performance.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/6/1',
      },
      {
        id: 'maha-parva-7',
        number: 7,
        sanskritTitle: 'द्रोणपर्व',
        transliteration: 'Drona Parva',
        englishTitle: 'The Book of Drona & the Cost of War',
        summary:
          'Chronicles Drona’s command of the Kaurava army, young Abhimanyu’s heroic stand inside the Chakravyuha, and painful breaches of martial ethics on both sides.',
        tags: ['Valor', 'Ethics', 'Sacrifice', 'Consequence'],
        keyShloka: {
          sanskrit:
            'न हि सत्यात् परो धर्मो नानृतात् पातकं परम्।\nतस्मात् सत्यं सदा रक्ष्यं धर्मार्थं धर्मवित्तमैः॥',
          transliteration:
            'na hi satyāt paro dharmo nānṛtāt pātakaṁ param |\ntasmāt satyaṁ sadā rakṣyaṁ dharmārthaṁ dharmavittamaiḥ ||',
          translation:
            'No duty stands higher than truthfulness, and no downfall is deeper than deceit; therefore wise guardians of Dharma always protect truth.',
        },
        coreLesson:
          'Even in urgent crises, bending integrity leaves scars that victory alone cannot heal.',
        modernConnection:
          'Taking unethical shortcuts to win a competition undermines trust far more than losing honestly.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/7/1',
      },
      {
        id: 'maha-parva-8',
        number: 8,
        sanskritTitle: 'कर्णपर्व',
        transliteration: 'Karna Parva',
        englishTitle: 'The Book of Karna & Conflicted Loyalties',
        summary:
          'Follows Karna’s command, his intense duel with Arjuna, and the tragedy of noble generosity tangled with loyalty to an unjust cause.',
        tags: ['Loyalty', 'Generosity', 'Conflict', 'Tragedy'],
        keyShloka: {
          sanskrit:
            'धारणाद् धर्ममित्याहुर्धर्मो धारयते प्रजाः।\nयत् स्याद् धारणसंयुक्तं स धर्म इति निश्चयः॥',
          transliteration:
            'dhāraṇād dharmam ity āhur dharmo dhārayate prajāḥ |\nyat syād dhāraṇa-saṁyuktaṁ sa dharma iti niścayaḥ ||',
          translation:
            'Dharma is so named because it upholds and sustains all beings; whatever truly supports social harmony and truth is Dharma.',
        },
        coreLesson:
          'True friendship means guiding friends away from wrong choices, not supporting them blindly when they harm others.',
        modernConnection:
          'Being a loyal friend includes having the honesty to tell a friend when a plan is unfair or harmful.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/8/1',
      },
      {
        id: 'maha-parva-9',
        number: 9,
        sanskritTitle: 'शल्यपर्व',
        transliteration: 'Shalya Parva',
        englishTitle: 'The Book of Shalya & the Final Battle',
        summary:
          'Recounts the final eighteenth day of battle under Shalya, Duryodhana’s last duel with Bhima, and Balarama’s pilgrimage reflecting on fate and restraint.',
        tags: ['Closure', 'Pride', 'Balance', 'Destiny'],
        keyShloka: {
          sanskrit:
            'उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः।\nन हि सुप्तस्य सिंहस्य प्रविशन्ति मुखे मृगाः॥',
          transliteration:
            'udyamena hi sidhyanti kāryāṇi na manorathaiḥ |\nna hi suptasya siṁhasya praviśanti mukhe mṛgāḥ ||',
          translation:
            'Goals are achieved through disciplined effort, not mere daydreams—just as deer never walk into the mouth of a sleeping lion.',
        },
        coreLesson:
          'Stubborn pride blinds judgment long after compromise could have saved everything.',
        modernConnection:
          'Letting go of ego after making a mistake opens the door to peace and better decisions tomorrow.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/9/1',
      },
      {
        id: 'maha-parva-10',
        number: 10,
        sanskritTitle: 'सौप्तिकपर्व',
        transliteration: 'Sauptika Parva',
        englishTitle: 'The Book of the Night Raid & Vengeance',
        summary:
          'Tells of Ashvatthama’s devastating midnight attack on the sleeping Pandava camp, illustrating how unchecked rage breeds catastrophic loss.',
        tags: ['Restraint', 'Anger', 'Warning', 'Compassion'],
        keyShloka: {
          sanskrit:
            'क्रोधो हि शत्रुः प्रथमो नराणां\nदेहस्थितो देहविनाशनाय।',
          transliteration:
            'krodho hi śatruḥ prathamo narāṇāṁ\ndehasthito deha-vināśanāya |',
          translation:
            'Anger is a person’s foremost enemy, dwelling right within one’s own heart and eroding both wisdom and well-being.',
        },
        coreLesson:
          'Vengeance never restores what was lost; it only multiplies sorrow and moral ruin.',
        modernConnection:
          'Pausing before sending an angry message protects relationships and self-respect.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/10/1',
      },
      {
        id: 'maha-parva-11',
        number: 11,
        sanskritTitle: 'स्त्रीपर्व',
        transliteration: 'Stri Parva',
        englishTitle: 'The Book of the Women & Shared Grief',
        summary:
          'Portrays Gandhari, Kunti, and the bereaved families mourning at Kurukshetra, honoring human sorrow and questioning the futility of hatred.',
        tags: ['Empathy', 'Grief', 'Humanity', 'Peace'],
        keyShloka: {
          sanskrit:
            'अहिंसा परमो धर्मस्तथाहिंसा परं तपः।\nअहिंसा परमो यज्ञस्तथाहिंसा परं बलम्॥',
          transliteration:
            'ahiṁsā paramo dharmas tathāhiṁsā paraṁ tapaḥ |\nahiṁsā paramo yajñas tathāhiṁsā paraṁ balam ||',
          translation:
            'Non-harming compassion is the highest duty, highest discipline, highest offering, and truest strength.',
        },
        coreLesson:
          'Even after victory, empathy reminds us that every conflict carries deep human cost.',
        modernConnection:
          'Looking at disagreements through another person’s eyes builds kindness and prevents needless hurt.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/11/1',
      },
      {
        id: 'maha-parva-12',
        number: 12,
        sanskritTitle: 'शान्तिपर्व',
        transliteration: 'Shanti Parva',
        englishTitle: 'The Book of Peace & Wise Governance',
        summary:
          'Presents Bhishma’s monumental teachings to Yudhishthira on Rajadharma (ethical governance), crisis management (Apaddharma), philosophy, and inner peace (Mokshadharma).',
        tags: ['Governance', 'Philosophy', 'Peace', 'Leadership'],
        keyShloka: {
          sanskrit:
            'यथा धेनुसहस्रेषु वत्सो विन्दति मातरम्।\nतथा पूर्वकृतं कर्म कर्तारमनुगच्छति॥',
          transliteration:
            'yathā dhenu-sahasreṣu vatso vindati mātaram |\ntathā pūrva-kṛtaṁ karma kartāram anugacchati ||',
          translation:
            'Just as a calf unerringly finds its own mother among a thousand cows, every chosen action returns in time to shape the life of its doer.',
        },
        coreLesson:
          'Good leadership is selfless service anchored in fairness, calm counsel, and moral accountability.',
        modernConnection:
          'Student leaders, organizers, and citizens thrive when power is treated as responsibility toward everyone.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/12/1',
      },
      {
        id: 'maha-parva-13',
        number: 13,
        sanskritTitle: 'अनुशासनपर्व',
        transliteration: 'Anushasana Parva',
        englishTitle: 'The Book of Moral Instruction & Conduct',
        summary:
          'Continues Bhishma’s final counsel covering everyday ethics, generosity, respect for elders, charity, non-injury, and the Vishnu Sahasranama before his peaceful departure.',
        tags: ['Conduct', 'Charity', 'Compassion', 'Discipline'],
        keyShloka: {
          sanskrit:
            'श्रूयतां धर्मसर्वस्वं श्रुत्वा चाप्यवधार्यताम्।\nआत्मनः प्रतिकूलानि परेषां न समाचरेत्॥',
          transliteration:
            'śrūyatāṁ dharma-sarvasvaṁ śrutvā cāpy avadhāryatām |\nātmanaḥ pratikūlāni pareṣāṁ na samācaret ||',
          translation:
            'Hear the essence of all Dharma, and having heard it, hold it fast: never do to others what you would not wish done to yourself.',
        },
        coreLesson:
          'The core of ethical living is simple: treat every living being with the fairness and kindness you hope to receive.',
        modernConnection:
          'The Golden Rule guides daily choices—from classroom kindness to respectful online conversation.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/13/1',
      },
      {
        id: 'maha-parva-14',
        number: 14,
        sanskritTitle: 'आश्वमेधिकपर्व',
        transliteration: 'Ashvamedhika Parva',
        englishTitle: 'The Book of Renewal & the Anugita',
        summary:
          'Describes the healing of the realm after war, Krishna’s Anugita reminder of self-knowledge to Arjuna, and Yudhishthira’s Ashvamedha ceremony honoring unity.',
        tags: ['Renewal', 'Self-Knowledge', 'Healing', 'Generosity'],
        keyShloka: {
          sanskrit:
            'न त्वहं कामये राज्यं न स्वर्गं नापुनर्भवम्।\nकामये दुःखतप्तानां प्राणिनामार्तिनाशनम्॥',
          transliteration:
            'na tv ahaṁ kāmaye rājyaṁ na svargaṁ nāpunarbhavam |\nkāmaye duḥkha-taptānāṁ prāṇinām ārti-nāśanam ||',
          translation:
            'I desire neither kingdom nor heaven nor even freedom from rebirth alone; I seek only the relief of suffering for all living beings.',
        },
        coreLesson:
          'True wealth lies in rebuilding harmony and sharing generously rather than clinging to glory.',
        modernConnection:
          'Volunteering and rebuilding community after difficult times turn personal success into shared joy.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/14/1',
      },
      {
        id: 'maha-parva-15',
        number: 15,
        sanskritTitle: 'आश्रमवासिकपर्व',
        transliteration: 'Ashramavasika Parva',
        englishTitle: 'The Book of Renunciation & Reconciliation',
        summary:
          'Follows Dhritarashtra, Gandhari, and Kunti as they retire peacefully to the forest hermitage, releasing old bitterness and embracing quiet contemplation.',
        tags: ['Forgiveness', 'Simplicity', 'Detachment', 'Gratitude'],
        keyShloka: {
          sanskrit:
            'क्षमा धर्मः क्षमा यज्ञः क्षमा वेदाः क्षमा श्रुतम्।\nय एवं वेद तस्येदं सर्वं क्षम्यते स सदा सुखी॥',
          transliteration:
            'kṣamā dharmaḥ kṣamā yajñaḥ kṣamā vedāḥ kṣamā śrutam |\nya evaṁ veda tasyedaṁ sarvaṁ kṣamyate sa sadā sukhī ||',
          translation:
            'Forgiveness is righteousness, sacrifice, sacred learning, and peace; one who understands patience walks happily through life.',
        },
        coreLesson:
          'Releasing old grudges and living simply frees the mind at every stage of life.',
        modernConnection:
          'Respecting elders and forgiving past misunderstandings brings lasting peace to families.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/15/1',
      },
      {
        id: 'maha-parva-16',
        number: 16,
        sanskritTitle: 'मौसलपर्व',
        transliteration: 'Mausala Parva',
        englishTitle: 'The Book of Impermanence & Self-Destruction',
        summary:
          'Narrates the passing of Krishna, the fall of the Vrishni clan through arrogance and infighting, and Arjuna’s realization that outer strength passes away.',
        tags: ['Impermanence', 'Humility', 'Self-Control', 'Reflection'],
        keyShloka: {
          sanskrit:
            'कालो हि सर्वभूतानि संक्षिपत्यनुपूर्वशः।\nन तस्य कश्चिद् दयितो न द्वेष्योऽस्ति महात्मनः॥',
          transliteration:
            'kālo hi sarva-bhūtāni saṁkṣipaty anupūrvaśaḥ |\nna tasya kaścid dayito na dveṣyo’sti mahātmanaḥ ||',
          translation:
            'Time gently gathers and transforms all created things in turn; to time, none is favored or rejected above truth.',
        },
        coreLesson:
          'External power is temporary; arrogance and internal division destroy strong communities from within.',
        modernConnection:
          'Staying humble when things are going well protects teams and friendships from careless overconfidence.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/16/1',
      },
      {
        id: 'maha-parva-17',
        number: 17,
        sanskritTitle: 'महाप्रस्थानिकपर्व',
        transliteration: 'Mahaprasthanika Parva',
        englishTitle: 'The Book of the Great Himalayan Journey',
        summary:
          'Tells of the Pandavas handing over governance to Parikshit and walking north toward the Himalayas with Draupadi and a loyal dog, reflecting on attachment and integrity.',
        tags: ['Steadfastness', 'Compassion', 'Duty', 'Letting Go'],
        keyShloka: {
          sanskrit:
            'अतिमानः अतिवादश्च तथात्यागो नराधिप।\nक्रोधश्चात्मविधित्सा च मित्रद्रोहश्च तानि षट्॥',
          transliteration:
            'atimānaḥ ativādaś ca tathātyāgo narādhipa |\nkrodhaś cātmavidhitsā ca mitradrohaś ca tāni ṣaṭ ||',
          translation:
            'Excessive pride, harsh speech, lack of generosity, anger, selfishness, and betraying friends—these six faults erode one’s spiritual path.',
        },
        coreLesson:
          'True nobility shows in faithfulness to even the humblest companion and in letting go gracefully when one’s work is done.',
        modernConnection:
          'Treating every person and animal with compassion—no matter how small—reveals genuine character.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/17/1',
      },
      {
        id: 'maha-parva-18',
        number: 18,
        sanskritTitle: 'स्वर्गारोहणपर्व',
        transliteration: 'Svargarohana Parva',
        englishTitle: 'The Book of Ascent & Vyasa’s Final Call',
        summary:
          'Concludes the epic with Yudhishthira’s final test of compassion, cosmic reconciliation, and Maharishi Vyasa’s timeless plea to choose Dharma for true happiness.',
        tags: ['Transcendence', 'Wisdom', 'Peace', 'Fulfillment'],
        keyShloka: {
          sanskrit:
            'ऊर्ध्वबाहुर्विरौम्येष न च कश्चिच्छृणोति मे।\nधर्मादर्थश्च कामश्च स किमर्थं न सेव्यते॥',
          transliteration:
            'ūrdhva-bāhur viraumy eṣa na ca kaścic chṛṇoti me |\ndharmād arthaś ca kāmaś ca sa kimarthaṁ na sevyate ||',
          translation:
            'With uplifted arms I cry out, yet few listen: from Dharma arise both prosperity and fulfillment—why then is Dharma not practiced?',
        },
        coreLesson:
          'Real fulfillment and worldly success grow together when anchored in honesty, kindness, and Dharma.',
        modernConnection:
          'Success built on integrity lets you sleep peacefully and leaves the world better than you found it.',
        onlineReadUrl: 'https://www.itihasa.io/mahabharata/18/1',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 3. PANCHATANTRA (5 Tantras)
  // -----------------------------------------------------------------------
  {
    id: 'panchatantra',
    title: 'Panchatantra',
    sanskritTitle: 'पञ्चतन्त्रम्',
    heroImage: '/images/library/panchatantra.webp',
    heroHighlights: ['5 Tantras', 'Neeti Sutras', 'Applied Wisdom'],
    heroQuote: 'True intelligence discerns alliance from deception, turning adversity into clarity and lasting wisdom.',
    heroQuoteSource: 'Panchatantra · Mitrabheda',
    icon: '🐘',
    color: '#61AFEF',
    author: 'Pandit Vishnu Sharma',
    period: '~300 BCE',
    scope: '5 Tantras · Animal Fables & Neeti Sutras',
    tradition: 'Neeti Shastra · Applied Pragmatism & Strategy',
    overview:
      'India’s beloved collection of clever animal stories teaching practical wisdom, smart decision-making, friendship, and how to handle tricky situations.',
    fullOnlineUrl: 'https://www.sacred-texts.com/hin/pancha/',
    chapters: [
      {
        id: 'pancha-1',
        number: 1,
        sanskritTitle: 'मित्रभेदः',
        transliteration: 'Mitra Bheda',
        englishTitle: 'The Estrangement of Friends',
        summary:
          'Shows how the close friendship between Pingalaka the lion and Sanjivaka the bull is ruined when a clever jackal spreads false rumors between them.',
        tags: ['Gossip', 'Trust', 'Carefulness', 'Friendship'],
        keyShloka: {
          sanskrit:
            'यस्य नास्ति स्वयं प्रज्ञा शास्त्रं तस्य करोति किम्।\nलोचनाभ्यां विहीनस्य दर्पणः किं करिष्यति॥',
          transliteration:
            'yasya nāsti svayaṁ prajñā śāstraṁ tasya karoti kim |\nlocanābhyāṁ vihīnasya darpaṇaḥ kiṁ kariṣyati ||',
          translation:
            'For one who lacks their own discernment, what can scriptures do? For a person devoid of eyes, what purpose does a mirror serve?',
        },
        coreLesson:
          'Never let selfish troublemakers whisper doubts that break apart your trusted friendships.',
        modernConnection:
          'Rumors in group chats or classrooms can quickly hurt good friendships. Always check the truth directly with your friend before believing gossip.',
        onlineReadUrl: 'https://gitagraph.com/panchatantra/book/1/',
      },
      {
        id: 'pancha-2',
        number: 2,
        sanskritTitle: 'मित्रसम्प्राप्तिः',
        transliteration: 'Mitra Samprapti',
        englishTitle: 'The Winning of Friends (Alliance)',
        summary:
          'Four unlikely friends—a crow, mouse, turtle, and deer—form a loyal team and rescue one another again and again from danger.',
        tags: ['Teamwork', 'Friendship', 'Loyalty', 'Safety'],
        keyShloka: {
          sanskrit:
            'अल्पैरपि हि वस्तुभिः संहतिः कार्यसाधिका।\nतृणैर्गुणत्वमापन्नैर्बध्यन्ते मत्तदन्तिनः॥',
          transliteration:
            'alpair api hi vastubhiḥ saṁhatiḥ kārya-sādhikā |\ntṛṇair guṇatvam āpannair badhyante matta-dantinaḥ ||',
          translation:
            'Even frail and small items, when united, accomplish momentous deeds. Tiny blades of grass woven into a rope can bind even a furious rogue elephant!',
        },
        coreLesson:
          'True strength comes from loyal friends helping one another, even when everyone has very different skills.',
        modernConnection:
          'A group where students bring different talents—some good at writing, some at art, some at math—achieves far more together than working alone.',
        onlineReadUrl: 'https://gitagraph.com/panchatantra/book/2/',
      },
      {
        id: 'pancha-3',
        number: 3,
        sanskritTitle: 'काकोलूकीयम्',
        transliteration: 'Kakolukiyam',
        englishTitle: 'On Crows & Owls (War & Peace)',
        summary:
          'Tells of the rivalry between crows and owls, and how a clever crow studies the situation carefully to protect his group from attack.',
        tags: ['Planning', 'Strategy', 'Timing', 'Wisdom'],
        keyShloka: {
          sanskrit:
            'न विश्वसेदविश्वस्ते विश्वस्ते नातिविश्वसेत्।\nविश्वासाद्भयमुत्पन्नं मूलान्यपि निकृन्तति॥',
          transliteration:
            'na viśvased aviśvaste viśvaste nātiviśvaset |\nviśvāsād bhayam utpannaṁ mūlāny api nikṛntati ||',
          translation:
            'Never trust the untrustworthy, nor place blind trust even in the trusted. A danger born of misplaced trust tears up the deepest roots.',
        },
        coreLesson:
          'Stay observant and think carefully before trusting strangers with important secrets or safety.',
        modernConnection:
          'Online safety follows the same rule: never share passwords or private information with strangers, and double-check links before clicking.',
        onlineReadUrl: 'https://gitagraph.com/panchatantra/book/3/',
      },
      {
        id: 'pancha-4',
        number: 4,
        sanskritTitle: 'लब्धप्रणाशम्',
        transliteration: 'Labdhapranasam',
        englishTitle: 'The Loss of Gains (Greed & Guile)',
        summary:
          'The story of the clever monkey and the crocodile: how calm, quick thinking helped the monkey escape a dangerous trap.',
        tags: ['Quick Thinking', 'Calmness', 'Greed'],
        keyShloka: {
          sanskrit:
            'आपत्सु ये न मुह्यन्ति धीराः पश्यन्ति चोभयम्।\nन तेषां सीदते बुद्धिर्गभीरमिव सागरम्॥',
          transliteration:
            'āpatsu ye na muhyanti dhīrāḥ paśyanti cobhayam |\nna teṣāṁ sīdate buddhir gabhīram iva sāgaram ||',
          translation:
            'The courageous who do not panic in emergencies and calmly observe both sides never lose their intellect; they remain deep like the ocean.',
        },
        coreLesson:
          'If you land in sudden trouble, do not panic. Staying calm and thinking clearly can help you find a way out.',
        modernConnection:
          'When something goes wrong before a class presentation or sports game, taking a calm breath helps you fix the mistake instead of freezing in panic.',
        onlineReadUrl: 'https://gitagraph.com/panchatantra/book/4/',
      },
      {
        id: 'pancha-5',
        number: 5,
        sanskritTitle: 'अपरीक्षितकारकम्',
        transliteration: 'Apariksitakarakam',
        englishTitle: 'Action Without Examination (The Mongoose Fable)',
        summary:
          'The touching story of the loyal mongoose who saves a baby from a snake, but is wrongly punished by a hasty mother who jumps to conclusions.',
        tags: ['Patience', 'Checking Facts', 'Kindness'],
        keyShloka: {
          sanskrit:
            'सहसा विदधीत न क्रियां विवेकः परमापदां पदम्।\nवृणुते हि विमृश्यकारिणं गुणलुब्धाः स्वयमेव सम्पदः॥',
          transliteration:
            'sahasā vidadhīta na kriyāṁ vivekaḥ param-āpadāṁ padam |\nvṛṇute hi vimṛśya-kāriṇaṁ guṇa-lubdhāḥ svayam eva sampadaḥ ||',
          translation:
            'Never act in rash haste! Lack of discernment is the breeding ground of catastrophic disaster. Fortune, attracted by virtues, voluntarily crowns the thoughtful actor.',
        },
        coreLesson:
          'Never jump to conclusions or act in anger before checking all the facts.',
        modernConnection:
          'Blaming a classmate or posting angry comments before hearing the whole story causes unfair hurt. Always check the full truth first.',
        onlineReadUrl: 'https://gitagraph.com/panchatantra/book/5/',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 4. CHARAKA SAMHITA (Ayurveda)
  // -----------------------------------------------------------------------
  {
    id: 'ayurveda',
    title: 'Charaka Samhita',
    sanskritTitle: 'चरकसंहिता',
    heroImage: '/images/library/charaka.webp',
    heroHighlights: ['8 Sthanas', '120 Adhyayas', 'Holistic Ayurveda'],
    heroQuote: 'When diet is aligned, medicine is of no need; when diet is wrong, medicine is of no use.',
    heroQuoteSource: 'Charaka Samhita · Sutra Sthana',
    icon: '🌿',
    color: '#3A9B8C',
    author: 'Acharya Charaka / Agnivesha',
    period: '~600 BCE – 200 BCE',
    scope: '8 Sthanas · 120 Adhyayas',
    tradition: 'Ayurveda · Holistic Well-Being & Bio-Energetics',
    overview:
      'One of India’s oldest and most respected books on natural health (Ayurveda). It teaches how healthy food, daily routines, natural herbs, and calm habits keep body and mind balanced.',
    fullOnlineUrl: 'https://www.carakasamhitaonline.com/',
    chapters: [
      {
        id: 'charaka-1',
        number: 1,
        sanskritTitle: 'सूत्रस्थानम्',
        transliteration: 'Sutra Sthana',
        englishTitle: 'Foundations of Life & Vital Health',
        summary:
          'Explains what makes a healthy life, how Vata, Pitta, and Kapha balance the body, healthy daily routines, and why fresh wholesome food works like daily medicine.',
        tags: ['Daily Routine', 'Three Doshas', 'Healthy Food', 'Prevention'],
        keyShloka: {
          sanskrit:
            'हिताहितं सुखं दुःखमायुस्तस्य हिताहितम्।\nमानं च तच्च यत्रोक्तमायुर्वेदः स उच्यते॥',
          transliteration:
            'hitāhitaṁ sukhaṁ duḥkham āyus tasya hitāhitam |\nmānaṁ ca tac ca yatroktam āyurvedaḥ sa ucyate ||',
          translation:
            'Ayurveda is defined as the sacred science that explains what is wholesome and unwholesome, happy and sorrowful for life, its measure and its ultimate nature.',
        },
        coreLesson:
          'Good health does not just mean not being sick; it means feeling balanced and cheerful in body, senses, and mind.',
        modernConnection:
          'Sleeping on time, eating fresh home-cooked meals, and staying active each day reflect the simple healthy habits taught here long ago.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Sutra_Sthana',
      },
      {
        id: 'charaka-2',
        number: 2,
        sanskritTitle: 'विमानस्थानम्',
        transliteration: 'Vimana Sthana',
        englishTitle: 'The Measure of Doses, Toxins & Epidemics',
        summary:
          'Explains how clean air, clean water, and careful observation protect community health, and how ignoring our own good sense leads to illness.',
        tags: ['Clean Environment', 'Public Health', 'Smart Habits'],
        keyShloka: {
          sanskrit:
            'प्रज्ञापराधः सर्वेषां रोगाणां मूलकारणम्।',
          transliteration:
            'prajñāparādhaḥ sarveṣāṁ rogāṇāṁ mūla-kāraṇam |',
          translation:
            'Volitional transgression against your own intellect (Prajnaparadha) is the root cause of all illnesses.',
        },
        coreLesson:
          'Many health troubles happen not because we lack knowledge, but because we ignore what we already know harms us.',
        modernConnection:
          'Eating too much junk food when we know better, staying up late staring at screens, or sitting indoors all day are everyday examples of ignoring our own good sense.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Vimana_Sthana',
      },
      {
        id: 'charaka-3',
        number: 3,
        sanskritTitle: 'चिकित्सास्थानम्',
        transliteration: 'Chikitsa Sthana',
        englishTitle: 'Therapeutics, Herbal Formulations & Rasayana',
        summary:
          'Shares natural healing methods, nourishing herbal tonics (Rasayana) like Chyawanprash and Ashwagandha, and gentle ways to build strength and immunity.',
        tags: ['Herbs', 'Immunity', 'Healthy Aging', 'Energy'],
        keyShloka: {
          sanskrit:
            'दीर्घमायुः स्मृतिं मेधामारोग्यं तरुणं वयः।\nप्रभो वर्णं स्वरोदार्यं देहेन्द्रियबलं परम्॥',
          transliteration:
            'dīrgham āyuḥ smṛtiṁ medhām ārogyaṁ taruṇaṁ vayaḥ |\nprabho varṇaṁ svarodāryaṁ dehendriya-balaṁ param ||',
          translation:
            'Through authentic Rasayana therapy, one gains longevity, photographic memory, brilliant intellect, robust health, radiant youth, and supreme vitality.',
        },
        coreLesson:
          'Care for your body’s strength and mental energy steadily every single day.',
        modernConnection:
          'Eating nourishing seasonal foods, drinking enough water, and resting well naturally boost immunity and keep students energetic all year.',
        onlineReadUrl: 'https://www.carakasamhitaonline.com/index.php?title=Chikitsa_Sthana',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 5. CHANAKYA ARTHASHASTRA
  // -----------------------------------------------------------------------
  {
    id: 'arthashastra',
    title: 'Arthashastra',
    sanskritTitle: 'कौटिलीय अर्थशास्त्रम्',
    heroImage: '/images/library/arthashastra.webp',
    heroHighlights: ['15 Adhikaranas', 'Statecraft & Wealth', 'Strategic Dharma'],
    heroQuote: 'In the happiness of the people lies the leader’s happiness; in their welfare rests true prosperity.',
    heroQuoteSource: 'Arthashastra (1.19.34)',
    icon: '⚖️',
    color: '#C46B3A',
    author: 'Acharya Chanakya (Kautilya)',
    period: '~350 BCE – 283 BCE',
    scope: '15 Adhikaranas · Statecraft, Wealth & Defense',
    tradition: 'Artha & Dandaniti · Strategic Governance',
    overview:
      'A classic Indian guide to wise leadership, fair economics, honest administration, and building a safe, prosperous society.',
    fullOnlineUrl: 'https://www.swaveda.com/texts/arthashastra/',
    chapters: [
      {
        id: 'artha-1',
        number: 1,
        sanskritTitle: 'विनयाधिकारिकम्',
        transliteration: 'Vinayadhikarika',
        englishTitle: 'The Discipline & Self-Control of the Leader',
        summary:
          'Teaches the first rule for any leader: learning self-control by overcoming anger, greed, jealousy, pride, and hasty decisions.',
        tags: ['Leadership', 'Discipline', 'Self-Control'],
        keyShloka: {
          sanskrit:
            'इन्द्रियजयमूलो हि विनयः।\nकामक्रोधलोभमानमदहर्षत्यागेनेन्द्रियजयं कुर्यात्॥',
          transliteration:
            'indriya-jaya-mūlo hi vinayaḥ |\nkāma-krodha-lobha-māna-mada-harṣa-tyāgenendriya-jayaṁ kuryāt ||',
          translation:
            'True leadership discipline is rooted in mastery over the senses. One achieves sense-mastery by abandoning lust, rage, greed, egoism, intoxication, and irrational exuberance.',
        },
        coreLesson:
          'If you cannot manage your own temper and habits, you are not ready to guide or lead others.',
        modernConnection:
          'Class captains and team leaders who lose their temper or show off lose their team’s trust, while calm and fair leaders bring out everyone’s best.',
        onlineReadUrl: 'https://www.swaveda.com/texts/arthashastra/1/',
      },
      {
        id: 'artha-2',
        number: 2,
        sanskritTitle: 'अध्यक्षप्रचारः',
        transliteration: 'Adhyakshaprachara',
        englishTitle: 'Administration, Auditing & Public Wealth',
        summary:
          'Explains how to look after shared funds honestly, keep clear records, choose capable people fairly, and prevent cheating or waste.',
        tags: ['Fairness', 'Honesty', 'Public Trust'],
        keyShloka: {
          sanskrit:
            'प्रजासुखे सुखं राज्ञः प्रजानां च हिते हितम्।\nनात्मप्रियं हितं राज्ञः प्रजानां तु प्रियं हितम्॥',
          transliteration:
            'prajā-sukhe sukhaṁ rājñaḥ prajānāṁ ca hite hitam |\nnātma-priyaṁ hitaṁ rājñaḥ prajānāṁ tu priyaṁ hitam ||',
          translation:
            'In the happiness of the people lies the happiness of the king; in their welfare, his welfare. Whatever pleases himself is not considered good by the king; only what pleases the people is truly good.',
        },
        coreLesson:
          'A leader’s real success is the happiness, safety, and well-being of the people they serve.',
        modernConnection:
          'Good student leaders and community organizers measure success by whether everyone in the group is treated fairly and helped to grow.',
        onlineReadUrl: 'https://www.swaveda.com/texts/arthashastra/22/',
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 6. PATANJALI YOGA SUTRAS
  // -----------------------------------------------------------------------
  {
    id: 'yogasutras',
    title: 'Patanjali Yoga Sutras',
    sanskritTitle: 'पातञ्जलयोगसूत्राणि',
    heroImage: '/images/library/yogasutras.webp',
    heroHighlights: ['4 Padas', '196 Sutras', 'Raja Yoga Mastery'],
    heroQuote: 'Yoga is the stilling of the changing fluctuations of the mind, revealing one’s luminous inner nature.',
    heroQuoteSource: 'Yoga Sutras (1.2–1.3)',
    icon: '🧘',
    color: '#98C379',
    author: 'Maharishi Patanjali',
    period: '~400 BCE – 200 BCE',
    scope: '4 Padas · 196 Sutras',
    tradition: 'Darshana · Classical Raja Yoga & Meditation',
    overview:
      'A classic guide to understanding the mind and practicing calm focus. It teaches the Eight Steps of Yoga for building self-discipline, peace, and clear awareness.',
    fullOnlineUrl: 'https://vedicpupil.in/library/books/yoga-sutras',
    chapters: [
      {
        id: 'yoga-1',
        number: 1,
        sanskritTitle: 'समाधिपादः',
        transliteration: 'Samadhi Pada',
        englishTitle: 'The Portion on Contemplative Stillness',
        summary:
          'Explains Yoga as calming the nonstop chatter of the mind, and describes how steady practice brings peaceful focus.',
        tags: ['Calmness', 'Meditation', 'Focus', 'Clarity'],
        keyShloka: {
          sanskrit:
            'योगश्चित्तवृत्तिनिरोधः।\nतदा द्रष्टुः स्वरूपेऽवस्थानम्॥',
          transliteration:
            'yogaś citta-vṛtti-nirodhaḥ |\ntadā draṣṭuḥ svarūpe \'vasthānam ||',
          translation:
            'Yoga is the cessation of the restless whirls of the mind. Then the Seer abides comfortably in their own true nature.',
        },
        coreLesson:
          'When a lake is still, you can see clearly to the bottom. When your mind is calm, you understand yourself clearly.',
        modernConnection:
          'Taking five quiet minutes away from phones and constant messages helps students clear their heads and focus much better on reading and studying.',
        onlineReadUrl: 'https://vedicpupil.in/library/books/yoga-sutras/chapter-1',
      },
      {
        id: 'yoga-2',
        number: 2,
        sanskritTitle: 'साधनापादः',
        transliteration: 'Sadhana Pada',
        englishTitle: 'The Portion on Daily Practice (Ashtanga Yoga)',
        summary:
          'Introduces practical steps for everyday life: honest values (Yamas), healthy habits (Niyamas), gentle posture (Asana), steady breathing (Pranayama), and quiet focus.',
        tags: ['Eight Limbs', 'Breathing', 'Good Habits', 'Kindness'],
        keyShloka: {
          sanskrit:
            'मैत्रीकरुणामुदितोपेक्षाणां सुखदुःखपुण्यापुण्यविषयाणां भावनातश्चित्तप्रसादनम्॥',
          transliteration:
            'maitrī-karuṇā-muditopekṣāṇāṁ sukha-duḥkha-puṇyāpuṇya-viṣayāṇāṁ bhāvanātaś citta-prasādanam ||',
          translation:
            'The mind becomes serene by cultivating friendliness toward the happy, compassion for the sorrowful, delight in the virtuous, and neutral equanimity toward the wicked.',
        },
        coreLesson:
          'Protect your peace of mind by staying happy for others’ success, kind to those in pain, and calm around unkind people.',
        modernConnection:
          'This simple habit protects students from jealousy and online negativity, making friendships healthier and life much happier.',
        onlineReadUrl: 'https://www.mantrilo.com/library/books/yoga-sutras/chapter-2',
      },
    ],
  },
];

// =========================================================================
// MAIN PAGE COMPONENT
// =========================================================================

export default function AncientKnowledgePage() {
  const { user, isAuthenticated } = useAuth();
  const [authPromptOpen, setAuthPromptOpen] = useState<boolean>(false);

  const [selectedBookId, setSelectedBookId] = useState<string>('gita');
  const [activeModalChapter, setActiveModalChapter] = useState<ChapterDetail | null>(null);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [readingStatusFilter, setReadingStatusFilter] = useState<'all' | 'read' | 'remaining'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');
  const [fontSizeScale, setFontSizeScale] = useState<number>(1);
  const [isReciting, setIsReciting] = useState<boolean>(false);
  const [isDronePlaying, setIsDronePlaying] = useState<boolean>(false);

  // Persistence: Scoped strictly per authenticated seeker
  const [lastReadChapters, setLastReadChapters] = useState<Record<string, string>>({});
  const [completedChapters, setCompletedChapters] = useState<Record<string, string[]>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const currentBook =
    ANCIENT_BOOKS.find((b) => b.id === selectedBookId) || ANCIENT_BOOKS[0];

  // Quietly preload all 7 tiny WebP hero artworks (~24 KB each) for instant tab switching
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const preload = () => {
      ANCIENT_BOOKS.forEach((book) => {
        const img = new window.Image();
        img.src = book.heroImage;
      });
    };
    const timer = window.setTimeout(preload, 250);
    return () => window.clearTimeout(timer);
  }, []);

  // Load persistence scoped strictly to the authenticated seeker (or clear for guest)
  useEffect(() => {
    if (user?.id) {
      try {
        const storedLast = localStorage.getItem(`aigurukul_last_read_chapters_${user.id}`);
        if (storedLast) setLastReadChapters(JSON.parse(storedLast));
        else setLastReadChapters({});

        const storedComp = localStorage.getItem(`aigurukul_completed_chapters_${user.id}`);
        if (storedComp) setCompletedChapters(JSON.parse(storedComp));
        else setCompletedChapters({});
      } catch {
        // Ignore storage errors in restricted contexts
      }
    } else {
      // Guest seeker: clear individual history state so other people's progress is not displayed
      setLastReadChapters({});
      setCompletedChapters({});
    }
  }, [user?.id]);

  // Sync modal scroll lock
  useEffect(() => {
    if (activeModalChapter) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsReciting(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeModalChapter]);

  // Handle open chapter modal & update last read (scoped to seeker)
  const handleOpenChapter = useCallback(
    (chapter: ChapterDetail) => {
      setActiveModalChapter(chapter);
      trackActivity({
        eventType: 'scripture_read',
        feature: 'library',
        entityId: `${currentBook.id}:${chapter.id}`,
        entityTitle: chapter.englishTitle || chapter.sanskritTitle || chapter.id,
        metadata: { bookId: currentBook.id, chapterNumber: chapter.number },
      });
      if (user?.id) {
        setLastReadChapters((prev) => {
          const next = { ...prev, [currentBook.id]: chapter.id };
          try {
            localStorage.setItem(`aigurukul_last_read_chapters_${user.id}`, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    },
    [currentBook.id, user?.id]
  );

  // Navigation within modal
  const currentChapterIdx = activeModalChapter
    ? currentBook.chapters.findIndex((c) => c.id === activeModalChapter.id)
    : -1;

  const handlePrevChapter = useCallback(() => {
    if (currentChapterIdx > 0) {
      handleOpenChapter(currentBook.chapters[currentChapterIdx - 1]);
    }
  }, [currentChapterIdx, currentBook.chapters, handleOpenChapter]);

  const handleNextChapter = useCallback(() => {
    if (currentChapterIdx >= 0 && currentChapterIdx < currentBook.chapters.length - 1) {
      handleOpenChapter(currentBook.chapters[currentChapterIdx + 1]);
    }
  }, [currentChapterIdx, currentBook.chapters, handleOpenChapter]);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeModalChapter) {
        if (e.key === 'Escape') {
          setActiveModalChapter(null);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrevChapter();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextChapter();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalChapter, handlePrevChapter, handleNextChapter]);

  // Mark chapter as read/completed (scoped strictly to authenticated seeker)
  const handleToggleCompleted = (chapterId: string) => {
    if (!isAuthenticated || !user?.id) {
      setAuthPromptOpen(true);
      return;
    }

    setCompletedChapters((prev) => {
      const bookList = prev[currentBook.id] || [];
      const updated = bookList.includes(chapterId)
        ? bookList.filter((id) => id !== chapterId)
        : [...bookList, chapterId];
      const next = { ...prev, [currentBook.id]: updated };
      try {
        localStorage.setItem(`aigurukul_completed_chapters_${user.id}`, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Recite Sanskrit Shloka audio
  const handleToggleRecitation = (chapter: ChapterDetail) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isReciting) {
      window.speechSynthesis.cancel();
      setIsReciting(false);
    } else {
      window.speechSynthesis.cancel();
      const text = `${chapter.sanskritTitle}. ${chapter.englishTitle}. ${chapter.keyShloka.transliteration}. ${chapter.keyShloka.translation}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.pitch = 0.95;
      utterance.onend = () => setIsReciting(false);
      utterance.onerror = () => setIsReciting(false);
      window.speechSynthesis.speak(utterance);
      setIsReciting(true);
    }
  };

  // Ambient Meditative Om Drone (Web Audio API)
  const handleToggleDrone = () => {
    if (typeof window === 'undefined') return;
    if (isDronePlaying) {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
      setIsDronePlaying(false);
    } else {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(136.1, ctx.currentTime); // Sacred Om frequency (C#)
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        audioCtxRef.current = ctx;
        oscRef.current = osc;
        gainRef.current = gain;
        setIsDronePlaying(true);
      } catch (err) {
        console.warn('Audio not allowed', err);
      }
    }
  };

  // Current book completion tracking & reading history
  const totalChapters = currentBook.chapters.length;
  const bookCompletedList = completedChapters[currentBook.id] || [];
  const completedCount = bookCompletedList.length;
  const remainingCount = Math.max(0, totalChapters - completedCount);
  const progressPercent = Math.round((completedCount / totalChapters) * 100);

  // Last read chapter computation
  const lastReadChapterId = lastReadChapters[currentBook.id];
  const firstUnreadChapter = currentBook.chapters.find((c) => !bookCompletedList.includes(c.id));
  const continueChapter =
    currentBook.chapters.find((c) => c.id === lastReadChapterId) ||
    firstUnreadChapter ||
    currentBook.chapters[0];

  // Thematic tags collection for filter chips
  const allBookTags = Array.from(
    new Set(currentBook.chapters.flatMap((c) => c.tags))
  ).slice(0, 8);

  const filteredChapters = currentBook.chapters.filter((ch) => {
    const isCompleted = bookCompletedList.includes(ch.id);
    if (readingStatusFilter === 'read' && !isCompleted) return false;
    if (readingStatusFilter === 'remaining' && isCompleted) return false;

    const matchesSearch =
      !searchFilter.trim() ||
      ch.sanskritTitle.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.transliteration.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.englishTitle.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.summary.toLowerCase().includes(searchFilter.toLowerCase()) ||
      ch.tags.some((t) => t.toLowerCase().includes(searchFilter.toLowerCase()));

    const matchesTag =
      selectedTag === 'all' ||
      ch.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());

    return matchesSearch && matchesTag;
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#12100C',
        color: '#F3EBDD',
        paddingBottom: '5rem',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            /* Unified Library Top Bar */
            .ag-lib-topbar {
              border-bottom: 1px solid rgba(198, 164, 92, 0.22);
              background: linear-gradient(180deg, rgba(16, 12, 8, 0.98) 0%, rgba(12, 9, 6, 0.98) 100%);
              position: relative;
              z-index: 45;
              width: 100%;
            }

            .ag-lib-topbar-inner {
              max-width: 1440px;
              margin: 0 auto;
              padding: 0.38rem 1.25rem;
              display: grid;
              grid-template-columns: auto minmax(0, 1fr) auto;
              align-items: center;
              gap: 1rem;
              min-height: 54px;
            }

            .ag-lib-back {
              color: #D8CFC0;
              text-decoration: none;
              display: inline-flex;
              align-items: center;
              gap: 0.4rem;
              font-size: 0.85rem;
              font-weight: 500;
              white-space: nowrap;
              transition: color 0.15s ease;
            }

            .ag-lib-back:hover {
              color: #F0D48D;
            }

            .ag-lib-tabs {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.45rem;
              overflow-x: auto;
              overflow-y: hidden;
              scrollbar-width: none;
              -webkit-overflow-scrolling: touch;
              padding: 0.18rem 0.25rem;
            }

            .ag-lib-tabs::-webkit-scrollbar {
              display: none;
            }

            .ag-lib-tab {
              display: inline-flex;
              align-items: center;
              gap: 0.42rem;
              background: transparent;
              border: 1px solid transparent;
              border-radius: 999px;
              padding: 0.4rem 0.78rem;
              color: #CFC6B6;
              font-size: 0.82rem;
              font-weight: 500;
              white-space: nowrap;
              cursor: pointer;
              flex-shrink: 0;
              transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
            }

            .ag-lib-tab:hover {
              color: #F3EBDD;
              background: rgba(198, 164, 92, 0.06);
              border-color: rgba(198, 164, 92, 0.24);
            }

            .ag-lib-tab.active {
              color: #F2D78E;
              font-weight: 600;
              border: 1px solid rgba(216, 188, 122, 0.72);
              background: radial-gradient(circle at 50% 50%, rgba(198, 164, 92, 0.16) 0%, rgba(198, 164, 92, 0.06) 100%);
              box-shadow: 0 0 14px rgba(198, 164, 92, 0.16), inset 0 0 8px rgba(198, 164, 92, 0.1);
            }

            .ag-lib-rightlinks {
              display: flex;
              align-items: center;
              gap: 0.65rem;
              font-size: 0.84rem;
              font-weight: 500;
              white-space: nowrap;
            }

            .ag-lib-rightlinks a {
              color: #D8CFC0;
              text-decoration: none;
              transition: color 0.15s ease;
            }

            .ag-lib-rightlinks a:hover {
              color: #F0D48D;
            }

            .ag-lib-rightlinks-sep {
              color: rgba(198, 164, 92, 0.35);
              user-select: none;
            }

            @media (max-width: 1260px) {
              .ag-lib-topbar-inner {
                grid-template-columns: auto auto;
                grid-template-rows: auto auto;
                gap: 0;
                padding: 0;
                min-height: 0;
              }

              .ag-lib-back {
                padding: 0.55rem 0 0.55rem 1rem;
              }

              .ag-lib-rightlinks {
                justify-self: end;
                padding: 0.55rem 1rem 0.55rem 0;
              }

              .ag-lib-tabs {
                grid-column: 1 / -1;
                justify-content: flex-start;
                border-top: 1px solid rgba(198, 164, 92, 0.12);
                padding: 0.45rem 0.85rem;
                gap: 0.55rem;
              }

              .ag-lib-tab {
                padding: 0.36rem 0.82rem;
                font-size: 0.8rem;
              }
            }

            /* Ornate Hero Card */
            .library-hero-card.library-hero-illustrated {
              position: relative !important;
              padding: 0 !important;
              border-radius: 14px !important;
              border: 1px solid rgba(198, 164, 92, 0.38) !important;
              background: linear-gradient(110deg, #0F0B07 0%, #14100A 65%, #100C07 100%) !important;
              box-shadow:
                0 10px 36px rgba(0, 0, 0, 0.65),
                inset 0 0 0 1px rgba(198, 164, 92, 0.12) !important;
              margin-top: 1.25rem !important;
              margin-bottom: 1.35rem !important;
            }

            .ag-lib-corner {
              position: absolute;
              width: 46px;
              height: 46px;
              pointer-events: none;
              z-index: 4;
              color: rgba(216, 188, 122, 0.55);
            }

            .ag-lib-corner-tl { top: 6px; left: 6px; }
            .ag-lib-corner-tr { top: 6px; right: 6px; transform: scaleX(-1); }
            .ag-lib-corner-bl { bottom: 6px; left: 6px; transform: scaleY(-1); }
            .ag-lib-corner-br { bottom: 6px; right: 6px; transform: scale(-1, -1); }

            .library-hero-layout {
              display: grid;
              grid-template-columns: clamp(290px, 35%, 425px) minmax(0, 1fr);
              align-items: stretch;
              width: 100%;
            }

            .library-hero-visual {
              position: relative;
              min-height: 292px;
              overflow: hidden;
              background: #0F0B07;
            }

            .library-hero-artwork {
              object-fit: cover;
              object-position: center 26%;
              transition: transform 0.45s ease;
            }

            .library-hero-fade {
              position: absolute;
              inset: 0;
              pointer-events: none;
              background:
                linear-gradient(90deg, rgba(15, 11, 7, 0.12) 0%, rgba(15, 11, 7, 0.08) 54%, rgba(18, 14, 9, 0.84) 86%, #130F09 100%),
                linear-gradient(180deg, rgba(15, 11, 7, 0.25) 0%, transparent 18%, transparent 80%, rgba(15, 11, 7, 0.45) 100%);
            }

            .library-hero-content {
              position: relative;
              z-index: 3;
              display: flex;
              flex-direction: column;
              justify-content: center;
              padding: 1.65rem 2.25rem 1.55rem 0.65rem;
              min-width: 0;
            }

            .ag-lib-highlights {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.75rem 1.4rem;
              margin-bottom: 0.85rem;
            }

            .ag-lib-highlight-item {
              display: inline-flex;
              align-items: center;
              gap: 0.48rem;
              font-size: 0.84rem;
              font-weight: 500;
              color: #E8DFCE;
            }

            .ag-lib-hero-pills {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.75rem;
              margin-top: 0.35rem;
            }

            .ag-lib-pill-primary {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 0.5rem;
              min-height: 40px;
              padding: 0.55rem 1.35rem;
              border-radius: 999px;
              border: 1px solid rgba(198, 164, 92, 0.45);
              background: rgba(20, 16, 10, 0.85);
              color: #E7C981;
              font-size: 0.86rem;
              font-weight: 600;
              cursor: pointer;
              transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
              white-space: nowrap;
            }

            .ag-lib-pill-primary:hover {
              border-color: #D8BC7A;
              background: rgba(198, 164, 92, 0.12);
              color: #F3EBDD;
            }

            .ag-lib-pill-secondary {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 0.5rem;
              min-height: 40px;
              padding: 0.55rem 1.25rem;
              border-radius: 999px;
              border: 1px solid rgba(198, 164, 92, 0.34);
              background: rgba(20, 16, 10, 0.85);
              color: #F3EBDD;
              font-size: 0.85rem;
              font-weight: 500;
              text-decoration: none;
              cursor: pointer;
              transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
              white-space: nowrap;
            }

            .ag-lib-pill-secondary:hover {
              border-color: #D8BC7A;
              background: rgba(198, 164, 92, 0.12);
              color: #E7C981;
            }

            .ag-lib-hero-utility {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.5rem 1rem;
              margin-top: 0.85rem;
              font-size: 0.77rem;
              color: #9E9382;
            }

            .ag-lib-hero-utility a,
            .ag-lib-hero-utility button {
              color: #A9A092;
              background: none;
              border: none;
              padding: 0;
              font: inherit;
              cursor: pointer;
              text-decoration: none;
              transition: color 0.15s ease;
            }

            .ag-lib-hero-utility a:hover,
            .ag-lib-hero-utility button:hover {
              color: #E7C981;
            }

            /* Two-Column Progress & Sacred Quote Banner */
            .ag-lib-progress-strip {
              position: relative;
              display: grid;
              grid-template-columns: minmax(260px, 0.95fr) 1px minmax(0, 1.35fr);
              align-items: center;
              gap: 1.5rem;
              background: linear-gradient(95deg, rgba(24, 19, 12, 0.95) 0%, rgba(16, 12, 8, 0.96) 100%);
              border: 1px solid rgba(198, 164, 92, 0.28);
              border-radius: 12px;
              padding: 1rem 1.5rem;
              margin-bottom: 2rem;
              overflow: hidden;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);
            }

            .ag-lib-progress-left {
              display: flex;
              align-items: center;
              gap: 1rem;
              min-width: 0;
            }

            .ag-lib-progress-divider {
              width: 1px;
              height: 56px;
              background: rgba(198, 164, 92, 0.18);
            }

            .ag-lib-progress-right {
              position: relative;
              display: flex;
              align-items: center;
              justify-content: center;
              padding-right: 4.5rem;
              text-align: center;
              min-width: 0;
            }

            .ag-lib-progress-lotus {
              position: absolute;
              right: -0.25rem;
              top: 50%;
              transform: translateY(-50%);
              opacity: 0.72;
              pointer-events: none;
            }

            /* Ornamental Chapter-wise Learning Heading */
            .ag-lib-section-heading-wrap {
              position: relative;
              display: flex;
              flex-direction: column;
              align-items: center;
              text-align: center;
              margin-bottom: 1.15rem;
            }

            .ag-lib-ornate-title {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 0.9rem;
              width: 100%;
              max-width: 680px;
            }

            .ag-lib-ornate-line {
              flex: 1;
              height: 1px;
              max-width: 140px;
              background: linear-gradient(90deg, transparent, rgba(198, 164, 92, 0.55));
            }

            .ag-lib-ornate-line-right {
              background: linear-gradient(90deg, rgba(198, 164, 92, 0.55), transparent);
            }

            /* Filter & Search Controls */
            .ag-lib-controls-bar {
              display: flex;
              align-items: flex-end;
              justify-content: space-between;
              flex-wrap: wrap;
              gap: 0.85rem 1.25rem;
              margin-bottom: 1.25rem;
            }

            .ag-lib-filters-col {
              display: flex;
              flex-direction: column;
              gap: 0.55rem;
              min-width: 0;
            }

            .ag-lib-filter-row {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 0.45rem 0.65rem;
            }

            .ag-lib-history-pill {
              padding: 0.26rem 0.75rem;
              border-radius: 999px;
              border: 1px solid transparent;
              background: transparent;
              color: #A9A092;
              font-size: 0.78rem;
              font-weight: 500;
              cursor: pointer;
              transition: all 0.15s ease;
              white-space: nowrap;
            }

            .ag-lib-history-pill:hover {
              color: #F3EBDD;
            }

            .ag-lib-history-pill.active {
              border-color: rgba(198, 164, 92, 0.35);
              background: rgba(198, 164, 92, 0.14);
              color: #F3EBDD;
            }

            .ag-lib-search-right {
              display: flex;
              align-items: center;
              gap: 0.65rem;
              flex-wrap: wrap;
            }

            /* 4-Column Responsive Chapter Cards Grid */
            .ag-lib-cards-grid {
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 1rem;
              width: 100%;
            }

            .ag-lib-card {
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              background: linear-gradient(160deg, rgba(24, 19, 12, 0.94) 0%, rgba(15, 12, 8, 0.98) 100%);
              border: 1px solid rgba(198, 164, 92, 0.24);
              border-radius: 12px;
              padding: 1rem 1rem 0.95rem;
              cursor: pointer;
              transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
              box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
              min-width: 0;
            }

            .ag-lib-card:hover {
              transform: translateY(-3px);
              border-color: rgba(216, 188, 122, 0.52);
              box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6), 0 0 20px rgba(198, 164, 92, 0.12);
            }

            .ag-lib-card.completed {
              border-color: rgba(94, 234, 212, 0.36);
            }

            .ag-lib-card-summary {
              font-size: 0.79rem;
              line-height: 1.5;
              color: rgba(224, 216, 202, 0.8);
              margin: 0 0 0.85rem;
              display: -webkit-box;
              -webkit-line-clamp: 4;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            @media (max-width: 1200px) {
              .ag-lib-cards-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr));
              }
            }

            @media (max-width: 960px) {
              .library-hero-layout {
                grid-template-columns: 1fr;
              }

              .library-hero-visual {
                min-height: 0;
                height: clamp(195px, 34vw, 250px);
                width: 100%;
              }

              .library-hero-artwork {
                object-position: center 22%;
              }

              .library-hero-fade {
                background:
                  linear-gradient(180deg, rgba(15, 11, 7, 0.08) 0%, rgba(15, 11, 7, 0.14) 48%, rgba(16, 12, 8, 0.84) 84%, #110D08 100%),
                  linear-gradient(90deg, rgba(15, 11, 7, 0.25) 0%, transparent 18%, transparent 82%, rgba(15, 11, 7, 0.35) 100%);
              }

              .library-hero-content {
                padding: 0.65rem 1.35rem 1.4rem;
              }

              .ag-lib-progress-strip {
                grid-template-columns: 1fr;
                gap: 1rem;
                padding: 1rem 1.15rem;
              }

              .ag-lib-progress-divider {
                width: 100%;
                height: 1px;
              }

              .ag-lib-progress-right {
                padding-right: 3.5rem;
                justify-content: flex-start;
                text-align: left;
              }

              .ag-lib-cards-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
              }
            }

            @media (max-width: 640px) {
              .library-hero-card.library-hero-illustrated {
                padding: 0 !important;
                border-radius: 12px !important;
                margin-top: 0.85rem !important;
              }

              .library-hero-visual {
                height: clamp(165px, 46vw, 210px);
              }

              .library-hero-content {
                padding: 0.5rem 1rem 1.2rem;
              }

              .ag-lib-hero-pills {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.5rem;
              }

              .ag-lib-pill-primary {
                grid-column: 1 / -1;
                width: 100%;
              }

              .ag-lib-pill-secondary {
                width: 100%;
                padding: 0.5rem 0.75rem;
                font-size: 0.8rem;
              }

              .ag-lib-progress-right {
                padding-right: 0;
              }

              .ag-lib-progress-lotus {
                display: none;
              }

              .ag-lib-search-right {
                width: 100%;
                justify-content: space-between;
              }

              .ag-lib-cards-grid {
                grid-template-columns: 1fr;
              }
            }
          `,
        }}
      />
      {/* ===================================================================
          1 & 2. UNIFIED TOP SUBHEADER & SCRIPTURE TABS BAR
          =================================================================== */}
      <header className="ag-lib-topbar">
        <div className="ag-lib-topbar-inner">
          <Link href="/" className="ag-lib-back">
            <span style={{ fontSize: '0.95rem', lineHeight: 1 }}>←</span>
            <span>Back</span>
          </Link>

          <nav className="ag-lib-tabs" aria-label="Scripture Selection" role="tablist">
            {ANCIENT_BOOKS.map((book) => {
              const isSelected = book.id === currentBook.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedBookId(book.id);
                    setSearchFilter('');
                    setSelectedTag('all');
                    setReadingStatusFilter('all');
                  }}
                  title={book.title}
                  className={`ag-lib-tab ${isSelected ? 'active' : ''}`}
                >
                  {book.id === 'gita' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 5.5C2.5 4.4 3.4 3.5 4.5 3.5H11V19.5H4.5C3.4 19.5 2.5 20.1 2.5 21V5.5Z" fill="#E6C77E" stroke="#9B7732" strokeWidth="1.2" />
                      <path d="M21.5 5.5C21.5 4.4 20.6 3.5 19.5 3.5H13V19.5H19.5C20.6 19.5 21.5 20.1 21.5 21V5.5Z" fill="#C9A55A" stroke="#9B7732" strokeWidth="1.2" />
                      <line x1="12" y1="3.5" x2="12" y2="20" stroke="#7E5E22" strokeWidth="1.3" />
                    </svg>
                  )}
                  {book.id === 'ramayana' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 2.5L7.5 9H16.5L12 2.5Z" fill="#E6C77E" stroke="#9B7732" strokeWidth="1.1" />
                      <path d="M5 9H19V11.5H5V9Z" fill="#C9A55A" />
                      <path d="M6.5 11.5V20M10 11.5V20M14 11.5V20M17.5 11.5V20" stroke="#D8BC7A" strokeWidth="1.6" />
                      <path d="M4 20H20" stroke="#9B7732" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  )}
                  {book.id === 'mahabharata' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="8.5" stroke="#E0B65E" strokeWidth="1.7" fill="rgba(212,168,83,0.12)" />
                      <circle cx="12" cy="12" r="2.2" fill="#E6C77E" stroke="#9B7732" strokeWidth="1" />
                      <path d="M12 3.5V20.5M3.5 12H20.5M6 6L18 18M18 6L6 18" stroke="#D8BC7A" strokeWidth="1.25" strokeLinecap="round" />
                    </svg>
                  )}
                  {book.id === 'panchatantra' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4.5 19.5L18.5 5.5M18.5 5.5H14.5M18.5 5.5V9.5" stroke="#E2C174" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M19.5 19.5L5.5 5.5M5.5 5.5H9.5M5.5 5.5V9.5" stroke="#C6A45C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 17.5L6.5 20M20 17.5L17.5 20" stroke="#9B7732" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                  {book.id === 'ayurveda' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 19C5 11.5 10.5 6 19 5C18 13.5 12.5 19 5 19Z" fill="#78AA5E" stroke="#4D7838" strokeWidth="1.2" />
                      <path d="M5 19C9 14.5 13 10.5 18 6" stroke="#B4D99A" strokeWidth="1.2" strokeLinecap="round" />
                      <path d="M4 14C4 9.5 7 6.5 11.5 6C11 10.5 8 13.5 4 14Z" fill="#5D8D46" fillOpacity="0.85" />
                    </svg>
                  )}
                  {book.id === 'arthashastra' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 4C9.8 8 9.8 12.5 12 16C14.2 12.5 14.2 8 12 4Z" fill="#E89354" />
                      <path d="M6.8 7.5C6.2 11.5 8 14.8 11.4 16.4C10.8 12.6 9.3 9.4 6.8 7.5Z" fill="#D46E3A" />
                      <path d="M17.2 7.5C14.7 9.4 13.2 12.6 12.6 16.4C16 14.8 17.8 11.5 17.2 7.5Z" fill="#D46E3A" />
                      <path d="M3.5 13C5.8 16.2 8.8 17.6 12 17.6C15.2 17.6 18.2 16.2 20.5 13C17.2 14 14.5 15.2 12 16.5C9.5 15.2 6.8 14 3.5 13Z" fill="#F0B16E" />
                    </svg>
                  )}
                  {book.id === 'yogasutras' && (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="5.5" r="2.2" fill="#E6C26E" />
                      <path d="M12 8.5C9.8 8.5 8.5 10.5 8.5 13L5.5 16.5C4.8 17.3 5.4 18.5 6.5 18.5H17.5C18.6 18.5 19.2 17.3 18.5 16.5L15.5 13C15.5 10.5 14.2 8.5 12 8.5Z" fill="#D4A94F" />
                      <path d="M6 18.8H18" stroke="#E6C26E" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                  <span>{book.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="ag-lib-rightlinks">
            <Link href="/wisdom">Ask Sages</Link>
            <span className="ag-lib-rightlinks-sep" aria-hidden="true">|</span>
            <Link href="/quizzes">Quizzes</Link>
          </div>
        </div>
      </header>

      <main className="library-main-container" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 1.25rem 3.5rem', position: 'relative', zIndex: 10 }}>
        {/* ===================================================================
            3. ORNATE SCRIPTURE HERO & PRIMARY ACTIONS HUB
            =================================================================== */}
        <section
          className="library-hero-card library-hero-illustrated"
          style={{
            position: 'relative',
            borderRadius: '14px',
            border: '1px solid rgba(198, 164, 92, 0.38)',
            background: '#100D09',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {/* Four Antique-Gold Corner Filigree Ornaments */}
          {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
            <svg
              key={pos}
              className={`ag-lib-corner ag-lib-corner-${pos}`}
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 44 V14 C4 8 8 4 14 4 H44" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 34 C10 18 18 10 34 10" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
              <path d="M14 6 C18 13 13 18 6 14" stroke="currentColor" strokeWidth="1" />
              <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              <circle cx="48" cy="4" r="1.5" fill="currentColor" />
              <circle cx="4" cy="48" r="1.5" fill="currentColor" />
            </svg>
          ))}

          <div className="library-hero-layout">
            {/* Left / Top Scripture Artwork Showcase */}
            <div className="library-hero-visual">
              <Image
                key={currentBook.id}
                src={currentBook.heroImage}
                alt={`${currentBook.title} illustration`}
                fill
                sizes="(max-width: 960px) 100vw, 425px"
                className="library-hero-artwork"
                priority
                unoptimized
              />
              <div className="library-hero-fade" aria-hidden="true" />
            </div>

            {/* Right / Bottom Scripture Details & Actions */}
            <div className="library-hero-content">
              <div style={{ marginBottom: '0.5rem' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.18rem 0.72rem',
                    borderRadius: '999px',
                    border: '1px solid rgba(198, 164, 92, 0.34)',
                    background: 'rgba(198, 164, 92, 0.08)',
                    color: '#D8BC7A',
                    fontSize: '0.72rem',
                    fontWeight: 500,
                    letterSpacing: '0.03em',
                  }}
                >
                  Sacred Text
                </span>
              </div>

              {/* Dual-Script Scripture Title */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                  marginBottom: '0.7rem',
                  width: '100%',
                }}
              >
                <h1
                  className="library-hero-title"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.7rem, 3.3vw, 2.35rem)',
                    margin: 0,
                    color: '#E7C981',
                    letterSpacing: '0.015em',
                    lineHeight: 1.15,
                    fontWeight: 600,
                    textTransform: 'none',
                    wordBreak: 'break-word',
                    maxWidth: '100%',
                  }}
                >
                  {currentBook.title}
                </h1>
                <span
                  className="library-hero-sanskrit"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.1rem, 2vw, 1.48rem)',
                    color: '#B89B5B',
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    wordBreak: 'break-word',
                    maxWidth: '100%',
                    lineHeight: 1.2,
                  }}
                >
                  {currentBook.sanskritTitle}
                </span>
              </div>

              {/* 3 Icon-Backed Highlights (Matching Reference Mockup) */}
              <div className="ag-lib-highlights">
                <span className="ag-lib-highlight-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6A45C" strokeWidth="1.7" aria-hidden="true">
                    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                  </svg>
                  <span>{currentBook.heroHighlights[0]}</span>
                </span>

                <span style={{ color: 'rgba(198, 164, 92, 0.25)' }} aria-hidden="true">|</span>

                <span className="ag-lib-highlight-item">
                  <svg width="17" height="16" viewBox="0 0 24 24" fill="#C6A45C" aria-hidden="true">
                    <path d="M12 3c-2.2 4-2.2 8 0 11 2.2-3 2.2-7 0-11ZM6.5 6.5c-.6 3.6 1 6.7 4.4 8.5-.7-3.4-2.1-6.4-4.4-8.5Zm11 0c-2.3 2.1-3.7 5.1-4.4 8.5 3.4-1.8 5-4.9 4.4-8.5ZM3 12.5c2.2 3 5.5 4.4 8.8 4.2-2.7-1.9-5.8-3.4-8.8-4.2Zm18 0c-3 .8-6.1 2.3-8.8 4.2 3.3.2 6.6-1.2 8.8-4.2Z" />
                  </svg>
                  <span>{currentBook.heroHighlights[1]}</span>
                </span>

                <span style={{ color: 'rgba(198, 164, 92, 0.25)' }} aria-hidden="true">|</span>

                <span className="ag-lib-highlight-item">
                  <svg width="15" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6A45C" strokeWidth="1.7" aria-hidden="true">
                    <path d="M6 2h12M6 22h12M7 2v4c0 2.5 5 5.5 5 6s-5 3.5-5 6v4M17 2v4c0 2.5-5 5.5-5 6s5 3.5 5 6v4" />
                  </svg>
                  <span>{currentBook.heroHighlights[2]}</span>
                </span>
              </div>

              {/* Scripture Overview Summary */}
              <p
                className="library-hero-desc"
                style={{
                  maxWidth: '680px',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  fontWeight: 400,
                  color: 'rgba(232, 224, 210, 0.86)',
                  margin: '0 0 1.05rem',
                }}
              >
                {currentBook.overview}
              </p>

              {/* Primary 3 Pill Buttons Matching Mockup */}
              <div className="ag-lib-hero-pills">
                <button
                  type="button"
                  onClick={() => handleOpenChapter(continueChapter)}
                  className="ag-lib-pill-primary"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fillOpacity="0.22" />
                    <polygon points="10,8 16,12 10,16" />
                  </svg>
                  <span>
                    {bookCompletedList.length > 0 ? `Continue Learning (Ch ${continueChapter.number}) →` : 'Continue Learning →'}
                  </span>
                </button>

                <a href="#chapter-explorer" className="ag-lib-pill-secondary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.7" aria-hidden="true">
                    <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                    <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                  </svg>
                  <span>Explore All {currentBook.chapters.length} Chapters</span>
                </a>

                <Link href="/quizzes" className="ag-lib-pill-secondary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.7" aria-hidden="true">
                    <path d="M8 21h8M12 17v4M6 4h12v4a6 6 0 0 1-12 0V4Z" />
                    <path d="M6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3" />
                  </svg>
                  <span>Test Yourself</span>
                </Link>
              </div>

              {/* Subtle Utility Links */}
              <div className="ag-lib-hero-utility">
                <span>{currentBook.author}</span>
                <span>·</span>
                <Link href="/wisdom">Consult Sages</Link>
                <span>·</span>
                <a href={currentBook.fullOnlineUrl} target="_blank" rel="noopener noreferrer">
                  Unabridged Text ↗
                </a>
                <span>·</span>
                <button
                  type="button"
                  onClick={handleToggleDrone}
                  style={{ color: isDronePlaying ? '#E7C981' : undefined }}
                  title="Toggle 136.1Hz Sacred Om Frequency Drone"
                >
                  {isDronePlaying ? 'Om Drone Playing' : 'Meditative Drone'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            4. COMPACT PERSONAL PROGRESS & SACRED QUOTE STRIP
            =================================================================== */}
        <section className="ag-lib-progress-strip">
          {/* Left: Personal Progress Bar */}
          <div className="ag-lib-progress-left">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'rgba(198, 164, 92, 0.08)',
                border: '1px solid rgba(198, 164, 92, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D8BC7A" strokeWidth="1.65">
                <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5Z" />
                <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
                <path d="M5.5 7.5h3M5.5 11h3M15.5 7.5h3M15.5 11h3" />
              </svg>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.15rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: '#A9A092' }}>Personal Progress</span>
                <span style={{ fontSize: '0.74rem', color: '#9E9382' }}>
                  {isAuthenticated ? `${completedCount}/${totalChapters} Read` : `Ch ${continueChapter.number} Ready`}
                </span>
              </div>

              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F3EBDD', marginBottom: '0.48rem' }}>
                {isAuthenticated ? `${progressPercent}% Complete` : '0% Complete'}
              </div>

              <div
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: '999px',
                  background: '#221A10',
                  border: '1px solid rgba(198, 164, 92, 0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${isAuthenticated && completedCount > 0 ? Math.max(6, progressPercent) : 0}%`,
                    height: '100%',
                    borderRadius: '999px',
                    background:
                      completedCount === totalChapters
                        ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                        : 'linear-gradient(90deg, #A98743 0%, #E2C174 100%)',
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="ag-lib-progress-divider" aria-hidden="true" />

          {/* Right: Featured Scripture Quote & Golden Lotus */}
          <div className="ag-lib-progress-right">
            <div style={{ maxWidth: '540px' }}>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  color: '#E6D9BE',
                  margin: '0 0 0.3rem',
                }}
              >
                &ldquo;{currentBook.heroQuote}&rdquo;
              </p>
              <div style={{ fontSize: '0.76rem', color: '#B59E6E', letterSpacing: '0.02em' }}>
                — {currentBook.heroQuoteSource}
              </div>
            </div>

            <svg className="ag-lib-progress-lotus" width="64" height="40" viewBox="0 0 120 68" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="stripLotusGold" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#E4C682" />
                  <stop offset="55%" stopColor="#C6A45C" />
                  <stop offset="100%" stopColor="#7A5B23" />
                </linearGradient>
              </defs>
              <path d="M60 6 C50 20 50 37 60 50 C70 37 70 20 60 6 Z" fill="url(#stripLotusGold)" />
              <path d="M39 14 C36 28 43 41 57 50 C54 35 48 22 39 14 Z" fill="url(#stripLotusGold)" fillOpacity="0.9" />
              <path d="M81 14 C84 28 77 41 63 50 C66 35 72 22 81 14 Z" fill="url(#stripLotusGold)" fillOpacity="0.9" />
              <path d="M21 26 C25 39 37 48 54 52 C44 40 33 30 21 26 Z" fill="url(#stripLotusGold)" fillOpacity="0.82" />
              <path d="M99 26 C95 39 83 48 66 52 C76 40 87 30 99 26 Z" fill="url(#stripLotusGold)" fillOpacity="0.82" />
              <path d="M10 41 C22 52 39 56 56 55 C42 49 25 43 10 41 Z" fill="url(#stripLotusGold)" fillOpacity="0.7" />
              <path d="M110 41 C98 52 81 56 64 55 C78 49 95 43 110 41 Z" fill="url(#stripLotusGold)" fillOpacity="0.7" />
            </svg>
          </div>
        </section>

        {/* ===================================================================
            5. CHAPTER-WISE LEARNING HEADER, SEARCH & FILTERS
            =================================================================== */}
        <section id="chapter-explorer" style={{ marginBottom: '2rem' }}>
          <div className="ag-lib-section-heading-wrap">
            <div className="ag-lib-ornate-title">
              <span className="ag-lib-ornate-line" aria-hidden="true" />
              <span style={{ color: '#C6A45C', fontSize: '0.78rem' }} aria-hidden="true">❖</span>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)',
                  margin: 0,
                  color: '#E7C981',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                Chapter-wise Learning
              </h2>
              <span style={{ color: '#C6A45C', fontSize: '0.78rem' }} aria-hidden="true">❖</span>
              <span className="ag-lib-ornate-line ag-lib-ornate-line-right" aria-hidden="true" />
            </div>
            <p style={{ margin: '0.28rem 0 0', fontSize: '0.84rem', color: '#A9A092' }}>
              Explore all {totalChapters} chapters of the {currentBook.title}
            </p>
          </div>

          <div className="ag-lib-controls-bar">
            <div className="ag-lib-filters-col">
              {/* Reading History Filter Pills */}
              <div className="ag-lib-filter-row">
                <span style={{ fontSize: '0.76rem', color: '#C6B8A3', fontWeight: 500, flexShrink: 0 }}>
                  Reading History:
                </span>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('all')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'all' ? 'active' : ''}`}
                >
                  All ({totalChapters})
                </button>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('read')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'read' ? 'active' : ''}`}
                >
                  Read ({completedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setReadingStatusFilter('remaining')}
                  className={`ag-lib-history-pill ${readingStatusFilter === 'remaining' ? 'active' : ''}`}
                >
                  Remaining ({remainingCount})
                </button>
              </div>

              {/* Thematic Filter Dropdown */}
              <div className="ag-lib-filter-row">
                <label
                  htmlFor="thematic-filter-select"
                  style={{ fontSize: '0.76rem', color: '#C6B8A3', fontWeight: 500, flexShrink: 0 }}
                >
                  Thematic Filter:
                </label>
                <div style={{ position: 'relative', display: 'inline-block', minWidth: '215px' }}>
                  <select
                    id="thematic-filter-select"
                    value={selectedTag}
                    onChange={(e) => setSelectedTag(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.36rem 2rem 0.36rem 0.85rem',
                      fontSize: '0.8rem',
                      borderRadius: '999px',
                      background: 'rgba(20, 16, 10, 0.95)',
                      border: '1px solid rgba(198, 164, 92, 0.3)',
                      color: selectedTag === 'all' ? '#F3EBDD' : '#E7C981',
                      cursor: 'pointer',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      outline: 'none',
                    }}
                  >
                    <option value="all" style={{ background: '#14110b', color: '#F3EBDD' }}>
                      All Themes ({currentBook.chapters.length})
                    </option>
                    {allBookTags.map((tag) => (
                      <option key={tag} value={tag} style={{ background: '#14110b', color: '#F3EBDD' }}>
                        {tag}
                      </option>
                    ))}
                  </select>
                  <span
                    style={{
                      position: 'absolute',
                      right: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      fontSize: '0.62rem',
                      color: '#D8BC7A',
                    }}
                  >
                    ▼
                  </span>
                </div>
                {selectedTag !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTag('all')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#A9A092',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      padding: '0.2rem 0.35rem',
                      textDecoration: 'underline',
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Search Input & View Mode Toggle */}
            <div className="ag-lib-search-right">
              <div style={{ position: 'relative', width: '250px', maxWidth: '100%', flex: '1 1 220px' }}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9E9382"
                  strokeWidth="2"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search chapters..."
                  aria-label="Search chapters"
                  style={{
                    borderRadius: '999px',
                    padding: '0.46rem 2rem 0.46rem 2.35rem',
                    fontSize: '0.82rem',
                    width: '100%',
                    boxSizing: 'border-box',
                    background: 'rgba(18, 14, 9, 0.95)',
                    border: '1px solid rgba(198, 164, 92, 0.28)',
                    color: '#F3EBDD',
                    outline: 'none',
                  }}
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: '#D8BC7A',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                    }}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '0.35rem 0.5rem',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: viewMode === 'grid' ? '2px solid #D8BC7A' : '2px solid transparent',
                    color: viewMode === 'grid' ? '#E7C981' : '#A9A092',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: viewMode === 'grid' ? 600 : 400,
                  }}
                >
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compact')}
                  style={{
                    padding: '0.35rem 0.5rem',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: viewMode === 'compact' ? '2px solid #D8BC7A' : '2px solid transparent',
                    color: viewMode === 'compact' ? '#E7C981' : '#A9A092',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: viewMode === 'compact' ? 600 : 400,
                  }}
                >
                  List
                </button>
              </div>
            </div>
          </div>

          {/* ===================================================================
              6A. 4-COLUMN CHAPTER GRID VIEW
              =================================================================== */}
          {viewMode === 'grid' && (
            <div className="ag-lib-cards-grid">
              {filteredChapters.map((chapter) => {
                const isCompleted = isAuthenticated && bookCompletedList.includes(chapter.id);
                return (
                  <div
                    key={chapter.id}
                    className={`ag-lib-card ${isCompleted ? 'completed' : ''}`}
                    onClick={() => handleOpenChapter(chapter)}
                  >
                    <div>
                      {/* Top Card Header: CHAPTER X OF Y + Status Pill */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.45rem',
                          marginBottom: '0.55rem',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.68rem',
                            letterSpacing: '0.07em',
                            textTransform: 'uppercase',
                            color: '#A9A092',
                            fontWeight: 600,
                          }}
                        >
                          CHAPTER {chapter.number} OF {totalChapters}
                        </span>

                        {isCompleted ? (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '0.14rem 0.5rem',
                              borderRadius: '999px',
                              background: 'rgba(94, 234, 212, 0.14)',
                              border: '1px solid rgba(94, 234, 212, 0.35)',
                              color: '#5eead4',
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            ✓ Read
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '0.14rem 0.5rem',
                              borderRadius: '999px',
                              background: 'rgba(198, 164, 92, 0.1)',
                              border: '1px solid rgba(198, 164, 92, 0.28)',
                              color: '#D8BC7A',
                              fontWeight: 500,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.24rem',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span style={{ fontSize: '0.65rem' }}>⏳</span>
                            <span>Remaining</span>
                          </span>
                        )}
                      </div>

                      {/* Sanskrit Title */}
                      <h3
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.16rem',
                          color: '#D8BC7A',
                          margin: '0 0 0.2rem',
                          lineHeight: 1.3,
                          fontWeight: 600,
                        }}
                      >
                        {chapter.sanskritTitle}
                      </h3>

                      {/* Transliteration */}
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontStyle: 'italic',
                          color: '#9E9382',
                          marginBottom: '0.42rem',
                        }}
                      >
                        {chapter.transliteration}
                      </div>

                      {/* English Title */}
                      <h4
                        style={{
                          fontSize: '0.88rem',
                          color: '#F3EBDD',
                          margin: '0 0 0.45rem',
                          fontWeight: 600,
                          lineHeight: 1.35,
                        }}
                      >
                        {chapter.englishTitle}
                      </h4>

                      {/* Clamped Summary */}
                      <p className="ag-lib-card-summary">{chapter.summary}</p>
                    </div>

                    <div>
                      {/* Tag Pills */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', marginBottom: '0.85rem' }}>
                        {chapter.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            style={{
                              fontSize: '0.67rem',
                              padding: '0.16rem 0.45rem',
                              borderRadius: '4px',
                              background: 'rgba(26, 21, 13, 0.9)',
                              border: '1px solid rgba(198, 164, 92, 0.26)',
                              color: '#D8BC7A',
                              fontWeight: 500,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Bottom Two-Button Row */}
                      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenChapter(chapter);
                          }}
                          style={{
                            flex: 1,
                            minHeight: '34px',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid rgba(198, 164, 92, 0.36)',
                            background: 'rgba(198, 164, 92, 0.1)',
                            color: '#E7C981',
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            letterSpacing: '0.03em',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.3rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span>READ SHLOKA</span>
                          <span style={{ fontSize: '0.7rem' }}>⌄</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleCompleted(chapter.id);
                          }}
                          style={{
                            minHeight: '34px',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: isCompleted
                              ? '1px solid rgba(94, 234, 212, 0.45)'
                              : '1px solid rgba(198, 164, 92, 0.22)',
                            background: isCompleted ? 'rgba(94, 234, 212, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                            color: isCompleted ? '#5eead4' : '#B8AE9E',
                            fontSize: '0.74rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                          title={isAuthenticated ? (isCompleted ? 'Mark chapter as unread (remaining)' : 'Mark chapter as read') : 'Sign in to record read chapter'}
                        >
                          {isCompleted ? '✓ Read' : 'Mark Read'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* ===================================================================
              6B. CHAPTER COMPACT LIST VIEW
              =================================================================== */}
          {viewMode === 'compact' && (
            <div
              style={{
                background: 'rgba(20, 17, 11, 0.75)',
                border: '1px solid rgba(198, 164, 92, 0.18)',
                borderRadius: '10px',
                overflow: 'hidden',
              }}
            >
              {filteredChapters.map((chapter, idx) => {
                const isCompleted = bookCompletedList.includes(chapter.id);
                return (
                  <div
                    key={chapter.id}
                    onClick={() => handleOpenChapter(chapter)}
                    className="library-compact-item"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1.25rem',
                      borderBottom:
                        idx === filteredChapters.length - 1 ? 'none' : '1px solid rgba(198, 164, 92, 0.12)',
                      background: isCompleted ? 'rgba(94, 234, 212, 0.03)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(198, 164, 92, 0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isCompleted ? 'rgba(94, 234, 212, 0.03)' : 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: isCompleted ? '#5eead4' : 'var(--gold-radiance)',
                          minWidth: '2.2rem',
                        }}
                      >
                        Ch {chapter.number}
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, color: '#F3EBDD' }}>
                            {chapter.sanskritTitle}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#A9A092', fontStyle: 'italic', fontWeight: 400 }}>
                            ({chapter.transliteration})
                          </span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--gold-radiance)', fontWeight: 500 }}>
                          {chapter.englishTitle}
                        </div>
                      </div>
                    </div>

                    <div className="library-compact-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {chapter.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: '0.7rem',
                              padding: '0.12rem 0.45rem',
                              borderRadius: '4px',
                              background: 'rgba(198, 164, 92, 0.06)',
                              border: '1px solid rgba(198, 164, 92, 0.15)',
                              color: '#A9A092',
                              fontWeight: 500,
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* Status indicator badge */}
                      {isCompleted ? (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '9999px',
                            background: 'rgba(94, 234, 212, 0.15)',
                            border: '1px solid rgba(94, 234, 212, 0.35)',
                            color: '#5eead4',
                            fontWeight: 500,
                          }}
                        >
                          ✓ Read
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '9999px',
                            background: 'rgba(245, 158, 11, 0.1)',
                            border: '1px solid rgba(245, 158, 11, 0.25)',
                            color: '#fcd34d',
                            fontWeight: 500,
                          }}
                        >
                          ⏳ Remaining
                        </span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCompleted(chapter.id);
                        }}
                        style={{
                          background: 'transparent',
                          border: isCompleted ? '1px solid rgba(94, 234, 212, 0.35)' : '1px solid rgba(198, 164, 92, 0.2)',
                          borderRadius: '5px',
                          color: isCompleted ? '#5eead4' : '#A9A092',
                          fontSize: '0.76rem',
                          padding: '0.22rem 0.55rem',
                          cursor: 'pointer',
                          fontWeight: 500,
                          minHeight: '28px',
                        }}
                        title={isCompleted ? 'Mark as unread (remaining)' : 'Mark as read'}
                      >
                        {isCompleted ? 'Unmark' : 'Done'}
                      </button>

                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: 'var(--gold-radiance)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                        }}
                      >
                        Read ↗
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ===================================================================
          7. CHAPTER DETAIL READER OVERLAY MODAL (PROPER STICKY HEADER FORMAT)
          =================================================================== */}
      {activeModalChapter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Chapter ${activeModalChapter.number}: ${activeModalChapter.englishTitle}`}
          className="library-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModalChapter(null);
          }}
        >
          <div
            className="library-modal-dialog"
            style={{
              background: '#120F0A',
              border: '1px solid rgba(198, 164, 92, 0.4)',
              borderRadius: '16px',
              maxWidth: '920px',
              width: '100%',
              maxHeight: 'calc(100vh - 2.5rem)',
              height: '100%',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.9)',
              position: 'relative',
              margin: 'auto',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            {/* ---------------------------------------------------------------
                RESPONSIVE READING TOOLBAR (TEXT ONLY - CLEAN & ACCESSIBLE)
                --------------------------------------------------------------- */}
            <header
              className="library-modal-header"
              style={{
                flexShrink: 0,
                position: 'relative',
                top: 0,
                zIndex: 20,
                background: 'rgba(18, 15, 10, 0.98)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(198, 164, 92, 0.25)',
                padding: '0.85rem 1.35rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                boxSizing: 'border-box',
              }}
            >
              {/* Top Row: Scripture Breadcrumb & Quick Controls */}
              <div
                className="library-modal-header-top"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  width: '100%',
                }}
              >
                {/* Left: Breadcrumb & Chapter Status (Text Only) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', flexWrap: 'wrap' }}>
                  <span style={{ color: '#A9A092', fontWeight: 500 }}>{currentBook.title}</span>
                  <span style={{ color: 'rgba(198, 164, 92, 0.4)' }}>›</span>
                  <span style={{ color: 'var(--gold-radiance)', fontWeight: 600 }}>
                    Chapter {activeModalChapter.number} of {totalChapters}
                  </span>
                  {isAuthenticated && (
                    bookCompletedList.includes(activeModalChapter.id) ? (
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: 'rgba(94, 234, 212, 0.15)',
                          border: '1px solid rgba(94, 234, 212, 0.4)',
                          color: '#5eead4',
                          fontWeight: 600,
                        }}
                      >
                        Read
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: 'rgba(245, 158, 11, 0.12)',
                          border: '1px solid rgba(245, 158, 11, 0.35)',
                          color: '#fcd34d',
                          fontWeight: 600,
                        }}
                      >
                        Remaining
                      </span>
                    )
                  )}
                </div>

                {/* Right: Actions (Font Scaler, Audio Icon, Bookmark, Close Icon) */}
                <div className="library-modal-toolbar" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {/* Font Size Scaler */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(198, 164, 92, 0.25)',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setFontSizeScale((prev) => Math.max(0.8, Number((prev - 0.1).toFixed(2))))}
                      disabled={fontSizeScale <= 0.8}
                      aria-label="Decrease reading text size"
                      style={{
                        padding: '0.3rem 0.55rem',
                        background: 'transparent',
                        border: 'none',
                        color: fontSizeScale <= 0.8 ? 'rgba(169, 160, 146, 0.4)' : '#D8BC7A',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: fontSizeScale <= 0.8 ? 'not-allowed' : 'pointer',
                      }}
                      title="Smaller Text"
                    >
                      A−
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSizeScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(2))))}
                      disabled={fontSizeScale >= 1.4}
                      aria-label="Increase reading text size"
                      style={{
                        padding: '0.3rem 0.55rem',
                        background: 'transparent',
                        border: 'none',
                        color: fontSizeScale >= 1.4 ? 'rgba(169, 160, 146, 0.4)' : '#D8BC7A',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: fontSizeScale >= 1.4 ? 'not-allowed' : 'pointer',
                        borderLeft: '1px solid rgba(198, 164, 92, 0.2)',
                      }}
                      title="Larger Text"
                    >
                      A+
                    </button>
                  </div>

                  {/* Audio Recite Shloka Speaker Icon Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleRecitation(activeModalChapter)}
                    aria-label={isReciting ? 'Stop recitation' : 'Recite Sanskrit verse'}
                    style={{
                      padding: '0.3rem 0.55rem',
                      borderRadius: '6px',
                      background: isReciting ? 'rgba(198, 164, 92, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                      border: isReciting ? '1px solid rgba(216, 188, 122, 0.65)' : '1px solid rgba(198, 164, 92, 0.3)',
                      color: isReciting ? 'var(--gold-radiance)' : '#F3EBDD',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                    title={isReciting ? 'Stop audio recitation' : 'Audio recitation of Sanskrit verse'}
                  >
                    {isReciting ? (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="22" y1="9" x2="16" y2="15" />
                        <line x1="16" y1="9" x2="22" y2="15" />
                      </svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    )}
                  </button>

                  {/* Bookmark / Mark Complete */}
                  <button
                    type="button"
                    onClick={() => handleToggleCompleted(activeModalChapter.id)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '6px',
                      background: isAuthenticated && bookCompletedList.includes(activeModalChapter.id)
                        ? 'rgba(94, 234, 212, 0.18)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: isAuthenticated && bookCompletedList.includes(activeModalChapter.id)
                        ? '1px solid rgba(94, 234, 212, 0.45)'
                        : '1px solid rgba(198, 164, 92, 0.3)',
                      color: isAuthenticated && bookCompletedList.includes(activeModalChapter.id) ? '#5eead4' : '#F3EBDD',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                    title={isAuthenticated ? "Toggle completion status" : "Sign in to save progress"}
                  >
                    {isAuthenticated && bookCompletedList.includes(activeModalChapter.id) ? 'Completed' : 'Mark Read'}
                  </button>

                  {/* Modal Close Button (× Icon) */}
                  <button
                    type="button"
                    onClick={() => setActiveModalChapter(null)}
                    aria-label="Close"
                    style={{
                      padding: '0.26rem 0.58rem',
                      borderRadius: '6px',
                      background: 'rgba(198, 164, 92, 0.14)',
                      border: '1px solid rgba(198, 164, 92, 0.42)',
                      color: 'var(--gold-radiance)',
                      fontSize: '1.1rem',
                      lineHeight: 1,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                    title="Close (Press Escape)"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Bottom Header Bar: Chapter Stepper Navigation (Text Only) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(198, 164, 92, 0.12)',
                  paddingTop: '0.45rem',
                  gap: '0.5rem',
                  flexWrap: 'nowrap',
                  width: '100%',
                }}
              >
                <button
                  onClick={handlePrevChapter}
                  disabled={currentChapterIdx <= 0}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: 'transparent',
                    border: 'none',
                    color: currentChapterIdx <= 0 ? 'rgba(154, 144, 120, 0.35)' : 'var(--gold-radiance)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: currentChapterIdx <= 0 ? 'not-allowed' : 'pointer',
                    padding: '0.25rem 0.5rem',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Prev
                </button>

                {/* Chapter Quick Jump Selector */}
                <select
                  value={activeModalChapter.id}
                  onChange={(e) => {
                    const ch = currentBook.chapters.find((c) => c.id === e.target.value);
                    if (ch) handleOpenChapter(ch);
                  }}
                  style={{
                    background: 'rgba(26, 22, 14, 0.95)',
                    border: '1px solid rgba(198, 164, 92, 0.3)',
                    color: '#F3EBDD',
                    fontSize: '0.82rem',
                    borderRadius: '6px',
                    padding: '0.3rem 0.65rem',
                    outline: 'none',
                    maxWidth: '380px',
                    minWidth: 0,
                    flex: '1 1 auto',
                  }}
                >
                  {currentBook.chapters.map((c) => (
                    <option key={c.id} value={c.id} style={{ background: '#120F0A', color: '#F3EBDD' }}>
                      Chapter {c.number}: {c.englishTitle}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleNextChapter}
                  disabled={currentChapterIdx >= currentBook.chapters.length - 1}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: 'transparent',
                    border: 'none',
                    color:
                      currentChapterIdx >= currentBook.chapters.length - 1
                        ? 'rgba(154, 144, 120, 0.35)'
                        : 'var(--gold-radiance)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: currentChapterIdx >= currentBook.chapters.length - 1 ? 'not-allowed' : 'pointer',
                    padding: '0.25rem 0.5rem',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Next
                </button>
              </div>
            </header>

            {/* ---------------------------------------------------------------
                MODAL SCROLLABLE CONTENT BODY (VERTICAL SCROLLING GUARANTEED)
                --------------------------------------------------------------- */}
            <div
              className="library-modal-body"
              style={{
                flex: '1 1 auto',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                overscrollBehaviorY: 'contain',
                padding: '2rem 2.25rem 3rem',
                fontSize: '1rem',
                boxSizing: 'border-box',
                '--lib-font-scale': fontSizeScale,
              } as React.CSSProperties}
            >
              {/* Chapter Main Title presentation */}
              <div style={{ marginBottom: '2rem' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--gold-sacred)',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                  }}
                >
                  CHAPTER {activeModalChapter.number} OF {currentBook.chapters.length} · {currentBook.title.toUpperCase()}
                </div>

                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)',
                    color: 'var(--gold-radiance)',
                    margin: '0 0 0.3rem',
                    fontWeight: 700,
                  }}
                >
                  {activeModalChapter.sanskritTitle}
                </h2>

                <div
                  style={{
                    fontSize: '1rem',
                    fontStyle: 'italic',
                    color: '#A9A092',
                    marginBottom: '0.75rem',
                  }}
                >
                  {activeModalChapter.transliteration}
                </div>

                <div
                  style={{
                    fontSize: '1.25rem',
                    color: '#F3EBDD',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    marginBottom: '1rem',
                  }}
                >
                  {activeModalChapter.englishTitle}
                </div>

                {/* Thematic Tags in Modal */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {activeModalChapter.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '4px',
                        background: 'rgba(198, 164, 92, 0.08)',
                        border: '1px solid rgba(198, 164, 92, 0.22)',
                        color: 'var(--gold-radiance)',
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Section 1: Key Shloka Sanskrit Card */}
              <div style={{ marginBottom: '2.25rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.78rem',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#A9A092',
                      fontWeight: 700,
                    }}
                  >
                    KEY VERSE (SANSKRIT & TRANSLITERATION)
                  </span>
                </div>

                <div
                  className="library-shloka-box"
                  style={{
                    background: 'rgba(26, 22, 14, 0.85)',
                    border: '1px solid rgba(198, 164, 92, 0.25)',
                    borderRadius: '10px',
                    padding: '1.75rem',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {activeModalChapter.keyShloka.speaker && (
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        color: '#A9A092',
                        fontSize: 'calc(1rem * var(--lib-font-scale, 1))',
                        marginBottom: '0.65rem',
                        fontWeight: 600,
                      }}
                    >
                      {activeModalChapter.keyShloka.speaker}
                    </div>
                  )}

                  <div
                    className="library-shloka-sanskrit"
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'calc(1.45rem * var(--lib-font-scale, 1))',
                      lineHeight: 1.65,
                      color: 'var(--gold-radiance)',
                      whiteSpace: 'pre-line',
                      marginBottom: '0.9rem',
                    }}
                  >
                    {activeModalChapter.keyShloka.sanskrit}
                  </div>

                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 'calc(0.92rem * var(--lib-font-scale, 1))',
                      fontStyle: 'italic',
                      color: '#d4ccb8',
                      whiteSpace: 'pre-line',
                      marginBottom: '1.25rem',
                    }}
                  >
                    {activeModalChapter.keyShloka.transliteration}
                  </div>

                  {/* Verbatim English Translation */}
                  <div
                    style={{
                      fontSize: 'calc(1.02rem * var(--lib-font-scale, 1))',
                      lineHeight: 1.65,
                      color: '#F3EBDD',
                      borderTop: '1px solid rgba(198, 164, 92, 0.15)',
                      paddingTop: '1rem',
                      fontStyle: 'italic',
                    }}
                  >
                    &ldquo;{activeModalChapter.keyShloka.translation}&rdquo;
                  </div>

                  {/* Word-by-Word Meaning Chips */}
                  {activeModalChapter.keyShloka.wordBreakdown && (
                    <div
                      style={{
                        marginTop: '1.25rem',
                        paddingTop: '1rem',
                        borderTop: '1px solid rgba(198, 164, 92, 0.12)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#A9A092',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          marginBottom: '0.5rem',
                        }}
                      >
                        Word-by-Word Meaning:
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {activeModalChapter.keyShloka.wordBreakdown.map((w, i) => (
                          <span
                            key={i}
                            style={{
                              fontSize: 'calc(0.8rem * var(--lib-font-scale, 1))',
                              background: 'rgba(18, 16, 12, 0.8)',
                              padding: '0.3rem 0.6rem',
                              borderRadius: '4px',
                              border: '1px solid rgba(198, 164, 92, 0.2)',
                            }}
                          >
                            <strong style={{ color: 'var(--gold-radiance)' }}>{w.sanskrit}</strong>: {w.meaning}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 2: Key Lesson (Illuminated Golden Box) */}
              <div style={{ marginBottom: '2.25rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#A9A092',
                    fontWeight: 700,
                    marginBottom: '0.65rem',
                  }}
                >
                  KEY LESSON
                </div>

                <div
                  style={{
                    background: 'rgba(198, 164, 92, 0.08)',
                    border: '1px solid rgba(198, 164, 92, 0.35)',
                    borderLeft: '5px solid #C6A45C',
                    borderRadius: '8px',
                    padding: '1.4rem 1.6rem',
                    fontSize: 'calc(1.1rem * var(--lib-font-scale, 1))',
                    fontStyle: 'italic',
                    lineHeight: 1.65,
                    color: 'var(--gold-radiance)',
                  }}
                >
                  {activeModalChapter.coreLesson}
                </div>
              </div>

              {/* Section 3: Real-Life Example */}
              <div style={{ marginBottom: '2.5rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#A9A092',
                    fontWeight: 700,
                    marginBottom: '0.65rem',
                  }}
                >
                  REAL-LIFE EXAMPLE
                </div>

                <p
                  style={{
                    fontSize: 'calc(1rem * var(--lib-font-scale, 1))',
                    lineHeight: 1.7,
                    color: 'rgba(237, 232, 213, 0.9)',
                    margin: 0,
                  }}
                >
                  {activeModalChapter.modernConnection}
                </p>
              </div>

              {/* Section 4: Modal Bottom Action Bridge */}
              <div
                className="library-modal-bottom-actions"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderTop: '1px solid rgba(198, 164, 92, 0.18)',
                  paddingTop: '1.75rem',
                }}
              >
                <a
                  href={activeModalChapter.onlineReadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '0.7rem 1.3rem',
                    borderRadius: '6px',
                    background: 'transparent',
                    border: '1px solid rgba(94, 234, 212, 0.45)',
                    color: '#5eead4',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  Read Full Chapter Online ↗
                </a>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link
                    href={`/wisdom?query=${encodeURIComponent(
                      `${currentBook.title} Chapter ${activeModalChapter.number}: ${activeModalChapter.englishTitle} - ${activeModalChapter.coreLesson}`
                    )}`}
                    className="btn-sacred"
                    style={{
                      padding: '0.7rem 1.4rem',
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Ask Sage About This Shloka
                  </Link>

                  <Link
                    href="/quizzes"
                    className="btn-outline-sacred"
                    style={{
                      padding: '0.7rem 1.2rem',
                      fontSize: '0.88rem',
                      textDecoration: 'none',
                    }}
                  >
                    Take Quiz
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth prompt modal when guest tries to mark reading history */}
      {authPromptOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setAuthPromptOpen(false)}
        >
          <div
            className="library-auth-prompt-card"
            style={{
              background: 'linear-gradient(135deg, rgba(33, 29, 18, 0.98) 0%, rgba(18, 15, 10, 0.98) 100%)',
              border: '1px solid rgba(198, 164, 92, 0.45)',
              borderRadius: '16px',
              padding: '2.25rem',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 12px 48px rgba(0, 0, 0, 0.8), 0 0 30px rgba(198, 164, 92, 0.2)',
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🪔</div>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.45rem',
                color: 'var(--gold-radiance)',
                margin: '0 0 0.5rem',
                fontWeight: 700,
              }}
            >
              Seeker Account Required
            </h3>
            <p
              style={{
                fontSize: '0.92rem',
                lineHeight: 1.6,
                color: 'rgba(237, 232, 213, 0.85)',
                marginBottom: '1.75rem',
              }}
            >
              Reading history and chapter completion belong specifically to your personal seeker profile so your progress is never lost or mixed with other learners. Please sign in to record your sadhana.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href="/login"
                className="btn-sacred"
                style={{
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Sign In Now
              </Link>
              <button
                onClick={() => setAuthPromptOpen(false)}
                className="btn-outline-sacred"
                style={{
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.9rem',
                }}
              >
                Continue as Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
