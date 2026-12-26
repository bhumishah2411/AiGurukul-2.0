'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import { RotateCcw, Play, Settings } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { apiClient } from '../../lib/api';
import { useLanguage } from '../../lib/language';
import { SITE_I18N } from '../../lib/i18n';

// ---------------------------------------------------------------------------
// TYPES & DATA DEFINITIONS
// ---------------------------------------------------------------------------

type GameCategory = 'ramayana' | 'mahabharata' | 'ayurveda' | 'temples' | 'culture';

interface LevelData {
  id: number;
  name: string;
  title: string;
  image: string;
  cartoon?: string;
  answer: string;
  aliases: string[];
  hints: string[];
  loreQuote: string;
}

interface ShopItem {
  id: string;
  name: string;
  category: 'Jewelry' | 'Weapon' | 'Relic' | 'Decoration' | 'Accessory';
  price: number;
  forCategory: GameCategory[];
  icon: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  description: string;
  benefit: string;
}

const GAME_CATEGORY_ICONS: Record<GameCategory, string> = {
  ramayana: '/icons/game-ramayana.png',
  mahabharata: '/icons/game-mahabharata.png',
  ayurveda: '/icons/game-ayurveda.png',
  temples: '/icons/game-temples.png',
  culture: '/icons/game-culture.png',
};

const CATEGORIES: { id: GameCategory; name: string; subtitle: string; icon: string; bannerColor: string }[] = [
  { id: 'ramayana', name: 'RAMAYANA', subtitle: 'The Journey of Rama', icon: '🏹', bannerColor: '#C6A45C' },
  { id: 'mahabharata', name: 'MAHABHARATA', subtitle: 'The Great Epic of India', icon: '🦚', bannerColor: '#3b82f6' },
  { id: 'ayurveda', name: 'AYURVEDA', subtitle: 'Ancient science of life', icon: '🌿', bannerColor: '#10b981' },
  { id: 'temples', name: 'DIVINE TEMPLES', subtitle: 'Architectural Wonders', icon: '🕉️', bannerColor: '#a855f7' },
  { id: 'culture', name: 'INDIAN CULTURE', subtitle: 'Arts, Dance, Music & Heritage', icon: '🪔', bannerColor: '#f97316' },
];

function formatRealmTitle(name: string): string {
  return name
    .toLowerCase()
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

const CATEGORY_LEVELS: Record<GameCategory, LevelData[]> = {
  ramayana: [
    {
      id: 1,
      name: 'Rama',
      title: 'Maryada Purushottam',
      image: '/game/ramayan/Ramayan/1) rama.webp',
      answer: 'rama',
      aliases: ['ram', 'rama', 'lord rama', 'shree ram', 'shri ram', 'sri rama', 'maryada purushottam'],
      hints: [
        'He is the central hero of an ancient Indian epic.',
        'He was born in the kingdom of Ayodhya.',
        'His father was King Dasharatha.',
        'He was the eldest among his brothers.',
        'He won a famous bow contest.',
        'He married Princess Sita.',
        'He spent 14 years in exile.',
        'He defeated the king of Lanka.',
        'He is known for truth, courage, and righteousness.',
        'He is the seventh avatar of Lord Vishnu.',
      ],
      loreQuote: 'Ramo Vigrahavan Dharmah — Rama is the living embodiment of righteousness.',
    },
    {
      id: 2,
      name: 'Hanuman',
      title: 'Sankat Mochan & Mahavira',
      image: '/game/ramayan/Ramayan/2) hanuman.webp',
      answer: 'hanuman',
      aliases: ['hanuman', 'hanumana', 'maruti', 'bajrangbali', 'anjaneya', 'pavanputra', 'lord hanuman'],
      hints: [
        'He is known for extraordinary strength.',
        'He is a devoted follower of Lord Rama.',
        'He belongs to the Vanara army.',
        'His father is associated with the wind.',
        'He could fly across the ocean.',
        'He searched for Sita in Lanka.',
        'He carried an entire mountain to save Lakshmana.',
        'He burned parts of Lanka with his tail.',
        'He is also called Bajrangbali.',
        'He is the mighty son of Vayu.',
      ],
      loreQuote: 'Manojavam Maruta Tulya Vegam — Swift as thought and mighty as the cosmic wind.',
    },
    {
      id: 3,
      name: 'Sita',
      title: 'Daughter of Mother Earth',
      image: '/game/ramayan/Ramayan/3) sita.webp',
      answer: 'sita',
      aliases: ['sita', 'seeta', 'janaki', 'vaidehi', 'goddess sita', 'ma sita', 'maa sita'],
      hints: [
        'She is known for her purity and devotion.',
        'She was raised by a king of Mithila.',
        'She is the wife of Lord Rama.',
        'She is also called Janaki.',
        'She accompanied Rama into the forest.',
        'She was abducted by the king of Lanka.',
        'She spent time in Ashoka Vatika.',
        'Hanuman found her in Lanka.',
        'She is considered an incarnation of Goddess Lakshmi.',
        'She is the princess who became Queen of Ayodhya.',
      ],
      loreQuote: 'Her devotion is an ocean of silence, purity, and spiritual strength.',
    },
    {
      id: 4,
      name: 'Ravana',
      title: 'Ten-Headed King of Lanka',
      image: '/game/ramayan/Ramayan/4) ravana.webp',
      answer: 'ravana',
      aliases: ['ravana', 'ravan', 'dashanana', 'lankapati', 'king ravana'],
      hints: [
        'He ruled a magnificent golden kingdom.',
        'He was a powerful and learned ruler.',
        'He was a great devotee of Lord Shiva.',
        'He was the brother of Kumbhakarna.',
        'His sister was Shurpanakha.',
        'He abducted Princess Sita.',
        'He had ten heads.',
        'He ruled the island kingdom of Lanka.',
        'He was defeated by Lord Rama.',
        'He is famously known as Dashanana.',
      ],
      loreQuote: 'Knowledge without humility and ethics becomes the instrument of one’s own ruin.',
    },
    {
      id: 5,
      name: 'Lakshmana',
      title: 'The Inseparable Brother',
      image: '/game/ramayan/Ramayan/5) lakshmana.webp',
      answer: 'lakshmana',
      aliases: ['lakshman', 'lakshmana', 'laxman', 'saumitra'],
      hints: [
        'He was a prince of Ayodhya.',
        'He was extremely loyal to his elder brother.',
        'His mother was Queen Sumitra.',
        'He was the younger brother of Rama.',
        'He accompanied Rama during his exile.',
        'He helped protect Sita in the forest.',
        'He fought against Meghnad.',
        'He was seriously injured during the war in Lanka.',
        'Hanuman brought Sanjeevani to save him.',
        'He is known as Rama\'s devoted younger brother.',
      ],
      loreQuote: 'Duty to an elder brother is the highest path of dharma.',
    },
    {
      id: 6,
      name: 'Ayodhya',
      title: 'Sacred Capital of Kosala',
      image: '/game/ramayan/Ramayan/6) ayodhya.webp',
      answer: 'ayodhya',
      aliases: ['ayodhya', 'ayodhya city', 'ram mandir', 'ram janmabhoomi', 'saket', 'kosala'],
      hints: [
        'It is an ancient city in India.',
        'It was ruled by the Ikshvaku dynasty.',
        'King Dasharatha ruled this kingdom.',
        'It was the birthplace of Lord Rama.',
        'It was the home of Rama and his brothers.',
        'Kaikeyi\'s two boons changed its royal future.',
        'Rama left this place for 14 years.',
        'Bharata ruled the kingdom in Rama\'s absence.',
        'It is associated with the Sarayu River.',
        'It is known as Lord Rama\'s birthplace.',
      ],
      loreQuote: 'Where dharma reigns on the banks of the Sarayu, even the earth shines like heaven.',
    },
    {
      id: 7,
      name: 'Bharata',
      title: 'The Paduka Sovereign',
      image: '/game/ramayan/Ramayan/7) bharata.webp',
      answer: 'bharata',
      aliases: ['bharat', 'bharata', 'prince bharata'],
      hints: [
        'He was a prince of Ayodhya.',
        'His mother was Queen Kaikeyi.',
        'He was one of Dasharatha\'s four sons.',
        'He deeply respected his elder brother.',
        'He was away from Ayodhya when Rama went into exile.',
        'He refused to take the throne permanently.',
        'He went to the forest to bring his brother back.',
        'He placed Rama\'s sandals on the throne.',
        'He governed Ayodhya during Rama\'s absence.',
        'He is the brother who ruled using Rama\'s Padukas.',
      ],
      loreQuote: 'True royalty is renunciation of personal ego in service of dharma.',
    },
    {
      id: 8,
      name: 'Jatayu',
      title: 'The Valiant Divine Eagle',
      image: '/game/ramayan/Ramayan/8) Jatayu.webp',
      answer: 'jatayu',
      aliases: ['jatayu', 'king jatayu'],
      hints: [
        'He was a noble bird.',
        'He was a close friend of King Dasharatha.',
        'He was known for his bravery.',
        'He witnessed Sita being taken away.',
        'He tried to stop a powerful flying chariot.',
        'He fought the king of Lanka in the sky.',
        'He lost his wings during the battle.',
        'He informed Rama about Sita\'s abduction.',
        'Rama performed his final rites.',
        'He was the brave vulture who sacrificed his life for Sita.',
      ],
      loreQuote: 'Valor is not in knowing you will win, but in fighting for what is right until the end.',
    },
    {
      id: 9,
      name: 'Lava and Kusha',
      title: 'Twin Princes of Ayodhya',
      image: '/game/ramayan/Ramayan/9) luva kusha.webp',
      answer: 'lava and kusha',
      aliases: ['lava and kusha', 'luv kush', 'luv and kush', 'lava kusha', 'luva kusha', 'lava', 'kusha', 'luv', 'kush'],
      hints: [
        'They were raised in a forest hermitage.',
        'Their mother was a princess of Mithila.',
        'They were trained by a great sage.',
        'They were skilled in archery.',
        'They learned the story of the Ramayana.',
        'They grew up away from the royal palace.',
        'They were twin brothers.',
        'They were sons of Lord Rama.',
        'Their mother was Sita.',
        'They are known as the twin princes of Ayodhya.',
      ],
      loreQuote: 'Raised in Valmiki’s hermitage, their voices carried the immortal song of dharma.',
    },
    {
      id: 10,
      name: 'Mandodari',
      title: 'Wise Queen of Lanka',
      image: '/game/ramayan/Ramayan/10) mandodari.webp',
      answer: 'mandodari',
      aliases: ['mandodari', 'queen mandodari'],
      hints: [
        'She was known for her wisdom.',
        'She was a queen of Lanka.',
        'She was the wife of a powerful king.',
        'She belonged to a family of Asuras.',
        'She was the mother of Meghnad.',
        'She was known for her intelligence and virtue.',
        'She warned her husband against his wrongdoing.',
        'She disapproved of Sita\'s abduction.',
        'Her husband was Ravana.',
        'She was the chief queen of Lanka.',
      ],
      loreQuote: 'Wisdom speaks with fearless clarity even in the corridors of pride.',
    },
    {
      id: 11,
      name: 'Shurpanakha',
      title: 'Sister of Lanka’s Sovereign',
      image: '/game/ramayan/Ramayan/11) surpankha.webp',
      answer: 'shurpanakha',
      aliases: ['shurpanakha', 'surpanakha', 'surpankha', 'shurpankha'],
      hints: [
        'She belonged to the Rakshasa family.',
        'She was known for her fierce nature.',
        'She was the sister of a powerful Lankan king.',
        'Her brothers included Ravana and Kumbhakarna.',
        'She encountered Rama and Lakshmana in the forest.',
        'She expressed her desire to marry Rama.',
        'She approached Lakshmana after Rama refused her.',
        'Her nose was cut by Lakshmana.',
        'She complained to her brother about the incident.',
        'Her actions played a role in Sita\'s abduction.',
      ],
      loreQuote: 'Unchecked passion and wrath become sparks that ignite great storms.',
    },
    {
      id: 12,
      name: 'Kumbhakarna',
      title: 'The Sleeping Titan',
      image: '/game/ramayan/Ramayan/12)KUMBHAKARNA (Sleeping giant).webp',
      answer: 'kumbhakarna',
      aliases: ['kumbhakarna', 'kumbhkaran', 'kumbhakaran'],
      hints: [
        'He belonged to the Rakshasa family.',
        'He was known for his enormous size.',
        'He was a powerful warrior.',
        'He was the brother of Ravana.',
        'He was also the brother of Vibhishana.',
        'He was famous for sleeping for long periods.',
        'He was awakened during the Lanka war.',
        'He fought against Rama\'s army.',
        'He was defeated by Lord Rama.',
        'He is the giant brother of Ravana.',
      ],
      loreQuote: 'Loyalty misdirected against dharma leads to tragedy.',
    },
    {
      id: 13,
      name: 'Meghnad',
      title: 'Indrajit, Conqueror of Heaven',
      image: '/game/ramayan/Ramayan/13)Meghnad Indrajit.webp',
      answer: 'meghnad',
      aliases: ['meghnad', 'meghnada', 'meghnath', 'indrajit', 'indrajeet'],
      hints: [
        'He was a powerful warrior of Lanka.',
        'He was the son of a mighty king.',
        'His mother was Mandodari.',
        'He was skilled in magical warfare.',
        'He could use powerful divine weapons.',
        'He was also called Indrajit.',
        'He defeated Indra, the king of gods.',
        'He used the Nagapasha against Rama and Lakshmana.',
        'He fought against Lakshmana in the Lanka war.',
        'He was Ravana\'s mighty son.',
      ],
      loreQuote: 'Even supreme mystical power cannot withstand pure righteousness.',
    },
    {
      id: 14,
      name: 'Vali',
      title: 'Mighty King of Kishkindha',
      image: '/game/ramayan/Ramayan/14)Vali.webp',
      answer: 'vali',
      aliases: ['vali', 'bali', 'king vali', 'king bali'],
      hints: [
        'He was a powerful Vanara king.',
        'He ruled a kingdom of monkeys.',
        'He was known for extraordinary strength.',
        'His brother was Sugriva.',
        'He had a son named Angada.',
        'He had a conflict with his younger brother.',
        'Rama promised to help Sugriva.',
        'He fought Sugriva in a battle.',
        'He was struck by Rama\'s arrow.',
        'He was the mighty king of Kishkindha before Sugriva.',
      ],
      loreQuote: 'Strength without fairness fractures kinship and invites ruin.',
    },
    {
      id: 15,
      name: 'Janak Raja',
      title: 'Philosopher King of Mithila',
      image: '/game/ramayan/Ramayan/15)King Janaka.webp',
      answer: 'janak raja',
      aliases: ['janak raja', 'janaka', 'king janaka', 'raja janak', 'janak', 'king janak'],
      hints: [
        'He was a wise and respected ruler.',
        'He ruled the kingdom of Mithila.',
        'He was known for his spiritual knowledge.',
        'He found a baby while ploughing a field.',
        'He raised that child as his own daughter.',
        'He organized a special bow contest.',
        'He set a condition for his daughter\'s marriage.',
        'Lord Rama broke the great bow at his court.',
        'His daughter was Sita.',
        'He is also known as King Janaka.',
      ],
      loreQuote: 'True detachment flourishes even amidst a royal crown.',
    },
    {
      id: 16,
      name: 'Shatrughna',
      title: 'Destroyer of Enemies',
      image: '/game/ramayan/Ramayan/16)Shatrughna – Rama_s Youngest Brother.webp',
      answer: 'shatrughna',
      aliases: ['shatrughna', 'shatrughan', 'satrughna'],
      hints: [
        'He was a prince of Ayodhya.',
        'He was one of four royal brothers.',
        'His mother was Queen Sumitra.',
        'He was the youngest among the four brothers.',
        'He was especially close to Bharata.',
        'He was known for his loyalty and bravery.',
        'He supported Bharata during Rama\'s exile.',
        'He later defeated Lavanasura.',
        'He ruled over the kingdom of Mathura.',
        'His name means the destroyer of enemies.',
      ],
      loreQuote: 'Quiet devotion to duty makes the youngest pillar as steadfast as the eldest.',
    },
    {
      id: 17,
      name: 'Pushpak',
      title: 'Celestial Flying Chariot',
      image: '/game/ramayan/Ramayan/17) pushpak.webp',
      answer: 'pushpak',
      aliases: ['pushpak', 'pushpaka', 'pushpak vimana', 'pushpaka vimana', 'vimana'],
      hints: [
        'It was not an ordinary vehicle.',
        'It could travel through the sky.',
        'It was beautifully decorated.',
        'It was originally associated with Kubera.',
        'It was taken by a powerful king of Lanka.',
        'It could carry many passengers.',
        'It was used during the return journey from Lanka.',
        'Rama travelled in it after defeating Ravana.',
        'It brought Rama, Sita, and Lakshmana home.',
        'It was the famous flying chariot of the Ramayana.',
      ],
      loreQuote: 'Born of divine craft, it carried righteousness home across the skies.',
    },
    {
      id: 18,
      name: 'Sanjeevani',
      title: 'The Life-Restoring Herb',
      image: '/game/ramayan/Ramayan/18) sanjeevani.webp',
      answer: 'sanjeevani',
      aliases: ['sanjeevani', 'sanjivani', 'sanjeevani herb', 'sanjeevani booti'],
      hints: [
        'It is associated with a life-saving remedy.',
        'It is found in a mountain region.',
        'It was needed during the great war in Lanka.',
        'Lakshmana was seriously injured.',
        'A special herb was needed to save him.',
        'Hanuman was sent to find it.',
        'Hanuman could not identify the exact herb.',
        'He lifted an entire mountain.',
        'Its medicinal power saved Lakshmana\'s life.',
        'It is the magical life-restoring herb.',
      ],
      loreQuote: 'Even a mountain moves when devotion races against time to save a brother.',
    },
    {
      id: 19,
      name: 'Jambavan',
      title: 'Wise King of Bears',
      image: '/game/ramayan/Ramayan/19)Jambavan, the Bear Warrior King.webp',
      answer: 'jambavan',
      aliases: ['jambavan', 'jambavanta', 'jambavant', 'jambuvan'],
      hints: [
        'He was known for his wisdom and experience.',
        'He was much older than many warriors.',
        'He was a loyal ally of Lord Rama.',
        'He belonged to the Vanara army\'s allies.',
        'He was known as the King of Bears.',
        'He helped the search party find Sita.',
        'He reminded Hanuman of his hidden strength.',
        'He encouraged Hanuman to leap across the ocean.',
        'He played an important role in the battle against Ravana.',
        'He was the wise bear king who awakened Hanuman\'s confidence.',
      ],
      loreQuote: 'True mentors awaken the dormant divine power within others.',
    },
    {
      id: 20,
      name: 'Shabari',
      title: 'Devotion of Sweet Berries',
      image: '/game/ramayan/Ramayan/20)Shabari Offering Berries by Her Forest Hut.webp',
      answer: 'shabari',
      aliases: ['shabari', 'sabari', 'shabri'],
      hints: [
        'She was a devoted follower of Lord Rama.',
        'She lived a simple life in a forest.',
        'She was a disciple of Sage Matanga.',
        'She waited many years for a special visitor.',
        'She lived in a hermitage.',
        'She welcomed Rama and Lakshmana warmly.',
        'She offered fruits to her guests.',
        'She tasted each fruit before offering it.',
        'Her devotion impressed Lord Rama.',
        'She is remembered for offering tasted berries to Rama.',
      ],
      loreQuote: 'God seeks not grandeur, but unconditional purity of heart.',
    },
  ],
  mahabharata: [
    {
      id: 1,
      name: 'Krishna',
      title: 'Yogeshvara & Gita Teacher',
      image: '/game/mahabharat/Mahabharat/1) krishna.webp',
      answer: 'krishna',
      aliases: ['krishna', 'shri krishna', 'sri krishna', 'lord krishna', 'vasudeva', 'govinda', 'keshava'],
      hints: [
        'A divine personality who played an important role in an ancient Indian epic.',
        'He is closely associated with a beautiful musical instrument.',
        'His complexion is often described as dark or blue.',
        'A peacock feather is one of his famous symbols.',
        'He is known for his playful childhood stories.',
        'He defeated the evil king Kansa.',
        'He was born in Mathura and raised in Gokul.',
        'He guided a great warrior during the Kurukshetra war.',
        'He delivered the teachings of the Bhagavad Gita.',
        'He served as Arjuna\'s charioteer and is worshipped as an avatar of Vishnu.',
      ],
      loreQuote: 'Yada yada hi dharmasya glanir bhavati bharata — Whenever dharma declines, I manifest.',
    },
    {
      id: 2,
      name: 'Arjuna',
      title: 'The Incomparable Archer',
      image: '/game/mahabharat/Mahabharat/2) arjuna.webp',
      answer: 'arjuna',
      aliases: ['arjuna', 'arjun', 'partha', 'savyasachi', 'dhananjaya'],
      hints: [
        'A legendary warrior known for exceptional skill.',
        'He was one of five famous brothers.',
        'He was especially talented in archery.',
        'His teacher was Dronacharya.',
        'He won a difficult archery competition to marry Draupadi.',
        'His divine bow was known by a special name.',
        'He was the son of Kunti and Indra.',
        'Krishna became his charioteer during the great war.',
        'He was a key warrior in the battle of Kurukshetra.',
        'He is the Pandava who wielded the legendary Gandiva bow.',
      ],
      loreQuote: 'Focus your mind upon the task, undisturbed by doubt or attachment.',
    },
    {
      id: 3,
      name: 'Karna',
      title: 'Danaveera Sun Prince',
      image: '/game/mahabharat/Mahabharat/3) Karna.webp',
      answer: 'karna',
      aliases: ['karna', 'karan', 'radheya', 'danaveera', 'suryaputra'],
      hints: [
        'A great warrior whose life was filled with challenges.',
        'He was famous for his generosity.',
        'He was raised by a charioteer family.',
        'He became a close friend of Duryodhana.',
        'He was born with divine protection.',
        'His father was the Sun God.',
        'He possessed natural golden armour and earrings.',
        'He was secretly related to the five Pandava brothers.',
        'He fought against Arjuna during the Kurukshetra war.',
        'He was Kunti\'s firstborn son, also known as Radheya.',
      ],
      loreQuote: 'Generosity without calculation is the ornament of the noble.',
    },
    {
      id: 4,
      name: 'Bhishma',
      title: 'The Great Patriarch of Vows',
      image: '/game/mahabharat/Mahabharat/4) Bhishma.webp',
      answer: 'bhishma',
      aliases: ['bhishma', 'bheeshma', 'devavrata', 'pitamaha bhishma', 'bhishma pitamaha'],
      hints: [
        'An elderly warrior respected by both sides.',
        'He was known for his extraordinary vows.',
        'He remained loyal to the throne of Hastinapura.',
        'His original name was Devavrata.',
        'He was the son of King Shantanu and Goddess Ganga.',
        'He received the boon of choosing the time of his death.',
        'He served as the commander of the Kaurava army.',
        'His life was shaped by a promise of lifelong celibacy.',
        'He continued fighting even after being struck by countless arrows.',
        'He lay on a bed of arrows during his final days.',
      ],
      loreQuote: 'A vow of honor is more precious than an entire earthly empire.',
    },
    {
      id: 5,
      name: 'Draupadi',
      title: 'Yajnaseni of the Sacred Flame',
      image: '/game/mahabharat/Mahabharat/5) draupadi.webp',
      answer: 'draupadi',
      aliases: ['draupadi', 'panchali', 'yajnaseni'],
      hints: [
        'A powerful and respected woman in the Mahabharata.',
        'Her story is closely connected with the five brothers.',
        'She was born in an unusual way.',
        'She was the daughter of King Drupada.',
        'She was also known by the name Panchali.',
        'She married the five Pandava brothers.',
        'Her humiliation in the royal court became a major turning point.',
        'Dushasana attempted to disrobe her in the Kaurava assembly.',
        'She prayed to Krishna for protection.',
        'She was the queen and wife of the five Pandavas.',
      ],
      loreQuote: 'From the purest fire arises the courage to demand justice.',
    },
    {
      id: 6,
      name: 'Yudhishthira',
      title: 'Embodiment of Dharma',
      image: '/game/mahabharat/Mahabharat/6) yudhishthira.webp',
      answer: 'yudhishthira',
      aliases: ['yudhishthira', 'yudhisthir', 'yudhishtir', 'dharmaraj', 'dharmaraja'],
      hints: [
        'A leader known for his commitment to truth.',
        'He was one of five royal brothers.',
        'He was known for his calm and thoughtful nature.',
        'He was closely associated with the concept of Dharma.',
        'His father was believed to be the god of righteousness.',
        'He was the eldest of the Pandavas.',
        'He was known for following rules and keeping his promises.',
        'He lost his kingdom in a game of dice.',
        'He became the ruler of Hastinapura after the war.',
        'He was also known as Dharmaraja.',
      ],
      loreQuote: 'Truth is the highest sanctuary, and compassion is its foundation.',
    },
    {
      id: 7,
      name: 'Bhima',
      title: 'Might of Ten Thousand Elephants',
      image: '/game/mahabharat/Mahabharat/7) Bhima.webp',
      answer: 'bhima',
      aliases: ['bhima', 'bhim', 'vrikodara'],
      hints: [
        'A warrior famous for his extraordinary strength.',
        'He was one of the five Pandava brothers.',
        'His appetite was as legendary as his strength.',
        'His divine father was associated with the wind.',
        'He was known for his powerful physical attacks.',
        'He defeated many powerful enemies.',
        'He was especially skilled with a heavy weapon.',
        'He fought Duryodhana in a famous duel.',
        'He used a gada as his signature weapon.',
        'He was the mighty Pandava who defeated Duryodhana in their mace battle.',
      ],
      loreQuote: 'True strength protects the gentle and punishes arrogance.',
    },
    {
      id: 8,
      name: 'Nakula',
      title: 'Master of Sword & Steeds',
      image: '/game/mahabharat/Mahabharat/8) nakula.webp',
      answer: 'nakula',
      aliases: ['nakula', 'nakul'],
      hints: [
        'One of the younger members of a famous royal family.',
        'He was known for his handsome appearance.',
        'He was one of the five Pandava brothers.',
        'His divine father was one of the Ashwini Kumaras.',
        'He was the twin brother of another Pandava.',
        'He was especially skilled in handling horses.',
        'He was known for his swordsmanship.',
        'His mother was Madri.',
        'He was considered one of the most handsome princes in the epic.',
        'He was the elder twin of Sahadeva.',
      ],
      loreQuote: 'Grace, discipline, and swiftness move together in a noble warrior.',
    },
    {
      id: 9,
      name: 'Sahadeva',
      title: 'The Wise Youngest Pandava',
      image: '/game/mahabharat/Mahabharat/9) sahadeva.webp',
      answer: 'sahadeva',
      aliases: ['sahadeva', 'sahadev'],
      hints: [
        'A young prince known for his intelligence.',
        'He belonged to a famous family of five brothers.',
        'He was known for wisdom and knowledge.',
        'He was associated with the Ashwini Kumaras through his divine parentage.',
        'He had a special interest in astrology and knowledge.',
        'His mother was Madri.',
        'He was the twin brother of Nakula.',
        'He was considered the youngest of the five Pandavas.',
        'He was known for his thoughtful and quiet nature.',
        'He was the youngest Pandava, born as Madri\'s son.',
      ],
      loreQuote: 'Knowledge of the future demands supreme restraint in the present.',
    },
    {
      id: 10,
      name: 'Duryodhana',
      title: 'Eldest Kaurava Prince',
      image: '/game/mahabharat/Mahabharat/10) duryodhan.webp',
      answer: 'duryodhana',
      aliases: ['duryodhana', 'duryodhan', 'suyodhana'],
      hints: [
        'A powerful prince who became the rival of five brothers.',
        'He was the eldest among a hundred brothers.',
        'He was the son of a blind king.',
        'He was known for his pride and ambition.',
        'His uncle was Shakuni.',
        'He refused to share the kingdom with the Pandavas.',
        'He was trained in mace fighting.',
        'He considered Karna his closest friend.',
        'He fought Bhima in the final mace duel.',
        'He was the eldest Kaurava prince and the main rival of the Pandavas.',
      ],
      loreQuote: 'Possessiveness burns the throne it seeks to preserve.',
    },
    {
      id: 11,
      name: 'Shakuni',
      title: 'Mastermind of the Dice',
      image: '/game/mahabharat/Mahabharat/11) shakuni.webp',
      answer: 'shakuni',
      aliases: ['shakuni', 'sakuni', 'mama shakuni', 'gandhara prince'],
      hints: [
        'A clever character famous for his cunning plans.',
        'He played an important role in the rivalry between two families.',
        'He was known for his intelligence and manipulation.',
        'He was closely related to the Kaurava princes.',
        'He was the maternal uncle of Duryodhana.',
        'He came from the kingdom of Gandhara.',
        'He encouraged the Kauravas to challenge the Pandavas.',
        'He played a major role in the infamous gambling match.',
        'His favourite objects were small cubes used in games of chance.',
        'He was the uncle who used dice to help bring about the Pandavas\' downfall.',
      ],
      loreQuote: 'Cunning without conscience weaves webs that ensnare all.',
    },
    {
      id: 12,
      name: 'Abhimanyu',
      title: 'Hero of the Chakravyuha',
      image: '/game/mahabharat/Mahabharat/12)Abhimanyu.webp',
      answer: 'abhimanyu',
      aliases: ['abhimanyu'],
      hints: [
        'A young warrior remembered for his bravery.',
        'He belonged to the next generation of the Pandava family.',
        'He was born into a family of great archers.',
        'His father was a famous Pandava warrior.',
        'His mother was Subhadra.',
        'He was the nephew of Lord Krishna.',
        'He was famous for his knowledge of a complex military formation.',
        'He entered the Chakravyuha during the Kurukshetra war.',
        'He fought bravely despite being surrounded by many warriors.',
        'He was Arjuna and Subhadra\'s son who entered the Chakravyuha.',
      ],
      loreQuote: 'Immortal glory belongs to those who stand fearless against all odds.',
    },
    {
      id: 13,
      name: 'Dronacharya',
      title: 'Royal Guru of Warfare',
      image: '/game/mahabharat/Mahabharat/13)Guru Drona.webp',
      answer: 'dronacharya',
      aliases: ['drona', 'dronacharya', 'guru drona'],
      hints: [
        'A respected teacher of ancient times.',
        'He trained princes in warfare.',
        'He was an expert in archery and military knowledge.',
        'He taught both the Pandavas and Kauravas.',
        'His son was a famous warrior.',
        'He was the teacher of Arjuna.',
        'He was also known as Guru Drona.',
        'He became a commander of the Kaurava army.',
        'His son was named Ashwatthama.',
        'He was the royal weapons teacher who trained the princes of Hastinapura.',
      ],
      loreQuote: 'Knowledge passed without impartiality creates heavy karmic knots.',
    },
    {
      id: 14,
      name: 'Ashwatthama',
      title: 'The Gem of Immortality',
      image: '/game/mahabharat/Mahabharat/14)Ashwatthama.webp',
      answer: 'ashwatthama',
      aliases: ['ashwatthama', 'ashwatthaman', 'ashwathama'],
      hints: [
        'A warrior whose story continued beyond the great battle.',
        'He was the son of a famous royal teacher.',
        'He was known for his extraordinary fighting abilities.',
        'He fought on the side of the Kauravas.',
        'He was a close companion of Duryodhana.',
        'He was associated with a precious jewel on his forehead.',
        'His father was Dronacharya.',
        'He attacked the Pandava camp at night after the war.',
        'Krishna placed a curse on him.',
        'He was the warrior son of Dronacharya, famous for the jewel on his forehead.',
      ],
      loreQuote: 'Revenge extracts a heavier price from the seeker than from the foe.',
    },
    {
      id: 15,
      name: 'Ghatotkacha',
      title: 'Giant of the Night Sky',
      image: '/game/mahabharat/Mahabharat/15)Ghatotkacha.webp',
      answer: 'ghatotkacha',
      aliases: ['ghatotkacha', 'ghatotkach'],
      hints: [
        'A mighty warrior with extraordinary powers.',
        'He belonged to the Pandava family.',
        'His appearance was different from ordinary human warriors.',
        'He was especially powerful during nighttime battles.',
        'His mother belonged to the Rakshasa community.',
        'His father was Bhima.',
        'He was known for his magical abilities.',
        'He fought against the Kaurava army.',
        'Karna used his powerful divine weapon against him.',
        'He was Bhima and Hidimbi\'s giant warrior son.',
      ],
      loreQuote: 'A glorious sacrifice protects the light of the future.',
    },
    {
      id: 16,
      name: 'Balaram',
      title: 'The Master of the Golden Plough',
      image: '/game/mahabharat/Mahabharat/16)Lord Balarama.webp',
      answer: 'balaram',
      aliases: ['balaram', 'balarama', 'balabhadra', 'haladhara', 'lord balarama'],
      hints: [
        'A powerful divine personality connected with Krishna.',
        'He was known for his immense physical strength.',
        'He is often depicted wearing blue or white garments.',
        'He was associated with farming and agriculture.',
        'His weapon was different from the bows and arrows of other warriors.',
        'He was the elder brother of Krishna.',
        'He carried a plough as his distinctive weapon.',
        'He was also known as Balabhadra.',
        'He was an incarnation associated with Shesha.',
        'He was Krishna\'s elder brother, famous for carrying a plough and mace.',
      ],
      loreQuote: 'True neutrality sometimes protects universal brotherhood.',
    },
    {
      id: 17,
      name: 'Gandhari',
      title: 'The Blindfolded Queen',
      image: '/game/mahabharat/Mahabharat/17)GANDHARI.webp',
      answer: 'gandhari',
      aliases: ['gandhari', 'queen gandhari'],
      hints: [
        'A queen known for her devotion and sacrifice.',
        'She was the mother of a hundred sons.',
        'Her life was closely connected with the Kaurava family.',
        'She came from the kingdom of Gandhara.',
        'She married a prince who could not see.',
        'Her husband was Dhritarashtra.',
        'She chose to cover her own eyes after marriage.',
        'Her eldest son was Duryodhana.',
        'She witnessed the devastating consequences of the Kurukshetra war.',
        'She was the Kaurava mother famous for wearing a blindfold throughout her married life.',
      ],
      loreQuote: 'Justice bends not for the tears of a mother.',
    },
    {
      id: 18,
      name: 'Kunti',
      title: 'Mother of the Pandavas',
      image: '/game/mahabharat/Mahabharat/18)Mother Kunti.webp',
      answer: 'kunti',
      aliases: ['kunti', 'pritha', 'mother kunti', 'queen kunti'],
      hints: [
        'A mother whose decisions shaped the destiny of a great royal family.',
        'She possessed a special boon connected with divine beings.',
        'She was the mother of several famous warriors.',
        'She gave birth to a child before her marriage.',
        'She was the wife of King Pandu.',
        'Her sons included Yudhishthira, Bhima and Arjuna.',
        'She was also the biological mother of Karna.',
        'She raised the Pandava brothers.',
        'She played an important role in the lives of the five Pandavas.',
        'She was the mother of the Pandavas and the firstborn Karna.',
      ],
      loreQuote: 'Endurance through hardship shapes the destiny of nations.',
    },
    {
      id: 19,
      name: 'Ekalavya',
      title: 'Devotion to the Clay Master',
      image: '/game/mahabharat/Mahabharat/19)Ekalavya.webp',
      answer: 'ekalavya',
      aliases: ['ekalavya', 'eklavya'],
      hints: [
        'A young man remembered for his dedication to learning.',
        'He wanted to become an exceptional archer.',
        'He admired a famous royal teacher.',
        'He practised archery without formal training.',
        'He created a statue of his teacher.',
        'He trained himself with extraordinary discipline.',
        'His skill impressed even the royal princes.',
        'He offered an unusual gift as his teacher\'s fee.',
        'He gave away his right thumb as Guru Dakshina.',
        'He was the self-taught archer who sacrificed his thumb for Dronacharya.',
      ],
      loreQuote: 'Self-taught discipline is the quietest mountain of mastery.',
    },
    {
      id: 20,
      name: 'Gandiva',
      title: 'The Legendary Celestial Bow',
      image: '/game/mahabharat/Mahabharat/20)GANDIVA.webp',
      answer: 'gandiva',
      aliases: ['gandiva', 'gandiva bow', 'gandeev'],
      hints: [
        'A legendary object associated with a great warrior.',
        'It was known for its extraordinary power.',
        'It played an important role in a great ancient war.',
        'It was not an ordinary weapon.',
        'It was associated with divine origins.',
        'It was connected with the fire god Agni.',
        'It was given to a famous Pandava warrior.',
        'It was used in countless battles.',
        'Its wielder was one of the greatest archers in the Mahabharata.',
        'It was the legendary bow carried by Arjuna.',
      ],
      loreQuote: 'Forged in divine radiance, its twang echoed like thunder across Kurukshetra.',
    },
  ],
  ayurveda: [
    {
      id: 1,
      name: 'Tulsi',
      title: 'The Sacred Queen of Herbs',
      image: '/game/ayurveda/ayurveda/1)tulsi.webp',
      answer: 'tulsi',
      aliases: ['tulsi', 'holy basil', 'vrinda', 'basil'],
      hints: [
        'A revered green plant cherished across Indian homes and courtyards.',
        'Its leaves release a refreshing, peppery-sweet herbal aroma.',
        'It is traditionally grown in a sacred clay planter near doorways.',
        'Its warm leaf infusion is a classic home remedy for coughs and colds.',
        'It helps balance Kapha and clears respiratory pathways naturally.',
        'In Ayurveda, it is honored as an adaptogen that calms daily stress.',
        'Devotees offer its sacred leaves during prayers to Lord Vishnu.',
        'Its tea is often brewed with ginger, black pepper, and honey.',
        'It is also known in English as Holy Basil.',
        'This sacred courtyard herb is widely worshipped as Vrinda or Tulsi.',
      ],
      loreQuote: 'Where Tulsi flourishes, vitality and purity dwell in every breath.',
    },
    {
      id: 2,
      name: 'Turmeric',
      title: 'The Golden Goddess of Herbs',
      image: '/game/ayurveda/ayurveda/2)Turmeric.webp',
      answer: 'turmeric',
      aliases: ['turmeric', 'haldi', 'haridra'],
      hints: [
        'An ancient underground rhizome prized in both kitchens and medicine chests.',
        'It is famous for giving Indian curries their unmistakable warm golden hue.',
        'Its active natural compound, curcumin, supports healthy inflammation balance.',
        'A pinch is traditionally stirred into warm milk before bedtime.',
        'It has been used for centuries as a gentle natural antiseptic on minor cuts.',
        'It plays an auspicious role in traditional Indian wedding ceremonies.',
        'In Ayurveda, it is revered for purifying blood and brightening skin.',
        'Its bright yellow powder comes from dried, ground roots.',
        'In Hindi, this golden spice is universally called Haldi.',
        'Known in Sanskrit as Haridra, it is the golden root used in Golden Milk.',
      ],
      loreQuote: 'Golden root of the sun, blessing both healing and auspicious beginnings.',
    },
    {
      id: 3,
      name: 'Ginger',
      title: 'The Universal Digestive Flame',
      image: '/game/ayurveda/ayurveda/3)Ginger.webp',
      answer: 'ginger',
      aliases: ['ginger', 'adrak', 'shunthi', 'ardraka'],
      hints: [
        'A knobby aromatic underground stem used fresh or dried.',
        'It brings a warm, zesty kick to teas, soups, and stir-fries.',
        'In Ayurveda, it is praised as Vishwabheshaja—the universal medicine.',
        'Chewing a small slice with rock salt before meals kindles digestive fire (Agni).',
        'It is widely trusted to soothe nausea, motion sickness, and bloating.',
        'Steeping crushed slices in boiling water creates a warming throat tonic.',
        'Its dried powdered form is known in Ayurveda as Shunthi.',
        'It pairs naturally with tulsi leaves and honey during winter.',
        'In Hindi, this warming root is commonly called Adrak.',
        'This spicy golden rhizome is added to classic Indian masala chai.',
      ],
      loreQuote: 'A small spark of digestive fire keeps the whole body light and energized.',
    },
    {
      id: 4,
      name: 'Neem',
      title: 'The Universal Blood Purifier',
      image: '/game/ayurveda/ayurveda/4)Neem.webp',
      answer: 'neem',
      aliases: ['neem', 'nimba', 'margosa'],
      hints: [
        'A tall shade-giving evergreen tree native to the Indian subcontinent.',
        'Every part of this tree—bark, twigs, seeds, and leaves—is medicinal.',
        'Its serrated green leaves are famously intensely bitter in taste.',
        'For generations, its slender twigs have been chewed as natural toothbrushes.',
        'It is widely used in herbal soaps, skin pastes, and scalp care.',
        'Its bitter compounds help cool excess Pitta heat and cleanse the skin.',
        'Farmers also use its natural oil to protect crops from pests.',
        'In Sanskrit, it is called Arishta—reliever of sickness—and Sarva Roga Nivarini.',
        'Its leaf paste is traditionally applied to soothe rashes and blemishes.',
        'Known as the Village Pharmacy tree, its bitter leaves belong to Neem.',
      ],
      loreQuote: 'Bitter on the tongue, yet a gentle purifier for blood and skin.',
    },
    {
      id: 5,
      name: 'Aloe Vera',
      title: 'Kumari, The Soothing Succulent',
      image: '/game/ayurveda/ayurveda/5)Aloe Vera.webp',
      answer: 'aloe vera',
      aliases: ['aloe vera', 'aloe', 'ghritkumari', 'kumari'],
      hints: [
        'A hardy stemless succulent that thrives with very little water.',
        'Its thick, fleshy green leaves have tiny serrated teeth along the edges.',
        'Slicing a leaf open reveals a cool, crystal-clear soothing gel inside.',
        'It is one of the fastest natural remedies for minor kitchen burns and sunburn.',
        'Its cooling nature calms Pitta inflammation in both skin and digestion.',
        'Many skincare creams and hair gels feature its hydrating extract.',
        'In Ayurveda, it is lovingly named Ghritkumari or Kumari.',
        'Diluted juice from its inner gel is drunk to support gut hydration.',
        'Its spiky rosette shape makes it an easy-to-grow windowsill plant.',
        'This gel-filled succulent is famous worldwide as Aloe Vera.',
      ],
      loreQuote: 'Beneath spiky armor rests cooling nectar that calms fire and restores skin.',
    },
    {
      id: 6,
      name: 'Honey',
      title: 'Madhu, The Golden Yogavahi',
      image: '/game/ayurveda/ayurveda/6)honey.webp',
      answer: 'honey',
      aliases: ['honey', 'madhu', 'shahad'],
      hints: [
        'A thick, naturally sweet golden liquid crafted from flower nectar.',
        'Wild pollinators gather floral essence into hexagonal wax cells.',
        'Unlike refined sugar, it carries trace enzymes, pollen, and antioxidants.',
        'Ayurveda calls it a Yogavahi—a carrier that helps herbs absorb deeper.',
        'Classical texts strictly advise never heating it above warm temperatures.',
        'A spoonful soothes sore throats and supports Kapha balance.',
        'It has been preserved in ancient tombs for millennia without spoiling.',
        'It pairs with ginger juice or cinnamon in traditional wellness tonics.',
        'In Sanskrit it is Madhu, and in Hindi it is called Shahad.',
        'Produced by bees in hives, this golden nectar is Honey.',
      ],
      loreQuote: 'Gathered from a thousand blossoms, golden Madhu carries healing deep within.',
    },
    {
      id: 7,
      name: 'Hibiscus',
      title: 'Japa Kusuma of Hair & Heart',
      image: '/game/ayurveda/ayurveda/7)hibiscus.webp',
      answer: 'hibiscus',
      aliases: ['hibiscus', 'jaswand', 'japa', 'gudhal', 'shoe flower'],
      hints: [
        'A vibrant tropical flowering shrub famous for trumpet-shaped blooms.',
        'Its bright crimson petals surround a long, prominent golden stamen.',
        'Steeping its dried petals makes a tart, ruby-red herbal tea.',
        'In Ayurveda, its cooling petals help soothe excess Pitta and calm the heart.',
        'Crushed flowers and leaves are traditionally infused into coconut oil for hair.',
        'Hair oil made from it nourishes roots and helps prevent premature graying.',
        'These red blossoms are sacredly offered in prayers to Goddess Kali and Ganesha.',
        'In Sanskrit it is Japa, and in Hindi it is known as Gudhal or Jaswand.',
        'Its ruby tea is naturally caffeine-free and rich in antioxidants.',
        'This iconic five-petal crimson flower is Hibiscus.',
      ],
      loreQuote: 'Radiant crimson petals cool inner heat and nourish crown and heart.',
    },
    {
      id: 8,
      name: 'Amla',
      title: 'Amalaki, The Fruit of Longevity',
      image: '/game/ayurveda/ayurveda/8)Amla.webp',
      answer: 'amla',
      aliases: ['amla', 'amalaki', 'indian gooseberry', 'gooseberry'],
      hints: [
        'A round, pale-green ribbed fruit growing on lush feathery-leafed trees.',
        'Bittersweet and intensely sour, it leaves a cooling sweet aftertaste with water.',
        'It is one of the richest natural food sources of Vitamin C.',
        'Ayurveda honors it as a premier Rasayana for youthful vitality and immunity.',
        'It is unique for containing five of the six classical Ayurvedic tastes.',
        'It forms the primary base of the classic rejuvenating jam Chyawanprash.',
        'It is one of the three sacred fruits in the digestive blend Triphala.',
        'Its oil and powder are renowned for strengthening hair and eyesight.',
        'In English, it is commonly called Indian Gooseberry.',
        'Known in Sanskrit as Amalaki ("The Sustainer"), this sour superfruit is Amla.',
      ],
      loreQuote: 'Like a devoted mother, Amalaki nourishes every tissue with quiet strength.',
    },
    {
      id: 9,
      name: 'Methi (Fenugreek)',
      title: 'Golden Seeds of Metabolic Balance',
      image: '/game/ayurveda/ayurveda/9)methiORfenugreek.webp',
      answer: 'methi',
      aliases: ['methi', 'fenugreek', 'methi seeds', 'fenugreek seeds'],
      hints: [
        'An herb whose small amber-brown square seeds and tender leaves are both eaten.',
        'Its dried leaves add an unmistakable savory aroma to North Indian dishes.',
        'Soaking a teaspoon of its golden seeds overnight in water is a classic ritual.',
        'Its seeds swell slightly in water and become rich in soothing soluble fiber.',
        'Ayurveda recommends it to kindle digestion and balance Vata and Kapha.',
        'It is widely used traditionally to support healthy blood sugar balance.',
        'Its warm seed paste is also applied to hair to soften and reduce dandruff.',
        'Its lightly toasted seeds smell faintly nutty and maple-like.',
        'In English, this spice and leafy green is called Fenugreek.',
        'Across Indian kitchens and Ayurveda, these golden seeds are known as Methi.',
      ],
      loreQuote: 'Tiny golden seeds carry steady metabolic warmth and digestive strength.',
    },
    {
      id: 10,
      name: 'Karela (Bitter Gourd)',
      title: 'Karavellaka, The Metabolic Cleanser',
      image: '/game/ayurveda/ayurveda/10)karelaORbittergourd.webp',
      answer: 'karela',
      aliases: ['karela', 'bitter gourd', 'bitter melon', 'karavellaka'],
      hints: [
        'A climbing vine bearing a distinctive bumpy, ridged green vegetable.',
        'Its outer skin has unmistakable warty ridges tapering at both ends.',
        'It is famous for having one of the sharpest bitter tastes in cooking.',
        'Cooks often rub salt on its slices before cooking to mellow its bite.',
        'Fresh morning juice made from it is a classic wellness tonic.',
        'In Ayurveda, it is valued for clearing excess Kapha and Pitta toxins.',
        'It is traditionally celebrated for supporting healthy glucose metabolism.',
        'Its Sanskrit name is Karavellaka, praised in classical dietary texts.',
        'In English, this ridged green vegetable is called Bitter Gourd.',
        'Across India, this famously bitter green vegetable is known as Karela.',
      ],
      loreQuote: 'What challenges the palate with bitterness brings deep clarity to the blood.',
    },
    {
      id: 11,
      name: 'Cinnamon',
      title: 'Twak, The Sweet Warming Bark',
      image: '/game/ayurveda/ayurveda/11)cinnamon.webp',
      answer: 'cinnamon',
      aliases: ['cinnamon', 'dalchini', 'twak'],
      hints: [
        'An ancient spice harvested not from seeds or roots, but from inner tree bark.',
        'As it dries, thin strips of bark naturally curl into fragrant brown quills.',
        'Its aroma is warm, woody, and subtly sweet without containing any sugar.',
        'It adds comforting warmth to spiced teas, desserts, and rice dishes.',
        'In Ayurveda, it stimulates circulation and gently clears sluggish Kapha.',
        'Combined with ginger and cardamom, it forms part of classic warming spice blends.',
        'Its warming oil and bark help awaken sluggish digestion.',
        'In Sanskrit it is known as Twak.',
        'In Hindi and Indian spice boxes, these fragrant rolled sticks are called Dalchini.',
        'These curled brown aromatic bark sticks are Cinnamon.',
      ],
      loreQuote: 'Fragrant bark that kindles gentle warmth and awakens circulation.',
    },
    {
      id: 12,
      name: 'Clove',
      title: 'Lavanga, The Aromatic Flower Bud',
      image: '/game/ayurveda/ayurveda/12)clove.webp',
      answer: 'clove',
      aliases: ['clove', 'cloves', 'laung', 'lavang', 'lavanga'],
      hints: [
        'A small dark-brown spice shaped like a tiny nail with a round tip.',
        'It is actually the unopened dried flower bud of an aromatic evergreen tree.',
        'Biting one releases a bold, warming, slightly numbing oil called eugenol.',
        'Traditional households tuck a whole bud near an aching tooth for quick relief.',
        'It is an essential whole spice in biryani, garam masala, and herbal kadha.',
        'In Ayurveda, it freshens breath and clears excess Kapha from throat and lungs.',
        'Chewing a roasted bud helps soothe sudden throat tickles and coughs.',
        'Its Sanskrit name is Lavanga.',
        'In Hindi, this nail-shaped aromatic bud is called Laung.',
        'This tiny dark pungent spice bud is Clove.',
      ],
      loreQuote: 'A single aromatic bud holds fiery clarity for breath, tooth, and digestion.',
    },
    {
      id: 13,
      name: 'Cardamom (Elaichi)',
      title: 'Ela, The Queen of Spices',
      image: '/game/ayurveda/ayurveda/13)CardamomORelichi.webp',
      answer: 'cardamom',
      aliases: ['cardamom', 'elaichi', 'elichi', 'ela', 'green cardamom'],
      hints: [
        'A small pale-green triangular seed pod treasured across South Asia.',
        'Crushing the papery green pod reveals tiny dark aromatic seeds inside.',
        'It is famously honored as the "Queen of Spices" alongside black pepper.',
        'A single crushed pod transforms chai, kheer, and festive sweets.',
        'Chewing its seeds naturally refreshes breath after heavy meals.',
        'In Ayurveda, it is tridoshic and helps ease bloating and acidity.',
        'It balances the heaviness of dairy and sweets in traditional recipes.',
        'Its Sanskrit name in classical formulations is Ela.',
        'In Indian households, these fragrant green pods are called Elaichi.',
        'This sweet, cooling, citrusy-floral spice pod is Cardamom.',
      ],
      loreQuote: 'Delicate green pods crown feasts with fragrance and gentle digestive ease.',
    },
    {
      id: 14,
      name: 'Kesar (Saffron)',
      title: 'Kumkuma, The Crimson Gold Threads',
      image: '/game/ayurveda/ayurveda/14)kesarORsaffron.webp',
      answer: 'kesar',
      aliases: ['kesar', 'saffron', 'kumkuma', 'zafran'],
      hints: [
        'Known as the world\'s most precious spice by weight, harvested entirely by hand.',
        'It consists of delicate deep-crimson stigmas plucked from purple crocus blossoms.',
        'Soaking just a few strands in warm milk turns the liquid radiant golden-orange.',
        'In India, the finest variety grows in the cool valleys of Pampore, Kashmir.',
        'It adds royal aroma and color to sweets, biryanis, and festive drinks.',
        'In Ayurveda, it nourishes Ojas, uplifts mood, and balances all three doshas.',
        'It is the star botanical in the classic facial oil Kumkumadi Tailam.',
        'Its classical Sanskrit name is Kumkuma or Keshara.',
        'In English, these prized red spice threads are called Saffron.',
        'Across India, these golden-crimson strands are beloved as Kesar.',
      ],
      loreQuote: 'Three crimson threads per blossom carry sunlike radiance and royal grace.',
    },
    {
      id: 15,
      name: 'Brahmi',
      title: 'Medhya Rasayana of Clear Mind',
      image: '/game/ayurveda/ayurveda/15)Brahmi .webp',
      answer: 'brahmi',
      aliases: ['brahmi', 'bacopa', 'gotu kola', 'mandukaparni'],
      hints: [
        'A low-creeping lush green herb that loves moist soil and gentle shade.',
        'Its small, rounded or fan-shaped leaves grow along spreading stems.',
        'It is named after Lord Brahma, symbolizing cosmic wisdom and intellect.',
        'In Ayurveda, it is classified as a supreme Medhya Rasayana—a brain tonic.',
        'Scholars and students have used it for centuries to support memory and focus.',
        'Infused in sesame or coconut oil, it is massaged into the scalp for calm sleep.',
        'It gently cools mental restlessness and sharpens concentration without stimulation.',
        'It appears in classical formulas like Brahmi Ghrita and Saraswatarishta.',
        'Botanically linked to Bacopa monnieri and Gotu Kola traditions.',
        'This revered herb of memory, calm, and clarity is Brahmi.',
      ],
      loreQuote: 'Stillness of mind blooms when wisdom and calm are nourished together.',
    },
    {
      id: 16,
      name: 'Triphala',
      title: 'The Confluence of Three Fruits',
      image: '/game/ayurveda/ayurveda/16)triphala.webp',
      answer: 'triphala',
      aliases: ['triphala', 'trifala', 'three fruits'],
      hints: [
        'One of the oldest and most famous polyherbal formulas in Ayurveda.',
        'Rather than a single plant, it is a balanced blend of three dried fruits.',
        'Its three ingredients are Amalaki, Bibhitaki, and Haritaki.',
        'Together, the three fruits gently harmonize Vata, Pitta, and Kapha doshas.',
        'A traditional saying compares its caring support to that of a gentle mother.',
        'It is widely taken with warm water at night for gentle digestive cleansing.',
        'It supports gut regularity without harsh dependence, while nourishing tissues.',
        'Water steeped with its powder is also used as a soothing traditional eye wash.',
        'Its Sanskrit name literally means "Three Fruits."',
        'This classic three-fruit Ayurvedic churna is Triphala.',
      ],
      loreQuote: 'Three sacred fruits unite to cleanse, nourish, and balance all three doshas.',
    },
    {
      id: 17,
      name: 'Moringa',
      title: 'Shigru, The Miracle Drumstick Tree',
      image: '/game/ayurveda/ayurveda/17)moringa.webp',
      answer: 'moringa',
      aliases: ['moringa', 'drumstick', 'shigru', 'sahjan'],
      hints: [
        'A fast-growing drought-resistant tree celebrated as the "Miracle Tree."',
        'It produces clusters of tiny rounded green leaves and long slender green pods.',
        'Its long pods are simmered in South Indian sambar and lentil stews.',
        'Its dried emerald leaf powder is packed with plant protein, iron, and calcium.',
        'Ayurveda names this potent tree Shigru or Sobhanjana.',
        'Traditional texts value it for easing joint stiffness and boosting daily energy.',
        'Even its seeds have been used traditionally to help clarify water.',
        'In Indian cooking, its long green pods are called Drumsticks or Sahjan.',
        'Its vibrant green leaf powder is added to smoothies and soups worldwide.',
        'This nutrient-dense "Miracle Tree" of Ayurveda is Moringa.',
      ],
      loreQuote: 'Every tiny leaf of Shigru holds concentrated nourishment from earth and sun.',
    },
    {
      id: 18,
      name: 'Ashwagandha',
      title: 'The King of Adaptogens',
      image: '/game/ayurveda/ayurveda/18)Ashwagandha.webp',
      answer: 'ashwagandha',
      aliases: ['ashwagandha', 'asvagandha', 'withania', 'indian ginseng'],
      hints: [
        'A small woody shrub bearing pale green leaves and small orange-red berries.',
        'Its greatest medicinal power lies hidden in its stout, pale roots.',
        'It is one of Ayurveda\'s most celebrated Rasayana tonics for strength and stamina.',
        'Modern herbalism honors it as a premier adaptogen for stress resilience.',
        'Its calming roots help ground excess Vata and promote deep, restful sleep.',
        'Athletes and seekers take its root powder with warm milk and ghee.',
        'It is sometimes nicknamed "Indian Ginseng" for its revitalizing properties.',
        'Its botanical name is Withania somnifera.',
        'Its Sanskrit name literally means "smell of a horse," symbolizing horse-like vigor.',
        'This stress-relieving strength root of Ayurveda is Ashwagandha.',
      ],
      loreQuote: 'Deep-rooted strength brings calm endurance to both body and spirit.',
    },
    {
      id: 19,
      name: 'Giloy',
      title: 'Amrita, The Root of Immortality',
      image: '/game/ayurveda/ayurveda/19)giloy.webp',
      answer: 'giloy',
      aliases: ['giloy', 'guduchi', 'amrita', 'gilo'],
      hints: [
        'A hardy climbing vine with lush, distinctly heart-shaped green leaves.',
        'Its knobby woody stems are sliced and boiled into immunity decoctions.',
        'It often climbs up neem or mango trees, absorbing subtle botanical qualities.',
        'Classical Ayurveda reveres it as Amrita—the nectar of immortality.',
        'Its bitter, warming-yet-post-digestively-cooling stem helps clear stubborn fevers.',
        'It is a cornerstone herb in kadhas taken for seasonal immunity.',
        'Because it balances all three doshas, it is considered deeply restorative.',
        'In Sanskrit texts, it is widely known as Guduchi.',
        'Starch extracted from its fresh stems is called Giloy Satva.',
        'This heart-leaved immunity vine of Ayurveda is Giloy.',
      ],
      loreQuote: 'Named Amrita by the sages, Guduchi guards vitality through changing seasons.',
    },
    {
      id: 20,
      name: 'Shatavari',
      title: 'She Who Possesses a Hundred Roots',
      image: '/game/ayurveda/ayurveda/20)shatavari.webp',
      answer: 'shatavari',
      aliases: ['shatavari', 'satavari', 'asparagus racemosus'],
      hints: [
        'A thorny climbing plant with delicate, feathery needle-like green foliage.',
        'Beneath the soil, it grows dense clusters of creamy-white tuberous roots.',
        'Its roots are sweet, cooling, and deeply moistening in Ayurvedic energetics.',
        'It gently pacifies excess Pitta heat and dry Vata throughout the body.',
        'Ayurveda celebrates it above all as a premier nourishing tonic for women.',
        'Its powdered root is traditionally taken with warm milk or herbal ghee.',
        'It supports healthy digestion, mucosal soothing, and lifelong reproductive balance.',
        'Its botanical name is Asparagus racemosus.',
        'Its Sanskrit name literally translates to "she who possesses a hundred roots."',
        'This cooling, nurturing Rasayana root is Shatavari.',
      ],
      loreQuote: 'A hundred tender roots gather moisture and gentleness to nourish life.',
    },
  ],
  temples: [
    {
      id: 1,
      name: 'Kedarnath',
      title: 'Himalayan Shrine of Mahadeva',
      image: '/game/temples/1)Kedarnath Temple.webp',
      answer: 'kedarnath',
      aliases: ['kedarnath', 'kedarnath temple', 'kedar'],
      hints: [
        'A sacred destination surrounded by the mighty Himalayas.',
        'It attracts thousands of pilgrims seeking spiritual peace.',
        'Its journey involves travelling through beautiful mountain landscapes.',
        'It is especially associated with Lord Shiva.',
        'It is one of the most important pilgrimage destinations in Uttarakhand.',
        'Snow-covered mountains create a breathtaking backdrop around it.',
        'It is one of the twelve Jyotirlingas of Lord Shiva.',
        'It is located near the Mandakini River.',
        'It is part of the famous Char Dham pilgrimage circuit of Uttarakhand.',
        'This ancient Shiva shrine stands at an altitude of approximately 3,583 metres in the Garhwal Himalayas.',
      ],
      loreQuote: 'In the stillness of Himalayan snows, Shiva rests in eternal meditation.',
    },
    {
      id: 2,
      name: 'Dwarkadhish',
      title: 'The Sacred Jagat Mandir',
      image: '/game/temples/2)Dwarkadhish Temple.webp',
      answer: 'dwarkadhish',
      aliases: ['dwarkadhish', 'dwarkadhish temple', 'dwarka', 'jagat mandir', 'dwarka temple'],
      hints: [
        'A sacred place connected with one of India\'s most beloved divine personalities.',
        'It is located near the western coast of India.',
        'The Arabian Sea adds to its spiritual and scenic beauty.',
        'It is closely connected with the stories of an ancient kingdom.',
        'The city is traditionally associated with Lord Krishna.',
        'It is one of the four Char Dham pilgrimage destinations.',
        'Its main shrine is famous for its towering five-storey structure.',
        'A large flag is ceremonially changed on its temple spire.',
        'It is situated in the ancient holy city of Dwarka in Gujarat.',
        'It is the famous Krishna temple also called Jagat Mandir.',
      ],
      loreQuote: 'Above the western shores of Gomti and the sea waves, the sacred flag of Dwarka rises.',
    },
    {
      id: 3,
      name: 'Ambaji Temple',
      title: 'Sacred Shakti Peeth of Gujarat',
      image: '/game/temples/3)Ambaji Temple.webp',
      answer: 'ambaji temple',
      aliases: ['ambaji', 'ambaji temple', 'maa amba', 'amba temple', 'gabbar'],
      hints: [
        'A famous pilgrimage destination dedicated to the Divine Mother.',
        'It is especially important to devotees of Shakti.',
        'It is situated in the northern part of Gujarat.',
        'Thousands of devotees visit this sacred place every year.',
        'It is associated with the worship of Goddess Amba.',
        'It is one of the important Shakti Peeth pilgrimage destinations.',
        'The nearby Gabbar Hill is another important place of worship.',
        'The temple is famous for its association with the sacred Shree Yantra.',
        'It is located near the Gujarat–Rajasthan border.',
        'This famous Goddess temple is situated in Banaskantha district of Gujarat.',
      ],
      loreQuote: 'Where the sacred Shree Yantra shines, the Mother’s grace guards every seeker.',
    },
    {
      id: 4,
      name: 'Amarnath',
      title: 'Himalayan Cave of Ice Shivalinga',
      image: '/game/temples/4)Amarnath Cave Shrine.webp',
      answer: 'amarnath',
      aliases: ['amarnath', 'amarnath cave', 'amarnath temple', 'amarnath shrine'],
      hints: [
        'A sacred destination hidden among high Himalayan mountains.',
        'Pilgrims undertake a challenging journey to reach this holy place.',
        'The surrounding landscape is known for its snow and glaciers.',
        'It is dedicated to Lord Shiva.',
        'Its shrine is naturally formed inside a cave.',
        'A naturally occurring ice formation is worshipped here.',
        'The ice formation is traditionally associated with a sacred symbol of Shiva.',
        'The annual pilgrimage usually takes place during the summer months.',
        'It is located in the Kashmir Himalayas.',
        'This famous cave shrine is known for its naturally formed ice Shivalinga.',
      ],
      loreQuote: 'In the high silence of frozen peaks, devotion melts every trial along the path.',
    },
    {
      id: 5,
      name: 'Prem Mandir',
      title: 'The Temple of Divine Love',
      image: '/game/temples/5)Prem Mandir.webp',
      answer: 'prem mandir',
      aliases: ['prem mandir', 'prem mandir vrindavan'],
      hints: [
        'A beautiful temple associated with divine love.',
        'It is located in a town famous for the childhood stories of Krishna.',
        'Its architecture looks especially stunning when illuminated at night.',
        'It is dedicated to Radha and Krishna.',
        'It features beautifully carved white stone architecture.',
        'Its walls depict scenes from Krishna\'s divine life.',
        'Colourful lighting makes the temple especially attractive after sunset.',
        'It is located in the holy town of Vrindavan.',
        'The temple\'s name represents divine affection and devotion.',
        'It is the magnificent white marble temple known as the Temple of Divine Love.',
      ],
      loreQuote: 'Carved in luminous white marble, every pillar sings of Vrindavan’s divine love.',
    },
    {
      id: 6,
      name: 'Ram Mandir',
      title: 'Sacred Birthplace Shrine of Ayodhya',
      image: '/game/temples/6)Ram Mandi.webp',
      answer: 'ram mandir',
      aliases: ['ram mandir', 'ram temple', 'ram janmabhoomi', 'ayodhya ram mandir'],
      hints: [
        'A sacred destination connected with one of India\'s greatest epics.',
        'It is associated with the birthplace of a revered prince.',
        'Millions of devotees consider it an important spiritual destination.',
        'It is dedicated to Lord Rama.',
        'It is situated in the ancient city of Ayodhya.',
        'The temple celebrates the birthplace of Maryada Purushottam.',
        'Its architecture follows the traditional Nagara style.',
        'Its construction became a major milestone in modern Indian history.',
        'It was consecrated in January 2024.',
        'It is the grand temple built at the birthplace of Lord Rama in Ayodhya.',
      ],
      loreQuote: 'In timeless Nagara stone, Ayodhya welcomes Maryada Purushottam home.',
    },
    {
      id: 7,
      name: 'Konark',
      title: 'The Cosmic Chariot of Surya',
      image: '/game/temples/7)Konark Sun Temple.webp',
      answer: 'konark',
      aliases: ['konark', 'konark sun temple', 'sun temple', 'konark temple', 'black pagoda'],
      hints: [
        'A magnificent monument that celebrates the power of nature.',
        'It is associated with a celestial source of light and energy.',
        'Its architecture resembles an enormous stone vehicle.',
        'It is dedicated to the Sun God.',
        'It is famous for its twelve pairs of elaborately carved stone wheels.',
        'The temple was built during the 13th century.',
        'Its design represents the Sun God\'s magnificent chariot.',
        'It is located in the coastal state of Odisha.',
        'It is a UNESCO World Heritage Site.',
        'It is the famous Odisha temple known as the Black Pagoda.',
      ],
      loreQuote: 'Time itself is carved in stone across the wheels of the sun.',
    },
    {
      id: 8,
      name: 'Badrinath',
      title: 'Vishnu’s Himalayan Sanctuary',
      image: '/game/temples/8)Badrinath Temple.webp',
      answer: 'badrinath',
      aliases: ['badrinath', 'badrinath temple', 'badri'],
      hints: [
        'A sacred destination surrounded by beautiful Himalayan scenery.',
        'It is one of the most important pilgrimage places in northern India.',
        'Devotees visit this place seeking blessings and spiritual peace.',
        'It is dedicated to Lord Vishnu.',
        'The temple is located beside the Alaknanda River.',
        'A hot water spring called Tapt Kund is found nearby.',
        'It is one of the four destinations of the Char Dham pilgrimage.',
        'Its main deity is worshipped in a black stone form.',
        'It is situated in the Chamoli district of Uttarakhand.',
        'It is the famous Himalayan Vishnu shrine located between the Nar and Narayan mountain ranges.',
      ],
      loreQuote: 'Silence reigns where Alaknanda whispers ancient mantras.',
    },
    {
      id: 9,
      name: 'Mahakaleshwar',
      title: 'Jyotirlinga of the Lord of Time',
      image: '/game/temples/9)Mahakaleshwar Temple.webp',
      answer: 'mahakaleshwar',
      aliases: ['mahakaleshwar', 'mahakaleshwar temple', 'mahakal', 'ujjain'],
      hints: [
        'A sacred destination where devotees gather to worship Lord Shiva.',
        'It is known for its powerful spiritual atmosphere.',
        'A special early-morning ritual attracts thousands of devotees.',
        'It is located in the holy city of Ujjain.',
        'It is one of the twelve Jyotirlingas.',
        'The temple is associated with the concept of time and eternity.',
        'Its presiding deity is worshipped as the Lord of Time.',
        'The famous Bhasma Aarti is performed here.',
        'It is situated near the sacred Shipra River.',
        'It is the Jyotirlinga shrine known as the Lord of Time.',
      ],
      loreQuote: 'Beyond the fleeting pulse of hours stands the eternal stillness of Mahakala.',
    },
    {
      id: 10,
      name: 'Somnath',
      title: 'The First of Twelve Jyotirlingas',
      image: '/game/temples/10)Somnath Temple.webp',
      answer: 'somnath',
      aliases: ['somnath', 'somnath temple', 'prabhas patan'],
      hints: [
        'A sacred destination standing close to the western coastline of India.',
        'It has witnessed centuries of devotion and historical change.',
        'Its location offers beautiful views of the Arabian Sea.',
        'It is dedicated to Lord Shiva.',
        'It is one of the twelve Jyotirlingas.',
        'The temple is situated in the Saurashtra region of Gujarat.',
        'It has been reconstructed several times throughout history.',
        'Its architecture features beautiful Chalukya-style stone carvings.',
        'It stands near Prabhas Patan in Gir Somnath district.',
        'It is the famous Shiva shrine traditionally known as the first among the twelve Jyotirlingas.',
      ],
      loreQuote: 'The ocean waves wash the feet of the immortal lingam.',
    },
    {
      id: 11,
      name: 'Tirupati',
      title: 'Hill Shrine of Lord Venkateswara',
      image: '/game/temples/11)Tirupati Balaji Temple.webp',
      answer: 'tirupati',
      aliases: ['tirupati', 'tirupati balaji', 'tirupati temple', 'tirupati balaji temple', 'balaji', 'venkateswara', 'tirumala'],
      hints: [
        'A famous pilgrimage destination located among seven sacred hills.',
        'Millions of devotees visit this place every year.',
        'It is associated with a divine form of Lord Vishnu.',
        'Devotees often offer their hair as an act of devotion.',
        'The temple is located in the Tirumala hills of Andhra Pradesh.',
        'Its deity is worshipped with great reverence as Srinivasa.',
        'The famous offering here is the delicious Tirupati Laddu.',
        'The temple is also known as the temple of Venkateswara.',
        'Its deity is popularly called Balaji.',
        'It is the world-famous hill shrine of Lord Venkateswara in Tirumala.',
      ],
      loreQuote: 'Surrender upon the seven hills brings quiet peace at his lotus feet.',
    },
    {
      id: 12,
      name: 'Akshardham',
      title: 'Swaminarayan Cultural Complex',
      image: '/game/temples/12)Akshardham Temple.webp',
      answer: 'akshardham',
      aliases: ['akshardham', 'akshardham temple', 'swaminarayan akshardham'],
      hints: [
        'A magnificent temple complex showcasing India\'s spiritual heritage.',
        'It celebrates the values and teachings of Hindu traditions.',
        'Its architecture features intricate stone carvings.',
        'It is associated with Bhagwan Swaminarayan.',
        'The temple showcases traditional Indian craftsmanship.',
        'Its complex includes exhibitions and cultural attractions.',
        'Beautiful gardens and musical fountain shows attract visitors.',
        'Its main monument is made primarily of pink sandstone and white marble.',
        'It is situated in the capital city of India.',
        'It is the famous Swaminarayan cultural temple complex in New Delhi.',
      ],
      loreQuote: 'Ancient craft lives on through timeless devotion in stone.',
    },
    {
      id: 13,
      name: 'Jagannath',
      title: 'The Sacred Shrine of Rath Yatra',
      image: '/game/temples/13)Jagannath Temple.webp',
      answer: 'jagannath',
      aliases: ['jagannath', 'jagannath temple', 'jagannath puri', 'puri temple', 'puri'],
      hints: [
        'A sacred destination famous for an extraordinary annual celebration.',
        'It is closely associated with three divine wooden figures.',
        'Millions of devotees gather here during a grand chariot festival.',
        'The festival is known as Rath Yatra.',
        'The three principal deities are worshipped together.',
        'The deities include Krishna, his brother and his sister.',
        'Its temple is famous for its enormous kitchen and Mahaprasad.',
        'It is located in the coastal town of Puri.',
        'Its main deities are Jagannath, Balabhadra and Subhadra.',
        'It is the famous Odisha shrine where the annual Rath Yatra takes place.',
      ],
      loreQuote: 'The Lord comes out into the streets to embrace every being.',
    },
    {
      id: 14,
      name: 'Kashi',
      title: 'The Golden Temple of Varanasi',
      image: '/game/temples/14)Kashi Vishwanath.webp',
      answer: 'kashi',
      aliases: ['kashi', 'kashi vishwanath', 'kashi vishwanath temple', 'vishwanath temple', 'varanasi', 'banaras'],
      hints: [
        'A city believed to be among the oldest continuously inhabited cities in the world.',
        'It is situated beside a sacred river.',
        'People travel here seeking spiritual liberation.',
        'It is one of the holiest cities associated with Lord Shiva.',
        'Its famous temple is dedicated to a form of Shiva.',
        'The temple is located near the sacred Ganga River.',
        'It is one of the twelve Jyotirlingas.',
        'The temple is famous for its golden spire.',
        'It is situated in Varanasi, Uttar Pradesh.',
        'It is the famous Jyotirlinga shrine dedicated to Lord Shiva, also called the Golden Temple of Varanasi.',
      ],
      loreQuote: 'Kashi is not placed on the earth, but on the trident of Shiva.',
    },
    {
      id: 15,
      name: 'Siddhivinayak',
      title: 'Shrine of the Remover of Obstacles',
      image: '/game/temples/15)Siddhivinayak Temple.webp',
      answer: 'siddhivinayak',
      aliases: ['siddhivinayak', 'siddhivinayak temple', 'siddhivinayak mumbai'],
      hints: [
        'A popular destination where devotees seek blessings before beginning important tasks.',
        'It is dedicated to the remover of obstacles.',
        'It attracts devotees from across India.',
        'Its main deity has an elephant-shaped head.',
        'It is dedicated to Lord Ganesha.',
        'The deity is famous for its distinctive trunk curving towards the right.',
        'Many celebrities and public figures visit this shrine.',
        'It is located in the Prabhadevi area.',
        'It is one of the most famous temples in Mumbai.',
        'It is the well-known Ganesha temple called Siddhivinayak.',
      ],
      loreQuote: 'Every auspicious beginning bows first before the grace of Ganapati.',
    },
    {
      id: 16,
      name: 'Vaishno Devi',
      title: 'Sacred Cave of the Trikuta Hills',
      image: '/game/temples/16)Vaishno Devi Temple.webp',
      answer: 'vaishno devi',
      aliases: ['vaishno devi', 'vaishno devi temple', 'mata vaishno devi', 'katra'],
      hints: [
        'A sacred pilgrimage destination located high in the mountains.',
        'Devotees undertake a challenging uphill journey to reach it.',
        'The pilgrimage is associated with the Divine Mother.',
        'It is located in the Trikuta mountain range.',
        'Pilgrims often chant a famous devotional slogan during the journey.',
        'The shrine is dedicated to Mata Vaishno Devi.',
        'Its holy cave is the central destination of the pilgrimage.',
        'The shrine is located near Katra in Jammu and Kashmir.',
        'Devotees traditionally worship three natural rock formations called Pindis.',
        'It is the famous mountain shrine reached by the pilgrimage route from Katra.',
      ],
      loreQuote: 'With every uphill step, devotion calls out to the Mother of Trikuta.',
    },
    {
      id: 17,
      name: 'Shirdi',
      title: 'Sanctuary of Shraddha and Saburi',
      image: '/game/temples/17)Sai Baba Temple.webp',
      answer: 'shirdi',
      aliases: ['shirdi', 'shirdi sai baba', 'sai baba temple', 'shirdi temple', 'sai baba'],
      hints: [
        'A spiritual destination associated with a saint known for compassion.',
        'People from different religions visit this place.',
        'Its teachings emphasize faith and patience.',
        'Devotees gather to seek blessings from a revered spiritual master.',
        'The saint associated with this place lived a simple life.',
        'His famous teachings include Shraddha and Saburi.',
        'The sacred mosque associated with him is called Dwarkamai.',
        'The saint\'s Samadhi shrine is the main pilgrimage attraction.',
        'It is located in Maharashtra.',
        'It is the famous pilgrimage destination dedicated to Sai Baba.',
      ],
      loreQuote: 'Faith and patience open every heart to boundless compassion.',
    },
    {
      id: 18,
      name: 'Meenakshi Temple',
      title: 'Gopuram Towers of Madurai',
      image: '/game/temples/18)Meenakshi Temple.webp',
      answer: 'meenakshi temple',
      aliases: ['meenakshi', 'meenakshi temple', 'meenakshi amman', 'madurai'],
      hints: [
        'A magnificent temple famous for its colourful architecture.',
        'It is dedicated to a divine royal couple.',
        'Its architecture is a masterpiece of South Indian temple design.',
        'The main goddess is associated with a fish-shaped eye symbol.',
        'It is dedicated to Goddess Meenakshi and Lord Sundareswarar.',
        'Its towering entrance structures are decorated with thousands of colourful sculptures.',
        'It has several impressive gopurams.',
        'The temple is famous for its Hall of a Thousand Pillars.',
        'It is located in Madurai, Tamil Nadu.',
        'It is the famous Tamil Nadu temple known for Goddess Meenakshi and its magnificent colourful towers.',
      ],
      loreQuote: 'Color and sacred architecture embrace millions of seekers.',
    },
    {
      id: 19,
      name: 'Palitana',
      title: 'Marble Temples of Shatrunjaya Hill',
      image: '/game/temples/19)Palitana.webp',
      answer: 'palitana',
      aliases: ['palitana', 'palitana temples', 'shatrunjaya', 'palitana temple'],
      hints: [
        'A sacred destination especially important to followers of Jainism.',
        'It is known for its extraordinary collection of religious monuments.',
        'Pilgrims climb thousands of steps to reach its sacred summit.',
        'It is located on a hill in Gujarat.',
        'The temples are built mainly from beautifully carved white marble.',
        'The hill is considered one of the holiest Jain pilgrimage sites.',
        'It contains hundreds of Jain temples and shrines.',
        'The main temple is associated with the first Jain Tirthankara.',
        'It is located on Shatrunjaya Hill near the town of Palitana.',
        'It is the famous Jain pilgrimage destination in Gujarat where devotees climb Shatrunjaya Hill.',
      ],
      loreQuote: 'Upon Shatrunjaya’s marble summit, silence and non-violence touch the sky.',
    },
    {
      id: 20,
      name: 'Dakor',
      title: 'Abode of Lord Ranchhodraiji',
      image: '/game/temples/20)Dakor.webp',
      answer: 'dakor',
      aliases: ['dakor', 'dakor temple', 'ranchhodraiji', 'ranchhodraiji temple'],
      hints: [
        'A famous pilgrimage destination in Gujarat.',
        'It is associated with a beloved form of Lord Krishna.',
        'Devotees visit this place to seek blessings and spiritual happiness.',
        'It is particularly famous for its Krishna worship.',
        'Its principal deity is worshipped as Ranchhodraiji.',
        'The temple has beautiful traditional architecture.',
        'It is especially crowded during festivals such as Janmashtami and Sharad Purnima.',
        'It is situated in the Kheda district of Gujarat.',
        'The temple is famous for its association with Lord Ranchhodraiji.',
        'It is the famous Gujarat pilgrimage town known for the Ranchhodraiji Temple.',
      ],
      loreQuote: 'Hearts gathered in devotion find joy at the feet of Ranchhodraiji.',
    },
  ],
  culture: [
    {
      id: 1,
      name: 'Bharatanatyam',
      title: 'Classical Dance of Grace & Mudras',
      image: '/game/indian culture/INDIAN CULTURE/1.Bharatanatyam.webp',
      answer: 'bharatanatyam',
      aliases: ['bharatanatyam', 'bharatnatyam', 'bharata natyam'],
      hints: [
        'Stories without spoken words.',
        'Every movement has meaning.',
        'Rhythm, expressions and graceful movements.',
        'Originated in South Indian temples.',
        'Eyes and hands tell stories.',
        'Depicts stories of Hindu deities.',
        'One of India\'s oldest classical dances.',
        'Famous in Tamil Nadu.',
        'Silk costumes and ankle bells.',
        'Classical dance with expressive hand gestures.',
      ],
      loreQuote: 'Where the eye follows the hand, the mind follows the heart into stillness.',
    },
    {
      id: 2,
      name: 'Ghoomar',
      title: 'Royal Spinning Folk Dance',
      image: '/game/indian culture/INDIAN CULTURE/2.Ghoomar.webp',
      answer: 'ghoomar',
      aliases: ['ghoomar', 'ghumar'],
      hints: [
        'Happiness expressed through movement.',
        'A dance of celebration.',
        'Colourful skirts spin in circles.',
        'Popular during festive occasions.',
        'Traditionally performed by women.',
        'Connected to Rajasthan\'s royal heritage.',
        'Long, colourful traditional skirts.',
        'Graceful circular movements.',
        'Spinning skirts resemble colourful flowers.',
        'Famous Rajasthani spinning folk dance.',
      ],
      loreQuote: 'Swirling like desert blossoms, every turn celebrates joy and heritage.',
    },
    {
      id: 3,
      name: 'Garba',
      title: 'Sacred Circle Dance of Navratri',
      image: '/game/indian culture/INDIAN CULTURE/3.Garba.webp',
      answer: 'garba',
      aliases: ['garba', 'dandiya', 'garba dance'],
      hints: [
        'Celebration through rhythmic movements.',
        'Dancing brings everyone together.',
        'Circles symbolise unity.',
        'Popular during nine festive nights.',
        'Groups dance after sunset.',
        'Dedicated to Goddess Amba.',
        'A famous Gujarati tradition.',
        'Performed in circular formations.',
        'Chaniya choli and kediyu outfits.',
        'Popular Gujarati dance during Navratri.',
      ],
      loreQuote: 'Around the glowing earthen lamp, circles of devotion move as one.',
    },
    {
      id: 4,
      name: 'Bhangra',
      title: 'Harvest Dance of Punjab',
      image: '/game/indian culture/INDIAN CULTURE/4. Bhangra.webp',
      answer: 'bhangra',
      aliases: ['bhangra', 'bhangra dance'],
      hints: [
        'Full of energy and joy.',
        'Celebrations come alive through dancing.',
        'Known for energetic movements.',
        'Connected with farming communities.',
        'Celebrates the harvest season.',
        'Originated in Punjab.',
        'Famous for jumps and shoulder movements.',
        'Accompanied by powerful drumbeats.',
        'Colourful outfits and turbans.',
        'Energetic Punjabi dance during Baisakhi.',
      ],
      loreQuote: 'When the golden wheat is harvested, joy leaps to the beat of the dhol.',
    },
    {
      id: 5,
      name: 'Dhol',
      title: 'Double-Sided Folk Drum',
      image: '/game/indian culture/INDIAN CULTURE/5. Dhol.webp',
      answer: 'dhol',
      aliases: ['dhol', 'punjabi dhol', 'drum'],
      hints: [
        'Celebrations have powerful beats.',
        'Rhythm brings people together.',
        'Music made through striking.',
        'A traditional percussion instrument.',
        'Played during weddings and festivals.',
        'Popular in Punjabi folk music.',
        'Has two playing surfaces.',
        'Played using sticks.',
        'Accompanies energetic Bhangra performances.',
        'Famous double-sided Punjabi drum.',
      ],
      loreQuote: 'One resonant strike turns a quiet courtyard into a festival.',
    },
    {
      id: 6,
      name: 'Sitar',
      title: 'Resonant String Instrument',
      image: '/game/indian culture/INDIAN CULTURE/6. Sitar.webp',
      answer: 'sitar',
      aliases: ['sitar', 'sitar instrument'],
      hints: [
        'Creates beautiful musical melodies.',
        'Strings produce enchanting sounds.',
        'Played using fingers.',
        'Used in classical Indian music.',
        'Popular in Hindustani music.',
        'Produces rich, resonant sounds.',
        'Has a long neck and strings.',
        'Contains resonating strings.',
        'Associated with Ravi Shankar.',
        'Traditional Indian long-necked string instrument.',
      ],
      loreQuote: 'Sympathetic strings echo the subtle moods of dawn and dusk.',
    },
    {
      id: 7,
      name: 'Shehnai',
      title: 'Auspicious Reed Wind Instrument',
      image: '/game/indian culture/INDIAN CULTURE/7. Shehnai.webp',
      answer: 'shehnai',
      aliases: ['shehnai', 'shahnai', 'shenai'],
      hints: [
        'Music welcomes special occasions.',
        'Announces celebrations through melodies.',
        'Played using breath.',
        'Common at auspicious occasions.',
        'Heard at traditional Indian weddings.',
        'Belongs to wind instruments.',
        'Produces sound through a reed.',
        'Long body with flared end.',
        'Associated with Bismillah Khan.',
        'Traditional Indian wedding wind instrument.',
      ],
      loreQuote: 'Its clear golden notes bless beginnings with auspicious harmony.',
    },
    {
      id: 8,
      name: 'Bansuri',
      title: 'Sacred Bamboo Flute',
      image: '/game/indian culture/INDIAN CULTURE/8. Bansuri (Flute).webp',
      answer: 'bansuri',
      aliases: ['bansuri', 'flute', 'bansuri flute', 'murali'],
      hints: [
        'Nature inspires beautiful melodies.',
        'Simple yet magical musical sounds.',
        'Played using breath.',
        'Used in classical Indian music.',
        'Associated with Lord Krishna.',
        'Traditionally made from bamboo.',
        'Air produces its melody.',
        'Has several finger holes.',
        'Krishna is often shown holding it.',
        'Traditional Indian bamboo flute.',
      ],
      loreQuote: 'Empty bamboo filled with breath becomes pure celestial song.',
    },
    {
      id: 9,
      name: 'Clay Pot',
      title: 'Earthen Craft of the Potter’s Wheel',
      image: '/game/indian culture/INDIAN CULTURE/9. Clay Pot.webp',
      answer: 'clay pot',
      aliases: ['clay pot', 'matka', 'ghada', 'earthen pot', 'mitti ka ghada', 'pot'],
      hints: [
        'Made from natural materials.',
        'An ancient household object.',
        'Shaped by skilled hands.',
        'Made using earth.',
        'Used in Indian households.',
        'Created by traditional artisans.',
        'Shaped using a spinning wheel.',
        'Keeps drinking water cool.',
        'Usually reddish-brown.',
        'Traditional earthen water container.',
      ],
      loreQuote: 'Earth, water, and fire unite to keep summer water sweet and cool.',
    },
    {
      id: 10,
      name: 'Stone Carving',
      title: 'Timeless Temple Sculpture Art',
      image: '/game/indian culture/INDIAN CULTURE/10. Stone Carving.webp',
      answer: 'stone carving',
      aliases: ['stone carving', 'stone sculpture', 'stone art', 'carving'],
      hints: [
        'Beauty hidden in rough surfaces.',
        'Patience creates masterpieces.',
        'Art through removing material.',
        'Decorates ancient structures.',
        'Important in Indian architecture.',
        'Seen in ancient temples.',
        'Uses chisels and hammers.',
        'Creates detailed sculptures.',
        'Decorated temple pillars and walls.',
        'Art of shaping and sculpting stone.',
      ],
      loreQuote: 'Guided by devotion and chisel, silent rock awakens into living art.',
    },
    {
      id: 11,
      name: 'Kathputli',
      title: 'Rajasthani String-Puppet Tradition',
      image: '/game/indian culture/INDIAN CULTURE/11. Kathputli (Rajasthani Puppets).webp',
      answer: 'kathputli',
      aliases: ['kathputli', 'putli', 'puppet', 'puppets', 'rajasthani puppet', 'string puppet'],
      hints: [
        'Stories brought to life.',
        'Performers control the characters.',
        'Movement through invisible connections.',
        'Traditional Indian entertainment.',
        'Famous in Rajasthan.',
        'Narrates folk tales and legends.',
        'Characters made from wood and fabric.',
        'Controlled using strings.',
        'Features kings and queens.',
        'Traditional Rajasthani string-puppet art.',
      ],
      loreQuote: 'Carved wood and vibrant silk dance through stories passed across generations.',
    },
    {
      id: 12,
      name: 'Kathakali',
      title: 'Classical Dance-Drama of Kerala',
      image: '/game/indian culture/INDIAN CULTURE/12. Kathakali.webp',
      answer: 'kathakali',
      aliases: ['kathakali', 'kathakkali'],
      hints: [
        'Expressions tell powerful stories.',
        'Appearance communicates emotions.',
        'A performance like a painting.',
        'Originated in Kerala.',
        'Combines dance, drama and music.',
        'Depicts stories from Indian epics.',
        'Requires elaborate preparation.',
        'Colourful costumes and facial makeup.',
        'Green makeup represents noble characters.',
        'Famous Kerala classical dance-drama.',
      ],
      loreQuote: 'Behind vivid crowns and green chutti, every glance speaks an epic.',
    },
    {
      id: 13,
      name: 'Lavani',
      title: 'Vibrant Folk Dance of Maharashtra',
      image: '/game/indian culture/INDIAN CULTURE/13.Lavani.webp',
      answer: 'lavani',
      aliases: ['lavani', 'lavni'],
      hints: [
        'Rhythm brings performances alive.',
        'Stories through music and dance.',
        'Expressive and energetic movements.',
        'Popular in Maharashtra.',
        'Combines dance, music and storytelling.',
        'Songs explore love and society.',
        'Performers wear traditional sarees.',
        'Accompanied by a dholki.',
        'Known for expressive footwork.',
        'Famous Maharashtrian folk dance.',
      ],
      loreQuote: 'Swift footwork and lyrical poetry move in step with the dholki.',
    },
    {
      id: 14,
      name: 'Kutch Embroidery',
      title: 'Mirror-Work Textile Craft of Gujarat',
      image: '/game/indian culture/INDIAN CULTURE/14.Kutch Embroidery.webp',
      answer: 'kutch embroidery',
      aliases: ['kutch embroidery', 'kutchi embroidery', 'embroidery', 'mirror work', 'kutch work'],
      hints: [
        'Beauty in tiny details.',
        'Creativity transforms ordinary fabric.',
        'Colourful traditional patterns.',
        'Originated in Gujarat.',
        'Famous in the Kutch region.',
        'Different communities have unique designs.',
        'Uses colourful threads.',
        'Decorative mirrors enhance designs.',
        'Features flowers and geometric patterns.',
        'Gujarati embroidery famous for mirror work.',
      ],
      loreQuote: 'Bright threads and tiny mirrors capture desert sunlight on woven cloth.',
    },
    {
      id: 15,
      name: 'Rangoli',
      title: 'Auspicious Threshold Floor Art',
      image: '/game/indian culture/INDIAN CULTURE/15.Rangoli.webp',
      answer: 'rangoli',
      aliases: ['rangoli', 'kolam', 'alpana'],
      hints: [
        'Beauty begins at home.',
        'Floors become colourful canvases.',
        'Colours create beautiful patterns.',
        'Popular during Indian festivals.',
        'Welcomes guests and good fortune.',
        'Especially popular during Diwali.',
        'Created near entrances.',
        'Uses powders, flowers and rice.',
        'Features geometric and floral designs.',
        'Traditional colourful Indian floor decoration.',
      ],
      loreQuote: 'At the doorstep, vibrant petals and symmetry invite joy inside.',
    },
    {
      id: 16,
      name: 'Wooden Toys',
      title: 'Lacquered Artisanal Playthings',
      image: '/game/indian culture/INDIAN CULTURE/16.Wooden Toys.webp',
      answer: 'wooden toys',
      aliases: ['wooden toys', 'channapatna toys', 'channapatna', 'wooden toy'],
      hints: [
        'Handmade childhood memories.',
        'Traditional creations bring joy.',
        'Natural materials become playthings.',
        'Made by skilled artisans.',
        'Famous in Channapatna.',
        'Uses wood as its material.',
        'Shaped using turning techniques.',
        'Bright colours and smooth finishes.',
        'Karnataka\'s colourful lacquered creations.',
        'Traditional handcrafted wooden playthings.',
      ],
      loreQuote: 'Warm ivory wood and natural lacquer turn craft into childhood wonder.',
    },
    {
      id: 17,
      name: 'Patan Patola',
      title: 'Double-Ikat Silk Heritage of Gujarat',
      image: '/game/indian culture/INDIAN CULTURE/17.Patan Patola.webp',
      answer: 'patan patola',
      aliases: ['patan patola', 'patola', 'patola saree', 'patola silk'],
      hints: [
        'Beauty requires patience.',
        'Precision creates intricate patterns.',
        'Designs begin before weaving.',
        'Originated in Gujarat.',
        'Famous in Patan.',
        'Symbol of luxury and heritage.',
        'Threads dyed before weaving.',
        'Known for precise patterns.',
        'Features flowers and geometric designs.',
        'Famous Gujarati double-ikat silk textile.',
      ],
      loreQuote: 'Every dyed thread aligns before the loom weaves royal symmetry.',
    },
    {
      id: 18,
      name: 'Charkha',
      title: 'The Spinning Wheel of Self-Reliance',
      image: '/game/indian culture/INDIAN CULTURE/18.Charkha.webp',
      answer: 'charkha',
      aliases: ['charkha', 'spinning wheel', 'gandhi charkha'],
      hints: [
        'Small actions create big changes.',
        'A symbol of independence.',
        'A simple tool with great significance.',
        'Connected with traditional fabric-making.',
        'Important in India\'s freedom movement.',
        'Promoted by Mahatma Gandhi.',
        'Converts cotton into thread.',
        'Works through a rotating wheel.',
        'Symbolises Swadeshi and self-reliance.',
        'Gandhi\'s famous traditional spinning wheel.',
      ],
      loreQuote: 'Each gentle turn spins dignity, patience, and self-reliance.',
    },
    {
      id: 19,
      name: 'Bamboo Craft',
      title: 'Woven Natural Artistry',
      image: '/game/indian culture/INDIAN CULTURE/19.Bamboo Craft.webp',
      answer: 'bamboo craft',
      aliases: ['bamboo craft', 'bamboo', 'bamboo weaving', 'bamboo art'],
      hints: [
        'Nature provides useful materials.',
        'Plants become beautiful creations.',
        'Strong yet flexible material.',
        'Practised across India.',
        'Popular in northeastern communities.',
        'Creates everyday household products.',
        'Uses thin natural strips.',
        'Strips are woven together.',
        'Makes baskets, mats and furniture.',
        'Traditional handicraft made using bamboo.',
      ],
      loreQuote: 'Flexible forest reeds weave together into enduring utility and grace.',
    },
    {
      id: 20,
      name: 'Theyyam',
      title: 'Sacred Ritual Performance of Kerala',
      image: '/game/indian culture/INDIAN CULTURE/20.Theyyam.webp',
      answer: 'theyyam',
      aliases: ['theyyam', 'they yam', 'kaliyattam'],
      hints: [
        'Tradition connects people with beliefs.',
        'A powerful cultural performance.',
        'Colours, music and rituals.',
        'Originated in northern Kerala.',
        'Combines dance, music and devotion.',
        'Honours local deities and spirits.',
        'Requires elaborate preparation.',
        'Features red face painting and headgear.',
        'Performer embodies a deity.',
        'Sacred ritual performance of Kerala.',
      ],
      loreQuote: 'Amid sacred drums and blazing crimson crowns, living myth steps into the courtyard.',
    },
  ],
};

const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'gold-crown',
    name: 'Sacred Gold Crown (मुकुट)',
    category: 'Jewelry',
    price: 100,
    forCategory: ['ramayana', 'mahabharata', 'temples'],
    icon: '',
    rarity: 'Epic',
    description: 'Consecrated golden crown adorned with navaratna gems, worn by kings and divine beings.',
    benefit: '+20% bonus coins awarded on all first-try character guesses.',
  },
  {
    id: 'peacock-feather',
    name: 'Peacock Feather (मयूरपिच्छ)',
    category: 'Accessory',
    price: 50,
    forCategory: ['mahabharata', 'culture'],
    icon: '',
    rarity: 'Rare',
    description: 'Radiant feather mirroring Sri Krishna’s divine headpiece, symbol of equanimity and joy.',
    benefit: 'Unlocks a radiant golden halo frame around your seeker avatar.',
  },
  {
    id: 'royal-bow',
    name: 'Kodikanda Divine Bow (कोदण्ड)',
    category: 'Weapon',
    price: 150,
    forCategory: ['ramayana', 'mahabharata'],
    icon: '',
    rarity: 'Legendary',
    description: 'Celestial bow of Sri Rama forged to protect cosmic truth and pierce the veil of illusion.',
    benefit: 'Reduces incorrect guess coin penalties by 50%.',
  },
  {
    id: 'floral-garland',
    name: 'Vanamala / Tulsi Japa Mala',
    category: 'Relic',
    price: 60,
    forCategory: ['ramayana', 'mahabharata', 'ayurveda', 'temples', 'culture'],
    icon: '',
    rarity: 'Common',
    description: '108 pure holy basil and lotus seed beads consecrated for steadying meditative focus.',
    benefit: 'Emits a soothing singing bowl vibration upon every correct puzzle move.',
  },
  {
    id: 'temple-bell',
    name: 'Conch & Divine Bell (शङ्ख घण्टा)',
    category: 'Decoration',
    price: 80,
    forCategory: ['temples', 'culture', 'ramayana'],
    icon: '',
    rarity: 'Rare',
    description: 'Sacred brass temple bell that disperses negative thoughts and brings sattvic clarity.',
    benefit: 'Automatically flashes the next correct tile in green when requested.',
  },
  {
    id: 'herbal-pot',
    name: 'Amrita Rasayana Pot (कलश)',
    category: 'Relic',
    price: 70,
    forCategory: ['ayurveda', 'culture'],
    icon: '',
    rarity: 'Rare',
    description: 'Golden urn holding botanical nectar formulated by Sage Charaka and Lord Dhanvantari.',
    benefit: 'Provides a free letter clue whenever you need assistance guessing a name.',
  },
  {
    id: 'gold-plating',
    name: 'Temple Gold Leafing (सुवर्ण लेपन)',
    category: 'Decoration',
    price: 200,
    forCategory: ['temples', 'ramayana', 'mahabharata'],
    icon: '',
    rarity: 'Legendary',
    description: 'Pure 24-karat gold leafing mirroring the glowing spires of Kashi and Somnath.',
    benefit: 'Transforms the avatar preview with a shimmering golden cosmic aura.',
  },
  {
    id: 'rudraksha-patanjali',
    name: 'Five-Mukhi Rudraksha of Patanjali',
    category: 'Relic',
    price: 120,
    forCategory: ['culture', 'temples', 'ayurveda'],
    icon: '',
    rarity: 'Epic',
    description: 'Sacred seed infused with the vibrational silence of the Yoga Sutras.',
    benefit: 'Earns 2x XP points for all completed jigsaw puzzle levels.',
  },
];

// Audio tone synthesizer using Web Audio API
function playSound(type: 'slide' | 'hint' | 'guess_correct' | 'level_win' | 'buy') {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;

    if (type === 'slide') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'hint') {
      [528, 660, 792].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.12, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.45);
      });
    } else if (type === 'guess_correct' || type === 'level_win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.15, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.55);
      });
    } else if (type === 'buy') {
      [987.77, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.14, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.35);
      });
    }
  } catch {
    // Autoplay policy or unsupported audio context
  }
}

// Difficulty & grid size helper by level (1–7: 3x3, 8–14: 4x4, 15–20: 5x5)
function getDifficultyInfo(levelId: number): { gridSize: number; label: string } {
  if (levelId <= 7) return { gridSize: 3, label: 'Easy' };
  if (levelId <= 14) return { gridSize: 4, label: 'Medium' };
  return { gridSize: 5, label: 'Hard' };
}

function getGridSizeForLevel(levelId: number): number {
  return getDifficultyInfo(levelId).gridSize;
}

// Browser image preloader + decoder cache for instant puzzle rendering
const preloadedImageUrls = new Set<string>();
const preloadPromises = new Map<string, Promise<void>>();

function isGameImageReady(rawPath?: string): boolean {
  if (!rawPath) return false;
  return preloadedImageUrls.has(encodeURI(rawPath));
}

function preloadGameImage(rawPath?: string): Promise<void> {
  if (typeof window === 'undefined' || !rawPath) return Promise.resolve();
  const url = encodeURI(rawPath);
  if (preloadedImageUrls.has(url)) return Promise.resolve();

  const existing = preloadPromises.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';
    const finish = () => {
      preloadedImageUrls.add(url);
      preloadPromises.delete(url);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;
  });

  preloadPromises.set(url, promise);
  return promise;
}

// Fixed slot-to-hint mapping (slot 0 -> Hint 1, slot 1 -> Hint 2, etc.)
function getFixedHintIndexForSlot(slotIdx: number, totalHints: number): number | null {
  if (totalHints <= 0 || slotIdx < 0) return null;
  return slotIdx % totalHints;
}

// Solvable NxN shuffle logic
function generateSolvableBoard(gridSize = 3): number[] {
  const totalSlots = gridSize * gridSize;
  const board = Array.from({ length: totalSlots }, (_, i) => (i === totalSlots - 1 ? -1 : i));
  let emptyIdx = totalSlots - 1;
  let prevEmptyIdx = -1;
  const numMoves = gridSize === 3 ? 60 : gridSize === 4 ? 140 : gridSize === 5 ? 240 : 360;

  for (let i = 0; i < numMoves; i++) {
    const row = Math.floor(emptyIdx / gridSize);
    const col = emptyIdx % gridSize;
    const neighbors: number[] = [];
    if (row > 0) neighbors.push(emptyIdx - gridSize);
    if (row < gridSize - 1) neighbors.push(emptyIdx + gridSize);
    if (col > 0) neighbors.push(emptyIdx - 1);
    if (col < gridSize - 1) neighbors.push(emptyIdx + 1);

    const nonBacktracking = neighbors.filter((n) => n !== prevEmptyIdx);
    const pool = nonBacktracking.length > 0 ? nonBacktracking : neighbors;
    const pick = pool[Math.floor(Math.random() * pool.length)];

    board[emptyIdx] = board[pick];
    board[pick] = -1;
    prevEmptyIdx = emptyIdx;
    emptyIdx = pick;
  }

  // Guarantee the board does not start already solved
  const isSolved = board.every((val, idx) => (idx === totalSlots - 1 ? val === -1 : val === idx));
  if (isSolved && totalSlots >= 4) {
    const swapTarget = emptyIdx === totalSlots - 1 ? totalSlots - 2 : totalSlots - 1;
    board[emptyIdx] = board[swapTarget];
    board[swapTarget] = -1;
  }

  return board;
}

// ---------------------------------------------------------------------------
// SAGA MAP COORDINATES & PATH GENERATORS (RESPONSIVE DUAL-LAYOUT)
// ---------------------------------------------------------------------------

// Symmetrical Sine-Wave Level Path: 20 points across x = 4%..96%, y = 50% - 34% * sin(t * 2π)
const SINE_SVG_W = 1140;
const SINE_SVG_H = 380;

function getSinePercentPoint(t: number) {
  const xPct = 4 + t * 92;
  const yPct = 50 - 34 * Math.sin(t * 2 * Math.PI);
  return { xPct, yPct };
}

const DESKTOP_MAP_POINTS = Array.from({ length: 20 }, (_, i) => {
  const t = i / 19;
  const { xPct, yPct } = getSinePercentPoint(t);
  return {
    xPct,
    yPct,
    x: Math.round(((xPct / 100) * SINE_SVG_W) * 100) / 100,
    y: Math.round(((yPct / 100) * SINE_SVG_H) * 100) / 100,
  };
});

function getSineSampledPath(maxT: number, steps = 96) {
  const clampedT = Math.max(0, Math.min(1, maxT));
  const count = Math.max(2, steps);
  const parts: string[] = [];
  for (let s = 0; s <= count; s++) {
    const t = (s / count) * clampedT;
    const { xPct, yPct } = getSinePercentPoint(t);
    const x = Math.round(((xPct / 100) * SINE_SVG_W) * 100) / 100;
    const y = Math.round(((yPct / 100) * SINE_SVG_H) * 100) / 100;
    parts.push(`${s === 0 ? 'M' : 'L'} ${x},${y}`);
  }
  return parts.join(' ');
}

// Mobile Only (< 768px) Vertical Top-to-Bottom Sine-Wave Path (380 x 1620)
const MOBILE_SINE_W = 380;
const MOBILE_SINE_H = 1620;

function getMobileVerticalSinePoint(t: number) {
  const xPct = 50 + 26 * Math.sin(t * 0.65);
  const yPx = 48 + t * 80;
  return { xPct, yPx };
}

const MOBILE_MAP_POINTS = Array.from({ length: 20 }, (_, i) => getMobileVerticalSinePoint(i));

function getMobileVerticalSinePath(maxIndex: number, steps = 140) {
  const clampedMax = Math.max(0, Math.min(19, maxIndex));
  const count = Math.max(2, steps);
  const parts: string[] = [];
  for (let s = 0; s <= count; s++) {
    const t = (s / count) * clampedMax;
    const { xPct, yPx } = getMobileVerticalSinePoint(t);
    const x = Math.round(((xPct / 100) * MOBILE_SINE_W) * 100) / 100;
    const y = Math.round(yPx * 100) / 100;
    parts.push(`${s === 0 ? 'M' : 'L'} ${x},${y}`);
  }
  return parts.join(' ');
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------------------------

export default function GamificationPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { lang } = useLanguage();
  const g = SITE_I18N[lang].games;
  const getCatI18n = (catId: string, fallbackName: string, fallbackSub: string) => {
    const key = catId === 'ramayana' ? 'ramayan' : catId === 'mahabharata' ? 'mahabharat' : catId;
    return g.categories[key] || { name: fallbackName, subtitle: fallbackSub };
  };
  const guestUser = useMemo(
    () => ({
      id: 'guest_seeker',
      displayName: 'Seeker',
      email: 'seeker@aigurukul.org',
    }),
    []
  );
  const activeUser = user || guestUser;


  // Screen State
  const [screen, setScreen] = useState<'categories' | 'saga-map' | 'puzzle-play' | 'boutique'>('categories');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>('ramayana');
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [sagaViewMode, setSagaViewMode] = useState<'map' | 'grid'>('map');

  // Persistent Game State (Per Authenticated User)
  const [coins, setCoins] = useState<number>(100);
  const [unlockedLevels, setUnlockedLevels] = useState<Record<GameCategory, number>>({
    ramayana: 20,
    mahabharata: 20,
    ayurveda: 20,
    temples: 20,
    culture: 20,
  });
  const [selectedLevelByCategory, setSelectedLevelByCategory] = useState<
    Partial<Record<GameCategory, number>>
  >({});
  const [completedLevels, setCompletedLevels] = useState<string[]>([]);
  const [guessedLevels, setGuessedLevels] = useState<string[]>([]);
  const [inventory, setInventory] = useState<{ id: string; equipped: boolean }[]>([
    { id: 'gold-crown', equipped: true },
  ]);
  const [userLoaded, setUserLoaded] = useState<boolean>(false);
  const loadedGameUserIdRef = useRef<string | null>(null);
  const gameAuthEpochRef = useRef<number>(0);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false);

  // Audio / Sound & Music toggles + Pause state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const musicAudioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!musicEnabled || isPaused) {
      if (musicAudioCtxRef.current) {
        musicAudioCtxRef.current.close().catch(() => {});
        musicAudioCtxRef.current = null;
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 136.1; // Calm Om/tanpura drone frequency
      gain.gain.value = 0.015;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      musicAudioCtxRef.current = ctx;
      return () => {
        ctx.close().catch(() => {});
        if (musicAudioCtxRef.current === ctx) musicAudioCtxRef.current = null;
      };
    } catch {
      // Ignore Web Audio errors when autoplay is blocked
    }
  }, [musicEnabled, isPaused]);

  useEffect(() => {
    if (!showSettingsMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest('[data-settings-menu="true"]')) return;
      setShowSettingsMenu(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSettingsMenu(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSettingsMenu]);

  // Tutorial Modal
  const [showTutorial, setShowTutorial] = useState<boolean>(false);

  // Jigsaw Puzzle State (Dynamic NxN grid by level difficulty)
  const [boardState, setBoardState] = useState<number[]>([0, 1, 2, 3, 4, 5, 6, 7, -1]);
  const [revealedHints, setRevealedHints] = useState<{ index: number; text: string }[]>([]);
  const unlockedHintIndicesRef = useRef<Set<number>>(new Set());
  const hintModalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentGuessPoints, setCurrentGuessPoints] = useState<number>(100);
  const [guessInput, setGuessInput] = useState<string>('');
  const [guessSuccess, setGuessSuccess] = useState<boolean>(false);
  const [guessStatus, setGuessStatus] = useState<'idle' | 'correct' | 'incorrect' | 'empty'>('idle');
  const [guessFeedback, setGuessFeedback] = useState<string | null>(null);
  const [puzzleWon, setPuzzleWon] = useState<boolean>(false);
  const [isPuzzleImageReady, setIsPuzzleImageReady] = useState<boolean>(true);
  const [showClue, setShowClue] = useState<boolean>(false);
  const [activeHintModal, setActiveHintModal] = useState<string | null>(null);

  // Free Swap vs Slide Mode (Default: Swap Mode; age-friendly toggle)
  const [swapMode, setSwapMode] = useState<boolean>(true);
  const [selectedPieceIdx, setSelectedPieceIdx] = useState<number | null>(null);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 3D Avatar Tilt & Mobile Active Map Node Auto-Scroll refs
  const avatarCardRef = useRef<HTMLDivElement>(null);
  const mobileActiveNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (screen !== 'saga-map' || sagaViewMode !== 'map') return;
    if (window.innerWidth >= 768) return;

    const timer = window.setTimeout(() => {
      mobileActiveNodeRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);

    return () => window.clearTimeout(timer);
  }, [screen, sagaViewMode, selectedCategory]);

  // Quick Demo Seeker Switcher (Allows testing multiple isolated user tracks directly)
  const loginAsDemoUser = (demoType: 'user1' | 'user2') => {
    const demoProfiles = {
      user1: {
        id: 'seeker_user_1',
        email: 'user1@gurukul.ai',
        displayName: 'Seeker Arjuna (User 1)',
        role: 'scholar' as const,
        preferences: { defaultPersona: 'krishna' as const, language: 'en' as const, notificationsEnabled: true },
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      user2: {
        id: 'seeker_user_2',
        email: 'user2@gurukul.ai',
        displayName: 'Seeker Draupadi (User 2)',
        role: 'scholar' as const,
        preferences: { defaultPersona: 'krishna' as const, language: 'en' as const, notificationsEnabled: true },
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };
    const target = demoProfiles[demoType];
    localStorage.setItem('aigurukul_user', JSON.stringify(target));
    localStorage.setItem('aigurukul_access_token', `demo_token_${demoType}`);
    window.dispatchEvent(new CustomEvent('aigurukul_auth_state_changed', { detail: { user: target } }));
    showToast(`Welcomed ${target.displayName}! Loaded isolated saga track.`);
  };

  const computeUnlockedLevelsMap = (_completed: string[]): Record<GameCategory, number> => ({
    ramayana: 20,
    mahabharata: 20,
    ayurveda: 20,
    temples: 20,
    culture: 20,
  });

  const getFirstUncompletedLevel = (cat: GameCategory, completed: string[]): number | null => {
    for (let lvl = 1; lvl <= 20; lvl++) {
      if (!completed.includes(`${cat}-${lvl}`)) {
        return lvl;
      }
    }
    return null;
  };

  const getHighestContiguousCompleted = (cat: GameCategory, completed: string[]): number => {
    let highest = 0;
    for (let lvl = 1; lvl <= 20; lvl++) {
      if (completed.includes(`${cat}-${lvl}`)) {
        highest = lvl;
      } else {
        break;
      }
    }
    return highest;
  };

  const getActiveNodeLevel = (cat: GameCategory, completed: string[]): number | null => {
    const selected = selectedLevelByCategory[cat];
    if (selected && !completed.includes(`${cat}-${selected}`)) {
      return selected;
    }
    return getFirstUncompletedLevel(cat, completed);
  };

  const normalizeGuessName = (raw: string): string =>
    raw.trim().replace(/\s+/g, ' ').toLowerCase();

  const scrollViewportToTop = () => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  // Load strictly user-isolated game state (localStorage + MongoDB backend) whenever authenticated user changes
  useEffect(() => {
    gameAuthEpochRef.current += 1;
    const epoch = gameAuthEpochRef.current;

    if (!user?.id) {
      loadedGameUserIdRef.current = null;
      setUserLoaded(false);
      setCoins(100);
      setUnlockedLevels(computeUnlockedLevelsMap([]));
      setCompletedLevels([]);
      setGuessedLevels([]);
      setInventory([{ id: 'gold-crown', equipped: true }]);
      setShowProfileModal(false);
      setGuessInput('');
      setGuessSuccess(false);
      setGuessStatus('idle');
      setGuessFeedback(null);
      setPuzzleWon(false);
      setScreen('categories');
      return;
    }

    loadedGameUserIdRef.current = null;
    const uid = user.id;
    const userKey = `aigurukul_game_user_${uid}`;
    let localCompleted: string[] = [];
    let localGuessed: string[] = [];
    let localCoins = 100;
    let localInventory: { id: string; equipped: boolean }[] = [{ id: 'gold-crown', equipped: true }];

    try {
      const saved = localStorage.getItem(userKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        localCoins = typeof parsed.coins === 'number' ? parsed.coins : 100;
        localCompleted = Array.isArray(parsed.completedLevels)
          ? Array.from(new Set(parsed.completedLevels.map(String)))
          : [];
        localGuessed = Array.isArray(parsed.guessedLevels)
          ? Array.from(new Set(parsed.guessedLevels.map(String)))
          : [];
        localInventory = Array.isArray(parsed.inventory)
          ? parsed.inventory
          : [{ id: 'gold-crown', equipped: true }];
      } else {
        const initial = {
          userId: uid,
          userName: user.displayName || user.email,
          coins: 100,
          unlockedLevels: computeUnlockedLevelsMap([]),
          completedLevels: [],
          guessedLevels: [],
          inventory: localInventory,
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(userKey, JSON.stringify(initial));
      }

      setCoins(localCoins);
      setCompletedLevels(localCompleted);
      setGuessedLevels(localGuessed);
      setUnlockedLevels(computeUnlockedLevelsMap(localCompleted));
      setInventory(localInventory);
      loadedGameUserIdRef.current = uid;
    } catch (err) {
      console.error('Error hydrating user game state:', err);
    } finally {
      setUserLoaded(true);
    }

    // Reconcile with backend MongoDB profile strictly for the verified authenticated user
    const token = typeof window !== 'undefined' ? localStorage.getItem('aigurukul_access_token') : null;
    if (token && !token.startsWith('demo_token_')) {
      void apiClient<any>('/gamification/profile').then((res) => {
        if (gameAuthEpochRef.current !== epoch || !res.success || !res.data) return;
        const backendData = res.data;
        if (backendData.userId && backendData.userId !== uid) return;

        const backendCompleted: string[] = Array.isArray(backendData.sagaProgress?.completedLevels)
          ? Array.from(new Set<string>(backendData.sagaProgress.completedLevels.map((v: unknown) => String(v))))
          : [];
        const backendGuessed: string[] = Array.isArray(backendData.sagaProgress?.guessedLevels)
          ? Array.from(new Set<string>(backendData.sagaProgress.guessedLevels.map((v: unknown) => String(v))))
          : [];
        const resolvedCompleted = backendCompleted;
        const resolvedGuessed = backendGuessed;
        const resolvedUnlocked = computeUnlockedLevelsMap(resolvedCompleted);
        const resolvedCoins = typeof backendData.coins === 'number' ? backendData.coins : localCoins;

        setCompletedLevels(resolvedCompleted);
        setGuessedLevels(resolvedGuessed);
        setUnlockedLevels(resolvedUnlocked);
        setCoins(resolvedCoins);
        try {
          localStorage.setItem(
            userKey,
            JSON.stringify({
              userId: uid,
              userName: user.displayName || user.email,
              coins: resolvedCoins,
              unlockedLevels: resolvedUnlocked,
              completedLevels: resolvedCompleted,
              guessedLevels: resolvedGuessed,
              inventory: localInventory,
              updatedAt: new Date().toISOString(),
            })
          );
        } catch {
          // Ignore storage error
        }
      }).catch(() => {});
    }
  }, [user?.id, user?.displayName, user?.email]);

  // Ensure mobile/tablet viewports always start at the TOP when opening a level or changing screen
  useEffect(() => {
    scrollViewportToTop();
    const raf = window.requestAnimationFrame(() => scrollViewportToTop());
    const timer = setTimeout(() => scrollViewportToTop(), 50);
    return () => {
      window.cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [screen, selectedLevelId]);

  // Persist game state specifically for the current authenticated user
  useEffect(() => {
    if (!user?.id || !userLoaded || loadedGameUserIdRef.current !== user.id) return;
    try {
      const userKey = `aigurukul_game_user_${user.id}`;
      localStorage.setItem(
        userKey,
        JSON.stringify({
          userId: user.id,
          userName: user.displayName || user.email,
          coins,
          unlockedLevels,
          completedLevels,
          guessedLevels,
          inventory,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage error
    }
  }, [user?.id, user?.displayName, user?.email, userLoaded, coins, unlockedLevels, completedLevels, guessedLevels, inventory]);

  const activeCategoryData = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];
  const activeLevelData: LevelData = useMemo(() => {
    const list = CATEGORY_LEVELS[selectedCategory] || CATEGORY_LEVELS.ramayana;
    return list.find((l) => l.id === selectedLevelId) || list[0];
  }, [selectedCategory, selectedLevelId]);

  function triggerSound(type: 'slide' | 'hint' | 'guess_correct' | 'level_win' | 'buy') {
    if (soundEnabled) playSound(type);
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }

  const activeDifficulty = getDifficultyInfo(selectedLevelId);
  const activeGridSize = activeDifficulty.gridSize;

  // Smart background preloading across screens for near-instant level transitions
  useEffect(() => {
    let cancelled = false;

    if (screen === 'categories') {
      CATEGORIES.forEach((cat) => {
        const firstLevel = CATEGORY_LEVELS[cat.id]?.[0];
        if (firstLevel?.image) void preloadGameImage(firstLevel.image);
      });
      return;
    }

    if (screen === 'saga-map') {
      const levels = CATEGORY_LEVELS[selectedCategory] || [];
      const currentUnlocked = unlockedLevels[selectedCategory] || 1;
      const prioritized = [
        ...levels.filter((l) => l.id === currentUnlocked),
        ...levels.filter((l) => l.id !== currentUnlocked),
      ];

      (async () => {
        for (let i = 0; i < prioritized.length; i += 4) {
          if (cancelled) return;
          const batch = prioritized.slice(i, i + 4);
          await Promise.all(batch.map((lvl) => preloadGameImage(lvl.image)));
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    if (screen === 'puzzle-play') {
      if (isGameImageReady(activeLevelData.image)) {
        setIsPuzzleImageReady(true);
      } else {
        setIsPuzzleImageReady(false);
        void preloadGameImage(activeLevelData.image).then(() => {
          if (!cancelled) setIsPuzzleImageReady(true);
        });
      }

      // Preload upcoming levels so Next Level opens immediately
      const levels = CATEGORY_LEVELS[selectedCategory] || [];
      [selectedLevelId + 1, selectedLevelId + 2].forEach((nextId) => {
        const nextLevel = levels.find((l) => l.id === nextId);
        if (nextLevel?.image) void preloadGameImage(nextLevel.image);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [screen, selectedCategory, selectedLevelId, activeLevelData.image, unlockedLevels]);

  // Launch a level
  function startLevel(lvlId: number) {
    const targetLevel = (CATEGORY_LEVELS[selectedCategory] || []).find((l) => l.id === lvlId);
    if (targetLevel?.image) {
      setIsPuzzleImageReady(isGameImageReady(targetLevel.image));
      void preloadGameImage(targetLevel.image);
    }
    const nextGridSize = getGridSizeForLevel(lvlId);
    setSelectedLevelId(lvlId);
    setSelectedLevelByCategory((prev) => ({ ...prev, [selectedCategory]: lvlId }));
    setBoardState(generateSolvableBoard(nextGridSize));
    unlockedHintIndicesRef.current = new Set();
    setRevealedHints([]);
    if (hintModalTimeoutRef.current) {
      clearTimeout(hintModalTimeoutRef.current);
      hintModalTimeoutRef.current = null;
    }
    setActiveHintModal(null);
    setCurrentGuessPoints(100);
    setGuessInput('');
    setGuessSuccess(false);
    setGuessStatus('idle');
    setGuessFeedback(null);
    setPuzzleWon(false);
    setShowClue(false);
    setSelectedPieceIdx(null);
    setIsPaused(false);
    setSwapMode(true);
    setScreen('puzzle-play');
    scrollViewportToTop();

    // Show tutorial automatically for level 1 if not shown before
    if (lvlId === 1 && !completedLevels.includes(`${selectedCategory}-1`)) {
      setShowTutorial(true);
    }
  }

  function restartCurrentLevel() {
    const nextGridSize = getGridSizeForLevel(selectedLevelId);
    setBoardState(generateSolvableBoard(nextGridSize));
    unlockedHintIndicesRef.current = new Set();
    setRevealedHints([]);
    if (hintModalTimeoutRef.current) {
      clearTimeout(hintModalTimeoutRef.current);
      hintModalTimeoutRef.current = null;
    }
    setActiveHintModal(null);
    setCurrentGuessPoints(100);
    setGuessInput('');
    setGuessSuccess(false);
    setGuessStatus('idle');
    setGuessFeedback(null);
    setPuzzleWon(false);
    setShowClue(false);
    setSelectedPieceIdx(null);
    setIsPaused(false);
  }

  // Handle Sliding or Swapping
  function handlePieceClick(index: number) {
    if (puzzleWon || isPaused) return;

    const gridSize = Math.round(Math.sqrt(boardState.length)) || activeGridSize;

    if (swapMode) {
      // Free swap mode (friendly for kids / elderly)
      if (selectedPieceIdx === null) {
        setSelectedPieceIdx(index);
      } else {
        const first = selectedPieceIdx;
        const second = index;
        setSelectedPieceIdx(null);
        if (first === second) return;

        const newBoard = [...boardState];
        const temp = newBoard[first];
        newBoard[first] = newBoard[second];
        newBoard[second] = temp;
        setBoardState(newBoard);
        triggerSound('slide');

        // Check if either moved piece reached its fixed correct slot
        checkPiecePlacement(second, newBoard[second]);
        checkPiecePlacement(first, newBoard[first]);
        verifyBoardCompletion(newBoard);
      }
      return;
    }

    // Classic NxN Sliding Puzzle Mode
    const emptyIdx = boardState.indexOf(-1);
    if (emptyIdx === -1) return;

    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    const emptyRow = Math.floor(emptyIdx / gridSize);
    const emptyCol = emptyIdx % gridSize;

    const distance = Math.abs(row - emptyRow) + Math.abs(col - emptyCol);
    if (distance === 1) {
      // Valid adjacent slide!
      const newBoard = [...boardState];
      newBoard[emptyIdx] = newBoard[index];
      newBoard[index] = -1;
      setBoardState(newBoard);
      triggerSound('slide');

      // Check if newly placed piece is in correct spot
      checkPiecePlacement(emptyIdx, newBoard[emptyIdx]);
      verifyBoardCompletion(newBoard);
    }
  }

  function checkPiecePlacement(slotIdx: number, pieceId: number) {
    if (pieceId === slotIdx && pieceId !== -1) {
      // Fixed slot-to-hint mapping: pos 1 -> Hint 1, pos 2 -> Hint 2, etc.
      const hints = activeLevelData.hints;
      const hintIndex = getFixedHintIndexForSlot(slotIdx, hints.length);
      if (hintIndex === null) return;
      const hintText = hints[hintIndex];

      // Never re-unlock or change the hint if this fixed hint index was already unlocked
      if (unlockedHintIndicesRef.current.has(hintIndex)) {
        return;
      }

      unlockedHintIndicesRef.current.add(hintIndex);
      setRevealedHints((prev) => {
        if (prev.some((h) => h.index === hintIndex)) return prev;
        return [...prev, { index: hintIndex, text: hintText }].sort((a, b) => a.index - b.index);
      });

      setActiveHintModal(`Hint: ${hintText}`);
      triggerSound('hint');

      if (hintModalTimeoutRef.current) {
        clearTimeout(hintModalTimeoutRef.current);
      }
      // Auto close divine hint card after 5 seconds
      hintModalTimeoutRef.current = setTimeout(() => {
        setActiveHintModal(null);
      }, 5000);

      // Deduct slight reward decay for unlocking hints to reward quick solvers
      if (!guessSuccess) {
        setCurrentGuessPoints((prev) => Math.max(30, prev - 5));
      }
    }
  }

  function verifyBoardCompletion(currentBoard: number[]) {
    const totalSlots = currentBoard.length;
    const isComplete = currentBoard.every((val, idx) => {
      if (idx === totalSlots - 1) return val === -1 || val === totalSlots - 1;
      return val === idx;
    });

    // Arranging all puzzle pieces fills the board portrait, but does NOT complete the level;
    // level completion and rewards occur ONLY upon submitting the correct name guess.
    if (isComplete && !puzzleWon) {
      setPuzzleWon(true);
      triggerSound('level_win');
      setBoardState(Array.from({ length: totalSlots }, (_, i) => i));
    }
  }

  // Handle Character Name Guess (Independent of puzzle piece positions; completes level only on correct guess)
  function handleSubmitGuess() {
    const query = normalizeGuessName(guessInput);
    if (!query) {
      triggerSound('slide');
      setGuessStatus('empty');
      setGuessFeedback('Incorrect Answer: Please enter a name before submitting your guess.');
      return;
    }

    if (guessSuccess) {
      setGuessStatus('correct');
      setGuessFeedback(`Correct Answer! You already recognized ${activeLevelData.name}.`);
      return;
    }

    const normalizedAnswer = normalizeGuessName(activeLevelData.answer);
    const matched =
      query === normalizedAnswer ||
      activeLevelData.aliases.some((alias) => normalizeGuessName(alias) === query);

    if (matched) {
      const tag = `${selectedCategory}-${selectedLevelId}`;
      const isFirstGuessReward = !guessedLevels.includes(tag);
      const isFirstCompletion = !completedLevels.includes(tag);
      const guessAward = isFirstGuessReward ? currentGuessPoints : 0;
      const completionAward = isFirstCompletion ? 40 : 0;
      const awarded = guessAward + completionAward;
      const nextCoins = coins + awarded;
      const nextGuessed = isFirstGuessReward
        ? Array.from(new Set([...guessedLevels, tag]))
        : guessedLevels;
      const nextCompleted = isFirstCompletion
        ? Array.from(new Set([...completedLevels, tag]))
        : completedLevels;
      const nextUnlocked = computeUnlockedLevelsMap(nextCompleted);

      setGuessSuccess(true);
      setGuessStatus('correct');
      setGuessFeedback(
        `Correct Answer! You recognized ${activeLevelData.name}!${awarded > 0 ? ` (+${awarded} Coins)` : ''}`
      );
      if (isFirstGuessReward) {
        setGuessedLevels(nextGuessed);
      }
      if (isFirstCompletion) {
        setCompletedLevels(nextCompleted);
        setUnlockedLevels(nextUnlocked);
      }
      if (awarded > 0) {
        setCoins(nextCoins);
      }
      triggerSound('level_win');

      const userKey = `aigurukul_game_user_${activeUser.id}`;
      try {
        localStorage.setItem(
          userKey,
          JSON.stringify({
            userId: activeUser.id,
            userName: activeUser.displayName || activeUser.email,
            coins: nextCoins,
            unlockedLevels: nextUnlocked,
            completedLevels: nextCompleted,
            guessedLevels: nextGuessed,
            inventory,
            updatedAt: new Date().toISOString(),
          })
        );
      } catch {}

      const epoch = gameAuthEpochRef.current;
      const token = typeof window !== 'undefined' ? localStorage.getItem('aigurukul_access_token') : null;
      if (token && !token.startsWith('demo_token_')) {
        void (async () => {
          try {
            const guessRes = await apiClient<any>('/gamification/saga/guess', {
              method: 'POST',
              body: JSON.stringify({
                category: selectedCategory,
                levelId: selectedLevelId,
                coinsReward: currentGuessPoints,
              }),
            });
            const completeRes = await apiClient<any>('/gamification/saga/complete', {
              method: 'POST',
              body: JSON.stringify({
                category: selectedCategory,
                levelId: selectedLevelId,
                coinsReward: 40,
              }),
            });
            if (gameAuthEpochRef.current !== epoch) return;
            const finalProfile = completeRes.success && completeRes.data?.profile
              ? completeRes.data.profile
              : guessRes.success && guessRes.data?.profile
              ? guessRes.data.profile
              : null;
            if (!finalProfile) return;
            if (typeof finalProfile.coins === 'number') setCoins(finalProfile.coins);
            if (Array.isArray(finalProfile.sagaProgress?.guessedLevels)) {
              setGuessedLevels(
                Array.from(new Set<string>(finalProfile.sagaProgress.guessedLevels.map((v: unknown) => String(v))))
              );
            }
            if (Array.isArray(finalProfile.sagaProgress?.completedLevels)) {
              const serverCompleted: string[] = Array.from(
                new Set<string>(finalProfile.sagaProgress.completedLevels.map((v: unknown) => String(v)))
              );
              setCompletedLevels(serverCompleted);
              setUnlockedLevels(computeUnlockedLevelsMap(serverCompleted));
            }
          } catch {}
        })();
      }
    } else {
      triggerSound('slide');
      setGuessStatus('incorrect');
      setGuessFeedback(`Incorrect Answer. Reflect upon the divine hints above and try again.`);
      setCurrentGuessPoints((prev) => Math.max(25, prev - 10));
    }
  }

  // Shop purchase
  function handleBuyItem(item: ShopItem) {
    if (coins < item.price) {
      showToast(`Insufficient coins! Need ${item.price} Coins, you have ${coins} Coins.`);
      return;
    }

    setCoins((c) => c - item.price);
    setInventory((prev) => [...prev, { id: item.id, equipped: true }]);
    triggerSound('buy');
    showToast(`Acquired "${item.name}"! Equipped to your avatar.`);
  }

  function handleToggleEquip(itemId: string) {
    setInventory((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, equipped: !i.equipped } : i))
    );
    showToast('Avatar equipment updated!');
  }

  // 3D Parallax Tilt Handler
  function handleAvatarMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!avatarCardRef.current) return;
    const rect = avatarCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (centerY - y) / 12;
    const rotateY = (x - centerX) / 12;

    avatarCardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  }

  function handleAvatarMouseLeave() {
    if (!avatarCardRef.current) return;
    avatarCardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  }

  // Clue display (first and last letter per word, preserving word breaks & ignoring parenthetical notes)
  const letterClue = useMemo(() => {
    const cleanName = activeLevelData.name
      .replace(/^(Lord|Sage|King|Goddess)\s+/i, '')
      .replace(/\s*\([^)]*\)/g, '')
      .trim();
    const words = cleanName.split(/\s+/).filter(Boolean);
    const masked = words
      .map((w) => {
        if (w.length <= 2) return w.toUpperCase();
        return `${w[0].toUpperCase()} ${Array(w.length - 2).fill('_').join(' ')} ${w[w.length - 1].toUpperCase()}`;
      })
      .join('  •  ');
    const letterCount = cleanName.replace(/\s+/g, '').length;
    return `${masked} (${letterCount} letters)`;
  }, [activeLevelData]);

  const handleBackNavigation = () => {
    setShowSettingsMenu(false);
    if (screen === 'boutique') setScreen('saga-map');
    else if (screen === 'puzzle-play') setScreen('saga-map');
    else if (screen === 'saga-map') setScreen('categories');
    else if (screen === 'categories') window.location.href = '/';
  };

  const studentName = activeUser.displayName || activeUser.email.split('@')[0];

  const renderRulesCircleButton = (compact = false) => (
    <button
      type="button"
      onClick={() => setShowTutorial(true)}
      title="How to Play / Rules"
      aria-label="Rules"
      className="game-icon-circle"
      style={{
        width: compact ? '34px' : '40px',
        height: compact ? '34px' : '40px',
        borderRadius: '50%',
        background: 'var(--surface-pill)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--text-vellum)',
        boxShadow: 'var(--shadow-card)',
        padding: 0,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={compact ? 15 : 18} height={compact ? 15 : 18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 5.5C9.9 4.2 7.1 3.7 4 4.1A1 1 0 0 0 3 5.1v13a1 1 0 0 0 1.1 1c2.9-.3 5.5.2 7.4 1.3V5.5Zm1 14.9c1.9-1.1 4.5-1.6 7.4-1.3a1 1 0 0 0 1.1-1v-13a1 1 0 0 0-1-1c-3.1-.4-5.9.1-7.5 1.4v14.9Z" />
      </svg>
    </button>
  );

  const renderCoinsBadge = (compact = false) => (
    <div
      className="game-coins-pill"
      title={`${coins} Coins`}
      aria-label={`${coins} Coins`}
      style={{
        height: compact ? '34px' : '40px',
        minWidth: compact ? '34px' : '40px',
        borderRadius: '9999px',
        background: 'var(--surface-pill)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-subtle)',
        padding: compact ? '0 0.5rem' : '0 0.7rem',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.28rem',
        fontWeight: 700,
        color: 'var(--gold-radiance)',
        boxShadow: 'var(--shadow-card)',
        fontSize: compact ? '0.74rem' : '0.84rem',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      <svg
        width={compact ? 15 : 17}
        height={compact ? 15 : 17}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="gameCoinGrad" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="50%" stopColor="#E5B94E" />
            <stop offset="100%" stopColor="#A6741D" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="9.5" fill="url(#gameCoinGrad)" stroke="#7A5012" strokeWidth="1.4" />
        <circle cx="12" cy="12" r="6.4" stroke="#8C5D18" strokeWidth="1" strokeDasharray="2 1.2" opacity="0.85" />
        <path d="M12 8.2v7.6M9.6 10.6c0-1 1.1-1.7 2.4-1.7s2.4.7 2.4 1.6c0 .9-1.1 1.3-2.4 1.5-1.3.2-2.4.6-2.4 1.5 0 1 1.1 1.7 2.4 1.7s2.4-.7 2.4-1.7" stroke="#6E440C" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
      <span>{coins}</span>
    </div>
  );

  const renderSettingsMenu = (compact = false) => (
    <span
      data-settings-menu="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        aria-label="Settings"
        title="Settings"
        aria-haspopup="menu"
        aria-expanded={showSettingsMenu}
        className="game-icon-circle"
        onClick={() => setShowSettingsMenu((prev) => !prev)}
        style={{
          width: compact ? '34px' : '38px',
          height: compact ? '34px' : '38px',
          borderRadius: '50%',
          background: showSettingsMenu ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-pill)',
          backdropFilter: 'blur(12px)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-vellum)',
          boxShadow: 'var(--shadow-card)',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Settings size={compact ? 15 : 17} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {showSettingsMenu && (
        <ul
          role="menu"
          aria-label="Game Settings"
          style={{
            position: 'absolute',
            top: 'calc(100% + 0.45rem)',
            right: 0,
            width: '272px',
            maxWidth: 'calc(100vw - 1.5rem)',
            background: 'var(--surface-modal)',
            backdropFilter: 'blur(16px)',
            border: '1px solid var(--border-strong)',
            borderRadius: '14px',
            padding: '0.5rem',
            margin: 0,
            listStyle: 'none',
            boxShadow: 'var(--shadow-elevated)',
            isolation: 'isolate',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
          }}
        >
          {/* Segmented Game Mode Switch: Slide Mode | Swap Mode */}
          <li role="none">
            <div
              style={{
                background: 'rgba(229, 188, 100, 0.1)',
                border: '1px solid var(--border-soft)',
                borderRadius: '10px',
                padding: '0.55rem 0.65rem',
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-radiance)',
                  marginBottom: '0.4rem',
                }}
              >
                {g.gameMode}
              </div>
              <div
                role="group"
                aria-label={g.gameMode}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '4px',
                  padding: '3px',
                  borderRadius: '8px',
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-soft)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSwapMode(false);
                    setSelectedPieceIdx(null);
                  }}
                  style={{
                    borderRadius: '6px',
                    padding: '0.36rem 0.45rem',
                    fontSize: '0.76rem',
                    fontWeight: !swapMode ? 700 : 500,
                    cursor: 'pointer',
                    border: !swapMode ? '1px solid rgba(184, 144, 72, 0.55)' : '1px solid transparent',
                    background: !swapMode
                      ? 'linear-gradient(135deg, rgba(229, 188, 100, 0.92), rgba(200, 150, 62, 0.92))'
                      : 'transparent',
                    color: !swapMode ? '#2B1D0E' : 'var(--text-dust)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {g.slideMode}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwapMode(true);
                    setSelectedPieceIdx(null);
                  }}
                  style={{
                    borderRadius: '6px',
                    padding: '0.36rem 0.45rem',
                    fontSize: '0.76rem',
                    fontWeight: swapMode ? 700 : 500,
                    cursor: 'pointer',
                    border: swapMode ? '1px solid rgba(184, 144, 72, 0.55)' : '1px solid transparent',
                    background: swapMode
                      ? 'linear-gradient(135deg, rgba(229, 188, 100, 0.92), rgba(200, 150, 62, 0.92))'
                      : 'transparent',
                    color: swapMode ? '#2B1D0E' : 'var(--text-dust)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {g.swapMode}
                </button>
              </div>
            </div>
          </li>

          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => setSoundEnabled((prev) => !prev)}
              style={{
                width: '100%',
                background: 'rgba(229, 188, 100, 0.1)',
                border: '1px solid var(--border-soft)',
                borderRadius: '9px',
                padding: '0.5rem 0.65rem',
                color: 'var(--text-vellum)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-radiance)' }}>{g.sound}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dust)' }}>{g.soundEffects}</span>
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  border: soundEnabled ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border-soft)',
                  background: soundEnabled ? 'rgba(16, 185, 129, 0.15)' : 'rgba(184, 144, 72, 0.1)',
                  color: soundEnabled ? 'var(--accent-green-text)' : 'var(--text-dust)',
                  flexShrink: 0,
                }}
              >
                {soundEnabled ? g.on : g.off}
              </span>
            </button>
          </li>

          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => setMusicEnabled((prev) => !prev)}
              style={{
                width: '100%',
                background: 'rgba(229, 188, 100, 0.1)',
                border: '1px solid var(--border-soft)',
                borderRadius: '9px',
                padding: '0.5rem 0.65rem',
                color: 'var(--text-vellum)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-radiance)' }}>{g.music}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dust)' }}>{g.ambientMusic}</span>
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  border: musicEnabled ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid var(--border-soft)',
                  background: musicEnabled ? 'rgba(16, 185, 129, 0.15)' : 'rgba(184, 144, 72, 0.1)',
                  color: musicEnabled ? 'var(--accent-green-text)' : 'var(--text-dust)',
                  flexShrink: 0,
                }}
              >
                {musicEnabled ? g.on : g.off}
              </span>
            </button>
          </li>

          {screen === 'puzzle-play' && (
            <li role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  restartCurrentLevel();
                  setShowSettingsMenu(false);
                }}
                style={{
                  width: '100%',
                  background: 'rgba(229, 188, 100, 0.1)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '9px',
                  padding: '0.5rem 0.65rem',
                  color: 'var(--gold-radiance)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textAlign: 'left',
                }}
              >
                <span>{g.restartLevel}</span>
                <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </li>
          )}

          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowProfileModal(true);
                setShowSettingsMenu(false);
              }}
              style={{
                width: '100%',
                background: 'rgba(229, 188, 100, 0.1)',
                border: '1px solid var(--border-soft)',
                borderRadius: '9px',
                padding: '0.5rem 0.65rem',
                color: 'var(--text-vellum)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-radiance)' }}>{g.profile}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dust)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {studentName} • {completedLevels.length}/100 {g.solved}
                </span>
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--gold-sacred)', fontWeight: 600, flexShrink: 0 }}>View</span>
            </button>
          </li>

          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setScreen('boutique');
                setShowSettingsMenu(false);
              }}
              style={{
                width: '100%',
                background: 'rgba(229, 188, 100, 0.1)',
                border: '1px solid var(--border-soft)',
                borderRadius: '9px',
                padding: '0.5rem 0.65rem',
                color: 'var(--text-vellum)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-radiance)' }}>{g.shop}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dust)' }}>Rewards &amp; items ({coins} {g.coins})</span>
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--gold-sacred)', fontWeight: 600, flexShrink: 0 }}>Open</span>
            </button>
          </li>
        </ul>
      )}
    </span>
  );

  const renderGameTopBand = (centerContent?: React.ReactNode) => (
    <div
      className={`game-top-band ${screen === 'puzzle-play' ? 'game-top-band-puzzle' : ''}`}
    >
      <div className="game-top-band-left">
        <button
          type="button"
          aria-label={screen === 'saga-map' ? g.gamesBack : 'Back'}
          title={screen === 'saga-map' ? g.gamesBack : 'Back'}
          onClick={handleBackNavigation}
          className={screen === 'saga-map' ? 'game-map-back-pill' : undefined}
          style={
            screen === 'saga-map'
              ? {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.36rem 0.9rem',
                  borderRadius: '9999px',
                  background: 'var(--surface-pill)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--gold-radiance)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-card)',
                  flexShrink: 0,
                }
              : {
                  background: 'transparent',
                  color: 'var(--gold-sacred)',
                  fontWeight: 600,
                  fontSize: '1.35rem',
                  lineHeight: 1,
                  padding: '0.25rem 0.35rem 0.25rem 0',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }
          }
        >
          <span>←</span>
          {screen === 'saga-map' && <span>{g.gamesBack}</span>}
        </button>

        {screen === 'puzzle-play' && (
          <span
            className="game-header-title"
            style={{
              fontFamily: 'var(--font-serif, serif)',
              fontSize: 'clamp(0.95rem, 1.45vw, 1.18rem)',
              fontWeight: 700,
              color: 'var(--gold-radiance)',
              letterSpacing: '0.02em',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
            }}
          >
            {`${g.level} ${selectedLevelId}: ${activeLevelData.title}`}
          </span>
        )}
      </div>

      {centerContent ? (
        <div className="game-top-band-center">
          {centerContent}
        </div>
      ) : (
        <div className="game-top-band-center" aria-hidden="true" />
      )}

      <div className="game-top-band-right game-header-actions game-inline-controls">
        {renderRulesCircleButton(false)}
        {renderCoinsBadge(false)}
        {renderSettingsMenu(false)}
      </div>
    </div>
  );

  return (
    <div
      className="game-page-root"
      style={{
        minHeight: '100dvh',
        background: 'transparent',
        color: 'var(--text-vellum)',
        fontFamily: 'var(--font-serif)',
      }}
    >

      {/* ----------------------------------------------------------------- */}
      {/* SEEKER JOURNEY STATS MODAL */}
      {/* ----------------------------------------------------------------- */}
      {showProfileModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(43, 33, 24, 0.32)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            overflowY: 'auto',
          }}
          onClick={() => setShowProfileModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Seeker Profile Progress"
            style={{
              maxWidth: 'min(520px, calc(100vw - 24px))',
              width: '100%',
              maxHeight: '88dvh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: 'var(--surface-modal)',
              backdropFilter: 'blur(18px)',
              border: '1px solid var(--border-strong)',
              borderRadius: '20px',
              padding: '1.25rem 1.35rem',
              boxShadow: 'var(--shadow-elevated)',
              color: 'var(--text-vellum)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.9rem', flexShrink: 0 }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', fontSize: '1.2rem', lineHeight: 1.25, wordBreak: 'break-word' }}>
                  {activeUser.displayName || activeUser.email}
                </h3>
                <span style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-dust)', wordBreak: 'break-word' }}>
                  ID: {activeUser.id} • {activeUser.email}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close profile popup"
                onClick={() => setShowProfileModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-dust)',
                  fontSize: '1.35rem',
                  lineHeight: 1,
                  padding: '0.2rem 0.35rem',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ overflowY: 'auto', minHeight: 0, paddingRight: '0.15rem' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    background: 'rgba(229, 188, 100, 0.16)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                    padding: '0.7rem 0.85rem',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dust)', textTransform: 'uppercase' }}>Total Solved</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--gold-radiance)' }}>
                    {completedLevels.length} / 100
                  </div>
                </div>
                <div
                  style={{
                    background: 'rgba(229, 188, 100, 0.16)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                    padding: '0.7rem 0.85rem',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dust)', textTransform: 'uppercase' }}>Coins</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--gold-radiance)' }}>
                    {coins}
                  </div>
                </div>
              </div>

              <h4
                style={{
                  fontFamily: 'var(--font-serif, serif)',
                  color: 'var(--gold-sacred)',
                  fontSize: '0.92rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  margin: '0 0 0.55rem 0',
                }}
              >
                Realm Progress Breakdown
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {CATEGORIES.map((cat) => {
                  const count = completedLevels.filter((k) => k.startsWith(`${cat.id}-`)).length;
                  const unlocked = unlockedLevels[cat.id] || 1;
                  const pct = Math.round((count / 20) * 100);
                  return (
                    <div
                      key={cat.id}
                      style={{
                        background: 'var(--surface-inset)',
                        border: '1px solid var(--border-soft)',
                        borderRadius: '10px',
                        padding: '0.55rem 0.85rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', fontSize: '0.82rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-vellum)' }}>
                          {formatRealmTitle(cat.name)}
                        </span>
                        <span style={{ color: 'var(--gold-radiance)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {count}/20 Solved ({unlocked} Unlocked)
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'rgba(184, 144, 72, 0.18)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #C6A45C, #10B981)',
                            borderRadius: '3px',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '4.8rem',
            right: '1.5rem',
            zIndex: 9999,
            background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
            color: '#2B1D0E',
            fontWeight: 700,
            padding: '0.8rem 1.4rem',
            borderRadius: '10px',
            boxShadow: '0 10px 28px rgba(92, 67, 28, 0.22)',
            border: '1px solid rgba(255, 255, 255, 0.75)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* SCREEN 1: CATEGORY SELECTION                                      */}
      {/* ----------------------------------------------------------------- */}
      {screen === 'categories' && (
        <main className="game-categories-main">
          {renderGameTopBand(
            <div style={{ textAlign: 'center', marginTop: 0, marginBottom: '18px' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-serif, serif)',
                  fontSize: 'clamp(1.75rem, 3.6vw, 2.7rem)',
                  fontWeight: 700,
                  color: 'var(--gold-radiance)',
                  letterSpacing: '0.02em',
                  lineHeight: 1.1,
                  margin: '0 0 0.25rem 0',
                  textShadow: 'var(--text-shadow-hero)',
                }}
              >
                {g.title}
              </h1>
              <p style={{ color: 'var(--text-vellum)', fontSize: '0.92rem', fontWeight: 500, maxWidth: '620px', margin: '0 auto', textShadow: 'var(--text-shadow-hero)' }}>
                {g.subtitle}
              </p>
            </div>
          )}

          <div
            className="game-categories-grid"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'stretch',
              gap: '18px',
              maxWidth: '940px',
              margin: '0 auto',
              padding: '0 1.25rem',
              boxSizing: 'border-box',
            }}
          >
            {CATEGORIES.map((cat) => {
              const activeLvl = getActiveNodeLevel(cat.id, completedLevels) || 20;
              const solvedCount = completedLevels.filter((k) => k.startsWith(`${cat.id}-`)).length;
              const pct = Math.round((solvedCount / 20) * 100);
              const catText = getCatI18n(cat.id, cat.name, cat.subtitle);
              return (
                <div
                  key={cat.id}
                  className="game-category-card"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setScreen('saga-map');
                    triggerSound('slide');
                  }}
                  style={{
                    width: '100%',
                    maxWidth: '288px',
                    flex: '1 1 250px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: 'var(--surface-glass)',
                    backdropFilter: 'blur(14px) saturate(135%)',
                    WebkitBackdropFilter: 'blur(14px) saturate(135%)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '14px',
                    padding: '1.15rem 1.2rem 1.05rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
                    boxShadow: 'var(--shadow-card)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.background = 'var(--surface-glass-hover)';
                    e.currentTarget.style.borderColor = 'var(--border-strong)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-elevated)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.background = 'var(--surface-glass)';
                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                  }}
                >
                  <div>
                    <Image
                      src={GAME_CATEGORY_ICONS[cat.id]}
                      alt={catText.name}
                      width={52}
                      height={52}
                      className="game-category-png-icon"
                    />
                    <h3
                      style={{
                        fontFamily: 'var(--font-serif, serif)',
                        fontSize: '1.1rem',
                        color: 'var(--gold-radiance)',
                        letterSpacing: '0.05em',
                        margin: '0 0 0.2rem 0',
                      }}
                    >
                      {catText.name}
                    </h3>
                    <p style={{ color: 'var(--text-dust)', fontSize: '0.78rem', margin: '0 0 0.65rem 0' }}>
                      {catText.subtitle}
                    </p>
                  </div>

                  <div>
                    {/* Progress Bar */}
                    <div style={{ width: '84%', margin: '0 auto 0.5rem', background: 'rgba(184, 144, 72, 0.2)', height: '5px', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #C8963E, #059669)', borderRadius: '3px' }} />
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: 'rgba(229, 188, 100, 0.2)',
                        border: '1px solid var(--border-subtle)',
                        padding: '0.24rem 0.8rem',
                        borderRadius: '20px',
                        fontSize: '0.74rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 600,
                      }}
                    >
                      <span>{activeLvl} / 20</span>
                      <span style={{ color: 'var(--gold-sacred)' }}>•</span>
                      <span style={{ color: 'var(--accent-green-text)' }}>{solvedCount} {g.solved}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* SCREEN 2: SAGA MAP (Full-Width Top Band + Centered Sine-Wave Map) */}
      {/* ----------------------------------------------------------------- */}
      {screen === 'saga-map' && (
        <main className="saga-map-main-wrapper">
          {renderGameTopBand(
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', textAlign: 'center' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-serif, serif)',
                  fontSize: 'clamp(1.45rem, 3.2vw, 2rem)',
                  color: 'var(--gold-radiance)',
                  letterSpacing: '0.02em',
                  margin: 0,
                  lineHeight: 1.12,
                  fontWeight: 700,
                  textShadow: 'var(--text-shadow-hero)',
                }}
              >
                {getCatI18n(activeCategoryData.id, activeCategoryData.name, activeCategoryData.subtitle).name}
              </h1>

              {/* View Mode Toggle (Map vs Level Grid) */}
              <div
                style={{
                  display: 'inline-flex',
                  background: 'var(--surface-glass)',
                  backdropFilter: 'blur(12px)',
                  padding: '4px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  gap: '4px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setSagaViewMode('map')}
                  style={{
                    background: sagaViewMode === 'map' ? 'rgba(229, 188, 100, 0.28)' : 'transparent',
                    color: sagaViewMode === 'map' ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    border: sagaViewMode === 'map' ? '1px solid var(--border-strong)' : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '6px 16px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {g.map}
                </button>
                <button
                  type="button"
                  onClick={() => setSagaViewMode('grid')}
                  style={{
                    background: sagaViewMode === 'grid' ? 'rgba(229, 188, 100, 0.28)' : 'transparent',
                    color: sagaViewMode === 'grid' ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    border: sagaViewMode === 'grid' ? '1px solid rgba(184, 144, 72, 0.5)' : '1px solid transparent',
                    borderRadius: '8px',
                    padding: '6px 16px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {g.levelGrid}
                </button>
              </div>
            </div>
          )}

          <div className="saga-map-centered-stage">
            {sagaViewMode === 'map' ? (
              <div className="saga-map-scroll-wrapper" style={{ width: '100%' }}>
                {/* ------------------------------------------------------------- */}
                {/* SYMMETRICAL SINE-WAVE SAGA MAP (Horizontally Scrollable <768) */}
                {/* ------------------------------------------------------------- */}
                <div className="saga-map-desktop-container" style={{ width: '100%', position: 'relative' }}>
                  <div className="saga-map-desktop-canvas">
                    {/* Sampled Sine-Wave SVG Path Layer */}
                    <svg
                      viewBox={`0 0 ${SINE_SVG_W} ${SINE_SVG_H}`}
                      preserveAspectRatio="none"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none',
                        overflow: 'visible',
                        zIndex: 1,
                      }}
                    >
                      <defs>
                        <linearGradient id="goldGradientDesktop" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#D8BC7A" />
                          <stop offset="50%" stopColor="#C6A45C" />
                          <stop offset="100%" stopColor="#A98743" />
                        </linearGradient>
                        <filter id="goldGlowDesktop" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="4" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Under-glow ambient trail */}
                      <path
                        d={getSineSampledPath(1, 96)}
                        stroke="#C6A45C"
                        strokeWidth="10"
                        fill="none"
                        opacity="0.14"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Golden dashed highway path */}
                      <path
                        d={getSineSampledPath(1, 96)}
                        stroke="#C6A45C"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray="10 8"
                        opacity="0.48"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Solid illuminated path for completed progression */}
                      {(() => {
                        const activeProgressIndex = Math.max(
                          0,
                          getHighestContiguousCompleted(selectedCategory, completedLevels) - 1
                        );
                        if (activeProgressIndex > 0) {
                          return (
                            <path
                              d={getSineSampledPath(activeProgressIndex / 19, Math.max(8, activeProgressIndex * 5))}
                              stroke="url(#goldGradientDesktop)"
                              strokeWidth="5"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              filter="url(#goldGlowDesktop)"
                            />
                          );
                        }
                        return null;
                      })()}
                    </svg>

                    {/* 20 Circular Nodes centered strictly on the sine-wave points */}
                    <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
                      {Array.from({ length: 20 }).map((_, i) => {
                        const lvlNum = i + 1;
                        const isLocked = false;
                        const isCompleted = completedLevels.includes(`${selectedCategory}-${lvlNum}`);
                        const activeLevel = getActiveNodeLevel(selectedCategory, completedLevels);
                        const isCurrent = !isCompleted && lvlNum === activeLevel;
                        const circleSize = isCurrent ? '56px' : '46px';

                        const pt = DESKTOP_MAP_POINTS[i];

                        return (
                          <div
                            key={lvlNum}
                            onClick={() => {
                              if (!isLocked) startLevel(lvlNum);
                              else showToast(`Complete L${lvlNum - 1} to unlock this quest!`);
                            }}
                            onTouchStart={() => {
                              const lvl = CATEGORY_LEVELS[selectedCategory]?.[i];
                              if (!isLocked && lvl?.image) void preloadGameImage(lvl.image);
                            }}
                            style={{
                              position: 'absolute',
                              left: `${pt.xPct}%`,
                              top: `${pt.yPct}%`,
                              width: circleSize,
                              height: circleSize,
                              transform: 'translate(-50%, -50%)',
                              cursor: isLocked ? 'not-allowed' : 'pointer',
                              transition: 'transform 0.2s ease',
                              zIndex: isCurrent ? 5 : 2,
                            }}
                            onMouseEnter={(e) => {
                              if (!isLocked) {
                                e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.08)';
                                const lvl = CATEGORY_LEVELS[selectedCategory]?.[i];
                                if (lvl?.image) void preloadGameImage(lvl.image);
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translate(-50%, -50%)';
                            }}
                          >
                            {/* Node Circle */}
                            <div
                              className={isCurrent ? 'node-pulse-active' : ''}
                              style={{
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                background: isCompleted
                                  ? '#C8963E'
                                  : isCurrent
                                  ? 'var(--surface-elevated)'
                                  : 'var(--surface-glass-strong)',
                                border: isCurrent
                                  ? '3px solid var(--gold-sacred)'
                                  : isCompleted
                                  ? '2px solid #FFF'
                                  : '2px solid var(--border-strong)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isCurrent
                                  ? '0 0 22px rgba(200, 150, 62, 0.45), 0 6px 18px rgba(92, 67, 28, 0.18)'
                                  : '0 4px 14px rgba(92, 67, 28, 0.14)',
                                opacity: isLocked ? 0.38 : 1,
                                filter: isLocked ? 'grayscale(1)' : 'none',
                                transition: 'all 0.2s ease',
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: 'var(--font-serif, serif)',
                                  fontSize: isCurrent ? '1.25rem' : '1rem',
                                  fontWeight: 800,
                                  color: isCompleted ? '#FFFDF8' : isCurrent ? 'var(--gold-radiance)' : 'var(--text-dust)',
                                }}
                              >
                                {isCompleted ? '✓' : isLocked ? '-' : lvlNum}
                              </span>
                            </div>

                            {/* Level Label anchored directly underneath the circle */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 'calc(100% + 6px)',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                color: isCurrent ? 'var(--gold-radiance)' : isCompleted ? 'var(--gold-sacred)' : 'var(--text-vellum)',
                                background: 'var(--surface-pill)',
                                backdropFilter: 'blur(8px)',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                whiteSpace: 'nowrap',
                                border: isCurrent ? '1px solid var(--border-strong)' : '1px solid var(--border-soft)',
                                pointerEvents: 'none',
                              }}
                            >
                              L{lvlNum}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* MOBILE ONLY (< 768px) VERTICAL TOP-TO-BOTTOM SINE-WAVE MAP    */}
                {/* ------------------------------------------------------------- */}
                <div
                  className="saga-map-mobile-container"
                  style={{
                    width: '100%',
                    maxWidth: '380px',
                    height: `${MOBILE_SINE_H}px`,
                    margin: '16px auto 48px',
                    position: 'relative',
                  }}
                >
                  <svg
                    viewBox={`0 0 ${MOBILE_SINE_W} ${MOBILE_SINE_H}`}
                    preserveAspectRatio="none"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: `${MOBILE_SINE_H}px`,
                      pointerEvents: 'none',
                      overflow: 'visible',
                      zIndex: 1,
                    }}
                  >
                    <defs>
                      <linearGradient id="goldGradientMobile" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#D8BC7A" />
                        <stop offset="50%" stopColor="#C6A45C" />
                        <stop offset="100%" stopColor="#A98743" />
                      </linearGradient>
                      <filter id="goldGlowMobile" x="-25%" y="-10%" width="150%" height="120%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Under-glow ambient trail */}
                    <path
                      d={getMobileVerticalSinePath(19, 140)}
                      stroke="#C6A45C"
                      strokeWidth="10"
                      fill="none"
                      opacity="0.14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Golden dashed path */}
                    <path
                      d={getMobileVerticalSinePath(19, 140)}
                      stroke="#C6A45C"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray="10 8"
                      opacity="0.48"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Solid illuminated path for completed progression */}
                    {(() => {
                      const activeProgressIndex = Math.max(
                        0,
                        getHighestContiguousCompleted(selectedCategory, completedLevels) - 1
                      );
                      if (activeProgressIndex > 0) {
                        return (
                          <path
                            d={getMobileVerticalSinePath(activeProgressIndex, Math.max(16, activeProgressIndex * 8))}
                            stroke="url(#goldGradientMobile)"
                            strokeWidth="5"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#goldGlowMobile)"
                          />
                        );
                      }
                      return null;
                    })()}
                  </svg>

                  {/* 20 Mobile Vertical Sine Nodes */}
                  <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
                    {Array.from({ length: 20 }).map((_, i) => {
                      const lvlNum = i + 1;
                      const isLocked = false;
                      const isCompleted = completedLevels.includes(`${selectedCategory}-${lvlNum}`);
                      const activeLevel = getActiveNodeLevel(selectedCategory, completedLevels);
                      const isCurrent = !isCompleted && lvlNum === activeLevel;
                      const circleSize = isCurrent ? '56px' : '48px';
                      const pt = MOBILE_MAP_POINTS[i];

                      return (
                        <div
                          key={lvlNum}
                          ref={isCurrent ? mobileActiveNodeRef : undefined}
                          onClick={() => {
                            if (!isLocked) startLevel(lvlNum);
                            else showToast(`Complete L${lvlNum - 1} to unlock this quest!`);
                          }}
                          onTouchStart={() => {
                            const lvl = CATEGORY_LEVELS[selectedCategory]?.[i];
                            if (!isLocked && lvl?.image) void preloadGameImage(lvl.image);
                          }}
                          style={{
                            position: 'absolute',
                            left: `${pt.xPct}%`,
                            top: `${pt.yPx}px`,
                            width: circleSize,
                            height: circleSize,
                            transform: 'translate(-50%, -50%)',
                            cursor: isLocked ? 'not-allowed' : 'pointer',
                            touchAction: 'manipulation',
                            zIndex: isCurrent ? 5 : 2,
                          }}
                        >
                          {/* Node Circle */}
                          <div
                            className={isCurrent ? 'node-pulse-active' : ''}
                            style={{
                              width: '100%',
                              height: '100%',
                              borderRadius: '50%',
                              background: isCompleted
                                ? '#C8963E'
                                : isCurrent
                                ? 'var(--surface-elevated)'
                                : 'var(--surface-glass-strong)',
                              border: isCurrent
                                ? '3px solid var(--gold-sacred)'
                                : isCompleted
                                ? '2px solid #FFF'
                                : '2px solid var(--border-strong)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: isCurrent
                                ? '0 0 22px rgba(200, 150, 62, 0.45), 0 6px 18px rgba(92, 67, 28, 0.18)'
                                : '0 4px 14px rgba(92, 67, 28, 0.14)',
                              opacity: isLocked ? 0.38 : 1,
                              filter: isLocked ? 'grayscale(1)' : 'none',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <span
                              style={{
                                fontFamily: 'var(--font-serif, serif)',
                                fontSize: isCurrent ? '1.28rem' : '1.05rem',
                                fontWeight: 800,
                                color: isCompleted ? '#FFFDF8' : isCurrent ? 'var(--gold-radiance)' : 'var(--text-dust)',
                              }}
                            >
                              {isCompleted ? '✓' : isLocked ? '-' : lvlNum}
                            </span>
                          </div>

                          {/* Level Label anchored directly underneath the circle */}
                          <div
                            style={{
                              position: 'absolute',
                              top: 'calc(100% + 6px)',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: isCurrent ? 'var(--gold-radiance)' : isCompleted ? 'var(--gold-sacred)' : 'var(--text-vellum)',
                              background: 'var(--surface-pill)',
                              backdropFilter: 'blur(8px)',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              whiteSpace: 'nowrap',
                              border: isCurrent ? '1px solid var(--border-strong)' : '1px solid var(--border-soft)',
                              pointerEvents: 'none',
                            }}
                          >
                            L{lvlNum}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
          ) : (
            /* Level Grid View (Mobile-First 2-Column Responsive Grid) */
            <div
              className="saga-grid-view"
            >
              {Array.from({ length: 20 }).map((_, i) => {
                const lvlNum = i + 1;
                const isLocked = false;
                const isCompleted = completedLevels.includes(`${selectedCategory}-${lvlNum}`);
                const activeLevel = getActiveNodeLevel(selectedCategory, completedLevels);
                const isCurrent = !isCompleted && lvlNum === activeLevel;

                return (
                  <div
                    key={lvlNum}
                    onClick={() => {
                      if (!isLocked) startLevel(lvlNum);
                      else showToast(`Complete L${lvlNum - 1} to unlock this quest!`);
                    }}
                    onMouseEnter={() => {
                      const lvl = CATEGORY_LEVELS[selectedCategory]?.[i];
                      if (!isLocked && lvl?.image) void preloadGameImage(lvl.image);
                    }}
                    onTouchStart={() => {
                      const lvl = CATEGORY_LEVELS[selectedCategory]?.[i];
                      if (!isLocked && lvl?.image) void preloadGameImage(lvl.image);
                    }}
                    style={{
                      background: isCurrent
                        ? 'rgba(229, 188, 100, 0.22)'
                        : isCompleted
                        ? 'rgba(16, 185, 129, 0.14)'
                        : 'var(--surface-glass)',
                      backdropFilter: 'blur(12px)',
                      border: isCurrent
                        ? '2px solid var(--gold-sacred)'
                        : isCompleted
                        ? '1px solid #059669'
                        : '1px solid var(--border-subtle)',
                      borderRadius: '12px',
                      padding: '1rem 0.75rem',
                      textAlign: 'center',
                      cursor: isLocked ? 'not-allowed' : 'pointer',
                      opacity: isLocked ? 0.45 : 1,
                      filter: isLocked ? 'grayscale(0.8)' : 'none',
                      transition: 'all 0.2s ease',
                      boxShadow: isCurrent ? '0 8px 24px rgba(184, 144, 72, 0.24)' : 'var(--shadow-card)',
                    }}
                  >
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        background: isCompleted ? '#059669' : isCurrent ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)' : 'rgba(229, 188, 100, 0.18)',
                        color: isCompleted ? '#FFFDF8' : isCurrent ? '#2B1D0E' : 'var(--gold-radiance)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1rem',
                        margin: '0 auto 0.5rem',
                      }}
                    >
                      {isCompleted ? '✓' : isLocked ? '-' : lvlNum}
                    </div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: isCurrent ? 'var(--gold-radiance)' : 'var(--text-vellum)' }}>
                      L{lvlNum}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </main>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* SCREEN 3: PUZZLE PLAY & GUESSING SANCTUM (Centered Single-Column) */}
      {/* ----------------------------------------------------------------- */}
      {screen === 'puzzle-play' && (
        <main className="game-puzzle-main">
          {renderGameTopBand()}

          {/* Centered Puzzle Board in Frosted Glass Bezel */}
          <div className="game-puzzle-board-bezel">
            {(() => {
              const renderGridSize = Math.round(Math.sqrt(boardState.length)) || activeGridSize;
              const tileSizeExpr =
                renderGridSize <= 3
                  ? 'min(116px, 25.5vw)'
                  : renderGridSize === 4
                  ? 'min(74px, 18.5vw)'
                  : renderGridSize === 5
                  ? 'min(60px, 15vw)'
                  : 'min(50px, 12.2vw)';
              const encodedBgUrl = encodeURI(activeLevelData.image);

              return (
            <div className="game-puzzle-board-wrap" style={{ display: 'flex', justifyContent: 'center', maxWidth: '100%' }}>
              <div
                className="game-puzzle-board"
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: `repeat(${renderGridSize}, ${tileSizeExpr})`,
                  gridTemplateRows: `repeat(${renderGridSize}, ${tileSizeExpr})`,
                  gap: renderGridSize >= 5 ? '3px' : '4px',
                  background: 'var(--surface-glass-strong)',
                  backdropFilter: 'blur(14px) saturate(135%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(135%)',
                  padding: '8px',
                  borderRadius: '14px',
                  border: '2px solid var(--border-strong)',
                  boxShadow: 'var(--shadow-elevated)',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  touchAction: 'manipulation',
                  userSelect: 'none',
                }}
              >
                {isPaused && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 20,
                      background: 'var(--surface-modal)',
                      backdropFilter: 'blur(14px)',
                      WebkitBackdropFilter: 'blur(14px)',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '1.25rem',
                      gap: '0.75rem',
                    }}
                  >
                    <h4 style={{ margin: 0, fontFamily: 'var(--font-serif, serif)', fontSize: '1.25rem', color: 'var(--gold-radiance)' }}>
                      {g.pausedTitle}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-dust)', maxWidth: '240px' }}>
                      {g.pausedSubtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsPaused(false)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                        color: '#2B1D0E',
                        fontWeight: 700,
                        padding: '0.55rem 1.25rem',
                        borderRadius: '10px',
                        border: '1px solid rgba(184, 144, 72, 0.5)',
                        cursor: 'pointer',
                        fontSize: '0.86rem',
                      }}
                    >
                      <Play size={14} strokeWidth={2} aria-hidden="true" />
                      <span>{g.resume}</span>
                    </button>
                  </div>
                )}
                {!isPuzzleImageReady && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 10,
                      background: 'var(--surface-modal)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.6rem',
                      color: 'var(--gold-radiance)',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      letterSpacing: '0.03em',
                    }}
                  >
                    <div
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        border: '2.5px solid rgba(184, 144, 72, 0.28)',
                        borderTopColor: '#8A5E1B',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                    <span>Loading Sacred Portrait...</span>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                )}
                {boardState.map((pieceId, slotIdx) => {
                  const isCorrect = pieceId === slotIdx && pieceId !== -1;
                  const isEmpty = pieceId === -1;
                  const isSelected = selectedPieceIdx === slotIdx;

                  if (isEmpty) {
                    return (
                      <div
                        key={slotIdx}
                        className="game-puzzle-tile"
                        onClick={() => handlePieceClick(slotIdx)}
                        style={{
                          width: '100%',
                          height: '100%',
                          aspectRatio: '1 / 1',
                          background: 'rgba(229, 188, 100, 0.14)',
                          border: '2px dashed rgba(168, 121, 40, 0.45)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          touchAction: 'manipulation',
                        }}
                      />
                    );
                  }

                  // Background slice math for NxN grid
                  const r = Math.floor(pieceId / renderGridSize);
                  const c = pieceId % renderGridSize;
                  const denom = Math.max(1, renderGridSize - 1);
                  const bgX = (c / denom) * 100 + '%';
                  const bgY = (r / denom) * 100 + '%';

                  return (
                    <div
                      key={slotIdx}
                      className="game-puzzle-tile"
                      onClick={() => handlePieceClick(slotIdx)}
                      style={{
                        width: '100%',
                        height: '100%',
                        aspectRatio: '1 / 1',
                        backgroundColor: 'var(--surface-inset)',
                        backgroundImage: `url("${encodedBgUrl}")`,
                        backgroundSize: `${renderGridSize * 100}% ${renderGridSize * 100}%`,
                        backgroundPosition: `${bgX} ${bgY}`,
                        backgroundRepeat: 'no-repeat',
                        borderRadius: renderGridSize >= 5 ? '4px' : '6px',
                        cursor: 'pointer',
                        position: 'relative',
                        border: isSelected
                          ? '3px solid #FFF'
                          : isCorrect
                          ? '2px solid #10B981'
                          : '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: isCorrect ? '0 0 12px rgba(16, 185, 129, 0.4)' : 'none',
                        transition: 'transform 0.15s ease',
                        touchAction: 'manipulation',
                        userSelect: 'none',
                      }}
                    >
                      {isCorrect && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '2px',
                            right: '3px',
                            background: 'rgba(16, 185, 129, 0.85)',
                            color: '#FFF',
                            fontSize: renderGridSize >= 5 ? '0.54rem' : '0.62rem',
                            fontWeight: 700,
                            padding: renderGridSize >= 5 ? '0px 3px' : '1px 4px',
                            borderRadius: '3px',
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
              );
            })()}
          </div>

          {/* Centered Interactive Cards Directly Below the Puzzle Board */}
          <div className="game-puzzle-below-stack">
            {/* Divine Hints Card (Top Card) */}
            <div
              className="game-hints-card"
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px) saturate(135%)',
                WebkitBackdropFilter: 'blur(14px) saturate(135%)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '0.85rem 1.1rem',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem',
                  marginBottom: '0.45rem',
                }}
              >
                <span
                  style={{
                    color: 'var(--gold-radiance)',
                    fontFamily: 'var(--font-serif, serif)',
                    fontWeight: 700,
                    fontSize: '0.98rem',
                  }}
                >
                  {g.divineHints}
                </span>
                <span
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    color: 'var(--gold-radiance)',
                    background: 'rgba(229, 188, 100, 0.2)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '9999px',
                    padding: '0.14rem 0.58rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {revealedHints.length}/{activeLevelData.hints.length}
                </span>
              </div>

              {revealedHints.length === 0 ? (
                <p style={{ color: 'var(--text-dust)', fontSize: '13.5px', margin: 0, lineHeight: 1.45 }}>
                  {g.emptyHints}
                </p>
              ) : (
                <div className="game-hints-scroll">
                  {revealedHints.map((hint) => (
                    <div
                      key={hint.index}
                      style={{
                        background: 'rgba(229, 188, 100, 0.16)',
                        borderLeft: '3px solid var(--gold-antique)',
                        padding: '0.45rem 0.75rem',
                        borderRadius: '0 6px 6px 0',
                        fontSize: '13.5px',
                        color: 'var(--text-vellum)',
                        lineHeight: 1.45,
                      }}
                    >
                      <strong style={{ color: 'var(--gold-radiance)', marginRight: '0.35rem' }}>
                        Hint:
                      </strong>
                      {hint.text}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Guess The Name Card (Bottom Card) */}
            <div
              className="game-guess-card"
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px) saturate(135%)',
                WebkitBackdropFilter: 'blur(14px) saturate(135%)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '0.9rem 1.1rem',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-serif, serif)',
                    fontSize: '1rem',
                    color: 'var(--gold-radiance)',
                    margin: 0,
                    fontWeight: 700,
                  }}
                >
                  {g.guessTheName}
                </h3>
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    color: '#2B1D0E',
                    background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                    border: '1px solid rgba(168, 126, 56, 0.5)',
                    borderRadius: '9999px',
                    padding: '0.16rem 0.64rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  +{currentGuessPoints} {g.coins}
                </span>
              </div>

              {guessSuccess ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.65rem' }}>
                  <div
                    role="status"
                    style={{
                      background: 'rgba(16, 185, 129, 0.14)',
                      border: '1px solid #059669',
                      borderRadius: '10px',
                      padding: '0.75rem 0.95rem',
                      color: 'var(--accent-green-text)',
                    }}
                  >
                    <h4 style={{ fontSize: '0.94rem', margin: 0 }}>
                      {guessFeedback || g.levelCompleted}
                    </h4>
                  </div>

                  <div data-testid="level-completion-banner" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const nextId = selectedLevelId + 1;
                        if (nextId <= 20) {
                          startLevel(nextId);
                        } else {
                          setScreen('saga-map');
                        }
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                        color: '#FFF',
                        fontWeight: 700,
                        padding: '0.55rem 1.25rem',
                        borderRadius: '10px',
                        border: 'none',
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                      }}
                    >
                      {g.nextLevel} ➔
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="game-guess-row">
                    <input
                      type="text"
                      value={guessInput}
                      onChange={(e) => {
                        setGuessInput(e.target.value);
                        if (guessStatus !== 'idle') {
                          setGuessStatus('idle');
                          setGuessFeedback(null);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSubmitGuess();
                        }
                      }}
                      placeholder={g.guessPlaceholder}
                      aria-label={g.guessTheName}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        height: '38px',
                        boxSizing: 'border-box',
                        padding: '0 0.85rem',
                        background: 'var(--surface-input)',
                        border: `1px solid ${guessStatus === 'incorrect' || guessStatus === 'empty' ? '#DC2626' : 'var(--border-subtle)'}`,
                        borderRadius: '10px',
                        color: 'var(--text-vellum)',
                        fontSize: '0.88rem',
                        outline: 'none',
                      }}
                    />

                    <button
                      type="button"
                      onClick={handleSubmitGuess}
                      style={{
                        height: '38px',
                        background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                        color: '#2B1D0E',
                        fontWeight: 700,
                        padding: '0 1rem',
                        borderRadius: '10px',
                        border: '1px solid rgba(184, 144, 72, 0.45)',
                        cursor: 'pointer',
                        fontSize: '0.84rem',
                        touchAction: 'manipulation',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 3px 10px rgba(200, 150, 62, 0.22)',
                        flexShrink: 0,
                      }}
                    >
                      {g.submit}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowClue(!showClue)}
                      className="game-clue-btn"
                    >
                      {showClue ? g.hideClue : g.needClue}
                    </button>
                  </div>

                  {showClue && (
                    <div style={{ marginTop: '0.55rem' }}>
                      <div
                        style={{
                          padding: '0.45rem 0.8rem',
                          background: 'rgba(229, 188, 100, 0.16)',
                          borderRadius: '8px',
                          color: 'var(--gold-radiance)',
                          fontSize: '0.82rem',
                          letterSpacing: '0.08em',
                        }}
                      >
                        Letter Clue: <strong>{letterClue}</strong>
                      </div>
                    </div>
                  )}

                  {guessFeedback && !guessSuccess && (
                    <div
                      role="status"
                      style={{
                        color: '#991B1B',
                        background: 'rgba(220, 38, 38, 0.1)',
                        border: '1px solid rgba(220, 38, 38, 0.32)',
                        borderRadius: '8px',
                        padding: '0.45rem 0.75rem',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginTop: '0.6rem',
                      }}
                    >
                      {guessFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* SCREEN 4: DIVINE BOUTIQUE & AVATAR SHOP */}
      {/* ----------------------------------------------------------------- */}
      {screen === 'boutique' && (
        <main style={{ width: '100%', padding: '0 0 2.5rem' }}>
          {renderGameTopBand(
            <h1
              style={{
                fontFamily: 'var(--font-serif, serif)',
                fontSize: 'clamp(1.35rem, 3vw, 1.85rem)',
                color: 'var(--gold-radiance)',
                margin: 0,
                fontWeight: 700,
                textShadow: 'var(--text-shadow-hero)',
              }}
            >
              {g.shop}
            </h1>
          )}
          <div
            style={{
              maxWidth: '1100px',
              margin: '1.15rem auto 0',
              padding: '0 1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2.5rem',
              alignItems: 'start',
            }}
          >
            {/* Left Column: 3D Interactive Avatar Preview */}
            <div
              style={{
                background: 'var(--surface-glass)',
                backdropFilter: 'blur(14px) saturate(135%)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '16px',
                padding: '2rem',
                textAlign: 'center',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-serif, serif)',
                  color: 'var(--gold-radiance)',
                  fontSize: '1.4rem',
                  marginBottom: '0.4rem',
                }}
              >
                Avatar Wardrobe
              </h3>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Equip your relics and adorn your spiritual presence.
              </p>

              {/* 3D Tilt Card */}
              <div
                ref={avatarCardRef}
                onMouseMove={handleAvatarMouseMove}
                onMouseLeave={handleAvatarMouseLeave}
                style={{
                  position: 'relative',
                  width: '260px',
                  height: '320px',
                  margin: '0 auto 1.5rem',
                  background: 'linear-gradient(180deg, rgba(229, 188, 100, 0.18) 0%, var(--surface-elevated) 100%)',
                  borderRadius: '16px',
                  border: '2px solid rgba(184, 144, 72, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  transition: 'transform 0.1s ease',
                  boxShadow: '0 12px 32px rgba(92, 67, 28, 0.16)',
                }}
              >
                {/* Character Base Image */}
                <img
                  src={
                    activeLevelData.cartoon ||
                    activeLevelData.image ||
                    '/game/ramayan/Ramayan/1) rama.webp'
                  }
                  alt={activeLevelData.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/game/ramayan/Ramayan/1) rama.webp';
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />

                {/* Layered Equipped Items Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '0.8rem',
                  }}
                >
                  {/* Top: Crown / Feather / Halo */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {inventory.find((i) => i.id === 'gold-crown' && i.equipped) && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#D8BC7A', background: 'rgba(18,16,12,0.82)', border: '1px solid rgba(198,164,92,0.6)', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>Crown</span>
                    )}
                    {inventory.find((i) => i.id === 'peacock-feather' && i.equipped) && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#93C5FD', background: 'rgba(18,16,12,0.82)', border: '1px solid rgba(56,189,248,0.5)', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>Feather</span>
                    )}
                  </div>

                  {/* Bottom: Relics */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {inventory.find((i) => i.id === 'royal-bow' && i.equipped) && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F3EBDD', background: 'rgba(18,16,12,0.82)', border: '1px solid rgba(198,164,92,0.45)', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>Divine Bow</span>
                    )}
                    {inventory.find((i) => i.id === 'herbal-pot' && i.equipped) && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F3EBDD', background: 'rgba(18,16,12,0.82)', border: '1px solid rgba(198,164,92,0.45)', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>Amrita Urn</span>
                    )}
                    {inventory.find((i) => i.id === 'floral-garland' && i.equipped) && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F3EBDD', background: 'rgba(18,16,12,0.82)', border: '1px solid rgba(198,164,92,0.45)', padding: '0.2rem 0.55rem', borderRadius: '999px' }}>Japa Mala</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--gold-radiance)' }}>
                {activeLevelData.name}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-dust)', marginTop: '0.2rem' }}>
                {activeLevelData.title}
              </div>
            </div>

            {/* Right Column: Catalog of Divine Items */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif, serif)',
                    color: 'var(--gold-radiance)',
                    fontSize: '1.4rem',
                    margin: 0,
                  }}
                >
                  Boutique Catalog
                </h3>
                <div style={{ color: 'var(--gold-sacred)', fontWeight: 700, fontSize: '0.95rem' }}>
                  {coins} Coins
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {SHOP_ITEMS.map((item) => {
                  const owned = inventory.find((i) => i.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className="game-boutique-item"
                      style={{
                        background: 'var(--surface-glass)',
                        backdropFilter: 'blur(14px)',
                        border: owned ? '1px solid #059669' : '1px solid var(--border-subtle)',
                        borderRadius: '12px',
                        padding: '1.1rem 1.4rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                        flexWrap: 'wrap',
                        boxShadow: 'var(--shadow-card)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 700, color: 'var(--text-vellum)', fontSize: '1rem' }}>
                              {item.name}
                            </span>
                            <span
                              style={{
                                fontSize: '0.68rem',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                textTransform: 'uppercase',
                                fontWeight: 700,
                                background:
                                  item.rarity === 'Legendary'
                                    ? 'rgba(229, 188, 100, 0.28)'
                                    : item.rarity === 'Epic'
                                    ? 'rgba(139, 92, 246, 0.16)'
                                    : 'rgba(59, 130, 246, 0.16)',
                                color:
                                  item.rarity === 'Legendary'
                                    ? 'var(--gold-radiance)'
                                    : item.rarity === 'Epic'
                                    ? '#A78BFA'
                                    : '#60A5FA',
                              }}
                            >
                              {item.rarity}
                            </span>
                          </div>
                          <p style={{ color: 'var(--text-dust)', fontSize: '0.8rem', margin: '0.2rem 0' }}>
                            {item.description}
                          </p>
                          <div style={{ color: '#A78BFA', fontSize: '0.75rem', fontStyle: 'italic' }}>
                            {item.benefit}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ color: 'var(--gold-radiance)', fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.95rem' }}>
                          {owned ? '✓ OWNED' : `${item.price} Coins`}
                        </div>

                        {owned ? (
                          <button
                            onClick={() => handleToggleEquip(item.id)}
                            style={{
                              padding: '0.4rem 0.9rem',
                              borderRadius: '6px',
                              border: owned.equipped ? '1px solid #059669' : '1px solid var(--border-subtle)',
                              background: owned.equipped ? 'rgba(16, 185, 129, 0.16)' : 'var(--surface-pill)',
                              color: owned.equipped ? 'var(--accent-green-text)' : 'var(--text-vellum)',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {owned.equipped ? 'Equipped' : 'Equip'}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBuyItem(item)}
                            style={{
                              padding: '0.4rem 1.1rem',
                              borderRadius: '8px',
                              border: '1px solid rgba(184, 144, 72, 0.45)',
                              background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                              color: '#2B1D0E',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            Acquire
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* HOW TO PLAY TUTORIAL MODAL (Matches User Image 2) */}
      {/* ----------------------------------------------------------------- */}
      {showTutorial && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(43, 33, 24, 0.32)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            overflowY: 'auto',
          }}
          onClick={() => setShowTutorial(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="How to Play Rules"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '370px',
              maxHeight: 'calc(100dvh - 2rem)',
              overflowY: 'auto',
              background: 'var(--surface-modal)',
              backdropFilter: 'blur(18px)',
              border: '1px solid var(--border-strong)',
              borderRadius: '14px',
              padding: '1.15rem 1.25rem',
              boxShadow: 'var(--shadow-elevated)',
              textAlign: 'center',
              color: 'var(--text-vellum)',
            }}
          >
            {/* Close Cross */}
            <button
              onClick={() => setShowTutorial(false)}
              aria-label="Close tutorial"
              style={{
                position: 'absolute',
                top: '0.6rem',
                right: '0.6rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-dust)',
                fontSize: '1.2rem',
                cursor: 'pointer',
                padding: '0.2rem',
                lineHeight: 1,
              }}
            >
              ✕
            </button>

            <h2
              style={{
                fontFamily: 'var(--font-serif, serif)',
                fontSize: '1.15rem',
                color: 'var(--gold-radiance)',
                letterSpacing: '0.04em',
                margin: '0 0 0.1rem 0',
              }}
            >
              HOW TO PLAY
            </h2>
            <p
              style={{
                fontSize: '0.62rem',
                color: 'var(--text-dust)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                margin: '0 0 0.75rem 0',
              }}
            >
              YOUR JOURNEY BEGINS HERE
            </p>

            {/* 4 Step Cards (Small & compact) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left', marginBottom: '0.85rem' }}>
              {/* Step 1 */}
              <div
                style={{
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '7px',
                  padding: '0.4rem 0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-radiance)', width: '1.35rem', height: '1.35rem', borderRadius: '50%', border: '1px solid var(--border-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>1</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.78rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>
                    SLIDE PIECES
                  </h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.68rem', color: 'var(--text-dust)', lineHeight: 1.25 }}>
                    Tap a puzzle piece next to the empty slot to slide it into place.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div
                style={{
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '7px',
                  padding: '0.4rem 0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-radiance)', width: '1.35rem', height: '1.35rem', borderRadius: '50%', border: '1px solid var(--border-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>2</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.78rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>
                    UNLOCK HINTS
                  </h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.68rem', color: 'var(--text-dust)', lineHeight: 1.25 }}>
                    Place a piece in its correct spot to reveal a Divine Hint.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div
                style={{
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '7px',
                  padding: '0.4rem 0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-radiance)', width: '1.35rem', height: '1.35rem', borderRadius: '50%', border: '1px solid var(--border-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>3</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.78rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>
                    GUESS THE NAME
                  </h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.68rem', color: 'var(--text-dust)', lineHeight: 1.25 }}>
                    Use hints to guess the answer! Earlier guesses earn more coins.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div
                style={{
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '7px',
                  padding: '0.4rem 0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-radiance)', width: '1.35rem', height: '1.35rem', borderRadius: '50%', border: '1px solid var(--border-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>4</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.78rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>
                    COMPLETE & EARN
                  </h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.68rem', color: 'var(--text-dust)', lineHeight: 1.25 }}>
                    Finish the puzzle to progress and unlock Avatar shop items!
                  </p>
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              style={{
                width: '100%',
                background: 'rgba(229, 188, 100, 0.22)',
                color: 'var(--gold-radiance)',
                fontWeight: 600,
                fontSize: '0.84rem',
                letterSpacing: '0.04em',
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              START JOURNEY
            </button>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* DIVINE INSIGHT MODAL POPUP */}
      {/* ----------------------------------------------------------------- */}
      {activeHintModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9998,
            background: 'var(--surface-overlay)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '420px',
              background: 'var(--surface-modal)',
              backdropFilter: 'blur(18px)',
              border: '1px solid var(--border-strong)',
              borderRadius: '14px',
              padding: '1.8rem',
              textAlign: 'center',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <button
              onClick={() => setActiveHintModal(null)}
              style={{
                position: 'absolute',
                top: '0.8rem',
                right: '0.8rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-dust)',
                fontSize: '1.2rem',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
            <h3
              style={{
                fontFamily: 'var(--font-serif, serif)',
                fontSize: '1.3rem',
                color: 'var(--gold-radiance)',
                margin: '0 0 0.85rem 0',
              }}
            >
              Divine Insight
            </h3>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--text-vellum)',
                lineHeight: 1.5,
                background: 'rgba(229, 188, 100, 0.16)',
                padding: '0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                margin: 0,
              }}
            >
              &ldquo;{activeHintModal}&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
