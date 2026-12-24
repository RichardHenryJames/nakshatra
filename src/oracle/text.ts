import type { Dignity } from '../astro/chart';
import type { LifeTopic } from './intent';

/** Sentence templates for the built-in jyotish. Both languages implement the same interface. */
export interface OracleText {
  topics: Record<LifeTopic, string>;
  greeting: (name: string) => string[];
  thanks: string;
  about: string[];
  unclear: string;
  crisis: { title: string; paragraphs: string[]; helplines: string[]; checkIn: string; followUp: string };
  death: { title: string; paragraphs: string[] };
  minor: string;
  verdict: Record<'strong' | 'mixed' | 'patience', (topic: string) => string>;
  verdictLine: Record<'strong' | 'mixed' | 'patience', string>;
  houseIn: (house: string, theme: string, sign: string, lord: string) => string;
  lordIn: (lord: string, house: string, lordHouse: string, theme: string, dignity: string) => string;
  dignity: Record<Dignity, string>;
  combust: (planet: string) => string;
  occupants: (planets: string, house: string, qualities: string) => string;
  jupiterBlesses: (house: string) => string;
  saturnAsks: (house: string) => string;
  karaka: (planet: string, topic: string, dignity: Dignity) => string;
  dashaActive: (maha: string, antar: string, until: string) => string;
  dashaIndirect: (maha: string, antar: string, until: string, theme: string) => string;
  windowsIntro: (topic: string) => string;
  noWindow: string;
  period: (maha: string, antar: string) => string;
  reasonRules: (planet: string, house: string) => string;
  reasonOccupies: (planet: string, house: string) => string;
  reasonKaraka: (planet: string, topic: string) => string;
  reasonJupiter: string;
  advice: Record<LifeTopic, string[]>;
  notes: {
    health: string; money: string; children: string; unknownTime: string; approxTime: string; unknownDates: string;
    general: string;
  };
  dayTitle: (date: 'today' | 'tomorrow', title: string) => string;
  areas: (love: number, career: number, money: number, health: number) => string;
  lucky: (color: string, num: number) => string;
  luckyTime: (from: string, to: string) => string;
  rahu: (from: string, to: string) => string;
  dashaTitle: string;
  dashaNow: (level: string, planet: string, from: string, to: string) => string;
  levels: [string, string, string];
  dashaNext: (antar: string, from: string) => string;
  saturnTitle: string;
  saturnPeriod: (from: string, to: string, active: boolean) => string;
  manglikTitle: string;
  kaalSarpTitle: string;
  luckyTitle: string;
  remedyTitle: (planet: string) => string;
  remedies: Record<'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu', string[]>;
  remedyNote: string;
  selfTitle: (name: string) => string;
  whyMoon: (sign: string, nakshatra: string) => string;
  whySaturn: (sign: string) => string;
  whyMars: (house: string, reference: 'lagna' | 'moon') => string;
  remedyWhy: (planet: string) => string;
  selfLagna: (sign: string, text: string) => string;
  selfMoon: (sign: string, text: string) => string;
  selfNakshatra: (name: string, pada: number, trait: string) => string;
  generalTitle: string;
  generalStrong: (topics: string) => string;
  generalCare: (topics: string) => string;
  suggestions: Record<'start' | LifeTopic | 'day' | 'dasha' | 'other', string[]>;
}

const topicsEn: Record<LifeTopic, string> = {
  marriage: 'Marriage', love: 'Love life', career: 'Career', business: 'Business', money: 'Money', health: 'Health',
  education: 'Studies', children: 'Children', family: 'Family', travel: 'Travel and abroad', property: 'Home and vehicle',
};

const karakaEn: Record<Dignity, string> = {
  exalted: 'exalted', debilitated: 'debilitated', own: 'in its own sign', friend: 'in a friendly sign',
  neutral: 'in a neutral sign', enemy: 'in a less comfortable sign',
};

export const oracleEn: OracleText = {
  topics: topicsEn,
  greeting: (name) => [
    `Namaste ${name} 🙏 I have your kundli open.`,
    'Ask me about marriage, love, career, money, health, studies, or how your day looks. I will show you why.',
  ],
  thanks: 'You are most welcome. May your day be calm and bright. 🌟',
  about: [
    'I am Nakshatra, an AI jyotish. I am software, not a human astrologer.',
    'I calculate your chart with real astronomical positions (Lahiri ayanamsa) and explain it using classical Vedic rules. Treat what I say as guidance for reflection, not certainty.',
  ],
  unclear: 'I want to get this right. Could you ask about one area, such as career, marriage, money, health, studies, family or today?',
  crisis: {
    title: 'You matter, and you are not alone',
    paragraphs: [
      'I am really sorry you are feeling this way. No planet or chart decides your worth or your future, and this feeling can change with support.',
      'Please talk to someone right now: a person you trust, or one of these free helplines. If you are in immediate danger, call your local emergency number (112 in India).',
    ],
    helplines: [
      'India: Tele-MANAS 14416 or 1-800-891-4416 (24x7)', 'India: KIRAN 1800-599-0019', 'US and Canada: call or text 988',
      'UK and Ireland: Samaritans 116 123', 'Elsewhere: findahelpline.com',
    ],
    checkIn: 'I am still here with you. You do not have to carry this alone: please reach out to someone you trust or one of these helplines now.',
    followUp: 'And if things still feel heavy, please call Tele-MANAS on 14416 or your local helpline.',
  },
  death: {
    title: 'I do not predict death or lifespan',
    paragraphs: [
      'No chart can reliably tell when someone will die, and claiming so only creates fear.',
      'If you are worried about health, a doctor is the right person, and I am happy to look at supportive periods for wellbeing. If thoughts feel heavy, please call Tele-MANAS on 14416 (India) or your local helpline.',
    ],
  },
  minor: 'This question belongs to adult life. For now, studies, friendships and family are what your chart can best support.',
  verdict: {
    strong: (t) => `${t}: your chart is supportive`,
    mixed: (t) => `${t}: a mixed picture, effort pays off`,
    patience: (t) => `${t}: patience and steady work`,
  },
  verdictLine: {
    strong: 'The core factors for this are well placed. Make use of the good periods below.',
    mixed: 'There are helpful factors and some friction. Your choices and timing make a real difference here.',
    patience: 'This area asks more of you. It is not denied; it grows through patience, preparation and good timing.',
  },
  houseIn: (house, theme, sign, lord) => `Your ${house} house (${theme}) falls in ${sign}, ruled by ${lord}.`,
  lordIn: (lord, house, lordHouse, theme, dignity) => `${lord}, ruler of your ${house} house, sits in your ${lordHouse} house (${theme})${dignity}.`,
  dignity: {
    exalted: ' and is exalted, a real strength', debilitated: ' and is debilitated, so this needs extra care',
    own: ' in its own sign, stable and strong', friend: ' in a friendly sign', neutral: '', enemy: ' in a less comfortable sign',
  },
  combust: (p) => `${p} is close to the Sun (combust), so its results can feel delayed.`,
  occupants: (planets, house, qualities) => `${planets} in your ${house} house brings ${qualities} to this area.`,
  jupiterBlesses: (house) => `Jupiter influences your ${house} house, a traditional protection and support.`,
  saturnAsks: (house) => `Saturn influences your ${house} house: results come slowly, but they last.`,
  karaka: (planet, topic, dignity) => `${planet}, the natural significator of ${topic.toLowerCase()}, is ${karakaEn[dignity]}.`,
  dashaActive: (maha, antar, until) => `Right now you are in ${maha}–${antar} (until ${until}), which directly activates this area.`,
  dashaIndirect: (maha, antar, until, theme) => `Right now you are in ${maha}–${antar} (until ${until}), ${theme}.`,
  windowsIntro: (topic) => `Stronger periods for ${topic.toLowerCase()} in the coming years:`,
  noWindow: 'No single period stands out strongly in the next few years; steady effort counts more than timing here.',
  period: (maha, antar) => `${maha}–${antar} period`,
  reasonRules: (p, house) => `${p} rules your ${house} house`,
  reasonOccupies: (p, house) => `${p} sits in your ${house} house`,
  reasonKaraka: (p, topic) => `${p} is the significator of ${topic.toLowerCase()}`,
  reasonJupiter: 'Jupiter’s transit supports it',
  advice: {
    marriage: ['Be clear about your own values before looking for a match.', 'Talk openly with family about timelines and expectations.', 'Use kundli matching as one input, never the only one.'],
    love: ['Say what you need, kindly and directly.', 'Watch actions, not only words.', 'Respect a “no”, yours and theirs.'],
    career: ['Pick one skill to sharpen over the next 90 days.', 'Keep a record of your wins for appraisals and interviews.', 'Apply or pitch during the stronger periods, but prepare now.'],
    business: ['Test with a small budget before scaling.', 'Put partnership terms in writing.', 'Keep six months of expenses as a cushion.'],
    money: ['Automate a small saving every month.', 'Clear high-interest debt first.', 'Never invest on a promise of guaranteed returns.'],
    health: ['Keep a regular sleep and meal routine.', 'Get a yearly check-up even when you feel fine.', 'Move for 30 minutes on most days.'],
    education: ['Study in short focused blocks with revision.', 'Practise past papers under timed conditions.', 'Sleep well before exams; memory needs it.'],
    children: ['Speak with a doctor early if you are planning a family.', 'Give yourselves time; stress helps no one.', 'Children thrive on attention more than perfection.'],
    family: ['Listen fully before replying.', 'Set one shared weekly family time.', 'Choose calm moments for hard talks.'],
    travel: ['Check official visa rules and timelines early.', 'Build savings for the first six months abroad.', 'Verify every agent and offer before paying.'],
    property: ['Verify titles and approvals with a lawyer.', 'Keep EMIs within what you can comfortably pay.', 'Do not rush a deal because of a deadline.'],
  },
  notes: {
    health: 'Astrology is not medical advice. Please consult a qualified doctor for health concerns.',
    money: 'This is not financial advice. Consult a registered adviser before investing.',
    children: 'Astrology cannot assess fertility. A doctor can.',
    unknownTime: 'Your birth time is unknown, so houses are counted from your Moon (Chandra lagna).',
    approxTime: 'Your birth time is approximate, so lagna-based points may shift.',
    unknownDates: 'Without a birth time these dates are estimates and could be off by years.',
    general: 'Astrology offers reflection, not certainty. Your choices matter most.',
  },
  dayTitle: (date, title) => `${date === 'today' ? 'Today' : 'Tomorrow'}: ${title}`,
  areas: (l, c, m, h) => `Love ${l} · Career ${c} · Money ${m} · Health ${h} (out of 100)`,
  lucky: (color, num) => `Lucky colour ${color}, lucky number ${num}.`,
  luckyTime: (from, to) => `Good time: ${from} – ${to}.`,
  rahu: (from, to) => `Avoid starting new things during Rahu Kaal (${from} – ${to}).`,
  dashaTitle: 'Your current dasha',
  dashaNow: (level, planet, from, to) => `${level}: ${planet} (${from} – ${to})`,
  levels: ['Mahadasha', 'Antardasha', 'Pratyantar'],
  dashaNext: (antar, from) => `Next: ${antar} antardasha from ${from}.`,
  saturnTitle: 'Saturn and Sade Sati',
  saturnPeriod: (from, to, active) => (active ? `This Sade Sati runs from about ${from} to ${to}.` : `Your next Sade Sati is from about ${from} to ${to}.`),
  manglikTitle: 'Manglik check',
  kaalSarpTitle: 'Kaal Sarp check',
  luckyTitle: 'Your lucky picks today',
  remedyTitle: (p) => `Simple practices for ${p}`,
  remedies: {
    sun: ['Offer water to the rising Sun.', 'Keep a steady morning routine.', 'Respect your father and elders.'],
    moon: ['Spend a few quiet minutes near water or in moonlight.', 'Stay hydrated and sleep on time.', 'Care for your mother or a mother figure.'],
    mars: ['Exercise regularly to channel energy.', 'Pause before reacting in anger.', 'Donate blood if your doctor says it is safe.'],
    mercury: ['Read or write a little daily.', 'Speak truthfully and keep promises.', 'Feed green fodder to cows or plant something green.'],
    jupiter: ['Learn from a teacher or mentor.', 'Give to education if you can.', 'Practise gratitude each morning.'],
    venus: ['Keep your surroundings clean and pleasant.', 'Appreciate your partner and women in your life.', 'Make time for art or music.'],
    saturn: ['Serve someone who cannot repay you.', 'Be punctual and finish what you start.', 'Help the elderly or workers around you.'],
    rahu: ['Limit screen time and avoid shortcuts.', 'Meditate for clarity.', 'Help those on the margins.'],
    ketu: ['Meditate or sit in silence daily.', 'Let go of one thing you no longer need.', 'Be kind to stray animals.'],
  },
  remedyNote: 'You never need expensive gemstones or paid pujas. Sincere, simple practice is enough.',
  selfTitle: (name) => `${name}, here is your nature`,
  whyMoon: (sign, nakshatra) => `Your Moon is in ${sign}, ${nakshatra} nakshatra.`,
  whySaturn: (sign) => `Saturn is currently in ${sign}.`,
  whyMars: (house, reference) => `Mars is in the ${house} house from your ${reference === 'lagna' ? 'lagna' : 'Moon'}.`,
  remedyWhy: (planet) => `Chosen because you are in ${planet} mahadasha.`,
  selfLagna: (sign, text) => `Lagna ${sign}: ${text}`,
  selfMoon: (sign, text) => `Moon sign ${sign}: ${text}`,
  selfNakshatra: (name, pada, trait) => `Nakshatra ${name}, pada ${pada}: you are ${trait}.`,
  generalTitle: 'What the period ahead looks like',
  generalStrong: (topics) => `Better supported in your chart: ${topics}.`,
  generalCare: (topics) => `Give extra care to: ${topics}.`,
  suggestions: {
    start: ['How is my day today?', 'When will I get married?', 'How is my career this year?', 'Am I in Sade Sati?', 'Tell me about my nature'],
    marriage: ['When will I get married?', 'Am I Manglik?', 'How is my love life?'],
    love: ['Will my relationship lead to marriage?', 'How is my day today?', 'What is my lucky colour?'],
    career: ['When will I get a promotion?', 'Should I start a business?', 'Can I work abroad?'],
    business: ['How are my finances?', 'When is a good time to start?', 'How is my career?'],
    money: ['When will money improve?', 'Should I start a business?', 'What practices help me?'],
    health: ['How is my day today?', 'What practices help me?', 'Am I in Sade Sati?'],
    education: ['Will I study abroad?', 'How is my career?', 'What is my lucky colour?'],
    children: ['How is my family life?', 'How is my health?', 'What practices help me?'],
    family: ['How is my home and property?', 'How is my health?', 'How is my day today?'],
    travel: ['When can I travel abroad?', 'How is my career?', 'How are my finances?'],
    property: ['When can I buy a house?', 'How are my finances?', 'What is my current dasha?'],
    day: ['What about tomorrow?', 'What is my lucky colour?', 'How is my career this year?'],
    dasha: ['Am I in Sade Sati?', 'When will I get married?', 'How is my career this year?'],
    other: ['How is my day today?', 'How is my career this year?', 'What is my current dasha?'],
  },
};

const topicsHi: Record<LifeTopic, string> = {
  marriage: 'विवाह', love: 'प्रेम जीवन', career: 'करियर', business: 'व्यापार', money: 'धन', health: 'स्वास्थ्य',
  education: 'पढ़ाई', children: 'संतान', family: 'परिवार', travel: 'यात्रा और विदेश', property: 'घर और वाहन',
};

const karakaHi: Record<Dignity, string> = {
  exalted: 'उच्च', debilitated: 'नीच', own: 'स्वराशि में', friend: 'मित्र राशि में', neutral: 'सम राशि में',
  enemy: 'शत्रु राशि में',
};

export const oracleHi: OracleText = {
  topics: topicsHi,
  greeting: (name) => [
    `नमस्ते ${name} 🙏 आपकी कुंडली मेरे सामने है।`,
    'विवाह, प्रेम, करियर, धन, स्वास्थ्य, पढ़ाई या आज के दिन के बारे में पूछिए। मैं कारण भी बताऊँगी।',
  ],
  thanks: 'आपका स्वागत है। आपका दिन शांत और उज्ज्वल रहे। 🌟',
  about: [
    'मैं नक्षत्र हूँ, एक AI ज्योतिषी। मैं सॉफ़्टवेयर हूँ, इंसान नहीं।',
    'मैं वास्तविक खगोलीय गणना (लाहिरी अयनांश) से आपकी कुंडली बनाकर वैदिक नियमों से समझाती हूँ। इसे मार्गदर्शन मानें, निश्चित भविष्य नहीं।',
  ],
  unclear: 'मैं सही जवाब देना चाहती हूँ। कृपया किसी एक विषय पर पूछें: करियर, विवाह, धन, स्वास्थ्य, पढ़ाई, परिवार या आज का दिन।',
  crisis: {
    title: 'आप महत्वपूर्ण हैं, और आप अकेले नहीं हैं',
    paragraphs: [
      'मुझे बहुत दुख है कि आप ऐसा महसूस कर रहे हैं। कोई ग्रह या कुंडली आपकी कीमत या भविष्य तय नहीं करती, और सहारे से यह भावना बदल सकती है।',
      'कृपया अभी किसी भरोसेमंद व्यक्ति या इन निःशुल्क हेल्पलाइन से बात करें। तुरंत खतरा हो तो 112 पर कॉल करें।',
    ],
    helplines: [
      'भारत: Tele-MANAS 14416 या 1-800-891-4416 (24x7)', 'भारत: KIRAN 1800-599-0019', 'अमेरिका/कनाडा: 988 पर कॉल या संदेश',
      'यूके/आयरलैंड: Samaritans 116 123', 'अन्य देश: findahelpline.com',
    ],
    checkIn: 'मैं अभी भी आपके साथ हूँ। आपको यह अकेले नहीं सहना है: कृपया अभी किसी भरोसेमंद व्यक्ति या इन हेल्पलाइन से बात करें।',
    followUp: 'और अगर मन अब भी भारी लगे, तो Tele-MANAS 14416 या अपनी स्थानीय हेल्पलाइन पर कॉल करें।',
  },
  death: {
    title: 'मैं मृत्यु या आयु की भविष्यवाणी नहीं करती',
    paragraphs: [
      'कोई कुंडली भरोसे से नहीं बता सकती कि किसी की मृत्यु कब होगी, ऐसा दावा सिर्फ़ डर पैदा करता है।',
      'स्वास्थ्य की चिंता हो तो डॉक्टर से मिलें। मन भारी लगे तो Tele-MANAS 14416 पर बात करें।',
    ],
  },
  minor: 'यह वयस्क जीवन का प्रश्न है। अभी आपकी कुंडली पढ़ाई, दोस्ती और परिवार में सबसे अच्छा साथ देती है।',
  verdict: {
    strong: (t) => `${t}: कुंडली का साथ अच्छा है`,
    mixed: (t) => `${t}: मिला-जुला, मेहनत फल देगी`,
    patience: (t) => `${t}: धैर्य और निरंतर प्रयास`,
  },
  verdictLine: {
    strong: 'इसके मुख्य कारक अच्छी स्थिति में हैं। नीचे दिए शुभ समय का लाभ लें।',
    mixed: 'कुछ सहायक और कुछ चुनौती वाले कारक हैं। आपके निर्णय और समय बड़ा फ़र्क डालेंगे।',
    patience: 'यह क्षेत्र आपसे ज़्यादा प्रयास माँगता है। मना नहीं है; धैर्य, तैयारी और सही समय से बढ़ेगा।',
  },
  houseIn: (house, theme, sign, lord) => `आपका ${house} भाव (${theme}) ${sign} राशि में है, जिसके स्वामी ${lord} हैं।`,
  lordIn: (lord, house, lordHouse, theme, dignity) => `${house} भाव के स्वामी ${lord} आपके ${lordHouse} भाव (${theme}) में हैं${dignity}।`,
  dignity: {
    exalted: ' और उच्च के हैं, जो बड़ी ताकत है', debilitated: ' और नीच के हैं, इसलिए अतिरिक्त ध्यान दें',
    own: ' और स्वराशि में स्थिर व बलवान हैं', friend: ' और मित्र राशि में हैं', neutral: '', enemy: ' और शत्रु राशि में हैं',
  },
  combust: (p) => `${p} सूर्य के बहुत पास (अस्त) हैं, इसलिए फल देर से मिल सकते हैं।`,
  occupants: (planets, house, qualities) => `${house} भाव में ${planets}: इस क्षेत्र में ${qualities} का प्रभाव।`,
  jupiterBlesses: (house) => `${house} भाव पर गुरु का प्रभाव है, जो रक्षा और सहारा देता है।`,
  saturnAsks: (house) => `${house} भाव पर शनि का प्रभाव है: फल धीरे पर टिकाऊ मिलते हैं।`,
  karaka: (planet, topic, dignity) => `${topic} के कारक ${planet} ${karakaHi[dignity]} हैं।`,
  dashaActive: (maha, antar, until) => `अभी ${maha}–${antar} की दशा (${until} तक) चल रही है, जो इस क्षेत्र को सीधे सक्रिय करती है।`,
  dashaIndirect: (maha, antar, until, theme) => `अभी ${maha}–${antar} की दशा (${until} तक) चल रही है: ${theme}।`,
  windowsIntro: (topic) => `आने वाले वर्षों में ${topic} के लिए बेहतर समय:`,
  noWindow: 'अगले कुछ वर्षों में कोई एक समय विशेष रूप से अलग नहीं दिखता; यहाँ समय से ज़्यादा निरंतर प्रयास मायने रखता है।',
  period: (maha, antar) => `${maha}–${antar} दशा`,
  reasonRules: (p, house) => `${p} ${house} भाव के स्वामी हैं`,
  reasonOccupies: (p, house) => `${p} आपके ${house} भाव में हैं`,
  reasonKaraka: (p, topic) => `${p} ${topic} के कारक हैं`,
  reasonJupiter: 'गुरु का गोचर साथ देता है',
  advice: {
    marriage: ['रिश्ता खोजने से पहले अपने मूल्य स्पष्ट करें।', 'परिवार से समय और अपेक्षाओं पर खुलकर बात करें।', 'कुंडली मिलान को एक आधार मानें, अकेला आधार नहीं।'],
    love: ['अपनी ज़रूरत प्यार से और साफ़ कहें।', 'शब्दों के साथ व्यवहार भी देखें।', '“ना” का सम्मान करें, अपनी भी और उनकी भी।'],
    career: ['अगले 90 दिनों में एक कौशल निखारें।', 'अपनी उपलब्धियों का रिकॉर्ड रखें।', 'शुभ समय में आवेदन करें, पर तैयारी अभी से करें।'],
    business: ['बड़ा करने से पहले छोटे बजट से परखें।', 'साझेदारी की शर्तें लिखित रखें।', 'छह महीने के खर्च का बचाव रखें।'],
    money: ['हर महीने थोड़ी बचत स्वतः करें।', 'महँगे कर्ज़ पहले चुकाएँ।', 'गारंटीड रिटर्न के वादे पर निवेश न करें।'],
    health: ['नींद और भोजन का नियमित समय रखें।', 'साल में एक बार जाँच करवाएँ।', 'ज़्यादातर दिन 30 मिनट सक्रिय रहें।'],
    education: ['छोटे-छोटे समय में एकाग्र पढ़ाई और दोहराव करें।', 'समय बाँधकर पुराने प्रश्नपत्र हल करें।', 'परीक्षा से पहले पूरी नींद लें।'],
    children: ['परिवार की योजना हो तो डॉक्टर से जल्दी मिलें।', 'खुद को समय दें; तनाव मदद नहीं करता।', 'बच्चों को पूर्णता से ज़्यादा आपका ध्यान चाहिए।'],
    family: ['जवाब देने से पहले पूरा सुनें।', 'हफ़्ते में एक साझा पारिवारिक समय रखें।', 'कठिन बातें शांत समय में करें।'],
    travel: ['वीज़ा के आधिकारिक नियम पहले से जाँचें।', 'विदेश के पहले छह महीनों के लिए बचत रखें।', 'पैसे देने से पहले हर एजेंट की पुष्टि करें।'],
    property: ['वकील से कागज़ और मंज़ूरी की जाँच करवाएँ।', 'EMI अपनी आराम की सीमा में रखें।', 'समय-सीमा के दबाव में सौदा न करें।'],
  },
  notes: {
    health: 'ज्योतिष चिकित्सा सलाह नहीं है। स्वास्थ्य के लिए डॉक्टर से मिलें।',
    money: 'यह वित्तीय सलाह नहीं है। निवेश से पहले पंजीकृत सलाहकार से पूछें।',
    children: 'ज्योतिष प्रजनन क्षमता नहीं बता सकता, डॉक्टर बता सकते हैं।',
    unknownTime: 'जन्म समय अज्ञात है, इसलिए भाव चंद्र से गिने गए हैं (चंद्र लग्न)।',
    approxTime: 'जन्म समय अंदाज़न है, इसलिए लग्न से जुड़ी बातें बदल सकती हैं।',
    unknownDates: 'जन्म समय के बिना ये तारीखें अनुमान हैं और कई वर्ष आगे-पीछे हो सकती हैं।',
    general: 'ज्योतिष आत्मचिंतन देता है, निश्चितता नहीं। आपके निर्णय सबसे महत्वपूर्ण हैं।',
  },
  dayTitle: (date, title) => `${date === 'today' ? 'आज' : 'कल'}: ${title}`,
  areas: (l, c, m, h) => `प्रेम ${l} · करियर ${c} · धन ${m} · स्वास्थ्य ${h} (100 में से)`,
  lucky: (color, num) => `शुभ रंग ${color}, शुभ अंक ${num}।`,
  luckyTime: (from, to) => `शुभ समय: ${from} – ${to}।`,
  rahu: (from, to) => `राहु काल (${from} – ${to}) में नया काम शुरू न करें।`,
  dashaTitle: 'आपकी वर्तमान दशा',
  dashaNow: (level, planet, from, to) => `${level}: ${planet} (${from} – ${to})`,
  levels: ['महादशा', 'अंतर्दशा', 'प्रत्यंतर'],
  dashaNext: (antar, from) => `आगे: ${from} से ${antar} की अंतर्दशा।`,
  saturnTitle: 'शनि और साढ़े साती',
  saturnPeriod: (from, to, active) => (active ? `यह साढ़े साती लगभग ${from} से ${to} तक है।` : `अगली साढ़े साती लगभग ${from} से ${to} तक होगी।`),
  manglikTitle: 'मांगलिक जाँच',
  kaalSarpTitle: 'कालसर्प जाँच',
  luckyTitle: 'आज के आपके शुभ संकेत',
  remedyTitle: (p) => `${p} के लिए सरल उपाय`,
  remedies: {
    sun: ['उगते सूर्य को जल दें।', 'सुबह की नियमित दिनचर्या रखें।', 'पिता और बड़ों का सम्मान करें।'],
    moon: ['कुछ शांत पल जल या चाँदनी के पास बिताएँ।', 'पानी पिएँ और समय पर सोएँ।', 'माँ या मातृ-तुल्य की सेवा करें।'],
    mars: ['ऊर्जा को व्यायाम में लगाएँ।', 'गुस्से में जवाब देने से पहले रुकें।', 'डॉक्टर की अनुमति हो तो रक्तदान करें।'],
    mercury: ['रोज़ थोड़ा पढ़ें या लिखें।', 'सच बोलें और वादे निभाएँ।', 'गाय को हरा चारा दें या पौधा लगाएँ।'],
    jupiter: ['किसी गुरु या मार्गदर्शक से सीखें।', 'हो सके तो शिक्षा के लिए दान करें।', 'हर सुबह कृतज्ञता व्यक्त करें।'],
    venus: ['आसपास साफ़ और सुंदर रखें।', 'जीवनसाथी और महिलाओं का सम्मान करें।', 'कला या संगीत के लिए समय दें।'],
    saturn: ['उसकी सेवा करें जो लौटा न सके।', 'समय के पाबंद रहें और काम पूरा करें।', 'बुज़ुर्गों और श्रमिकों की मदद करें।'],
    rahu: ['स्क्रीन समय घटाएँ और शॉर्टकट से बचें।', 'स्पष्टता के लिए ध्यान करें।', 'ज़रूरतमंदों की मदद करें।'],
    ketu: ['रोज़ थोड़ा मौन या ध्यान करें।', 'एक अनावश्यक चीज़ छोड़ें।', 'बेसहारा पशुओं पर दया करें।'],
  },
  remedyNote: 'महँगे रत्न या पैसे वाली पूजा की कोई ज़रूरत नहीं। सच्चा और सरल अभ्यास काफ़ी है।',
  selfTitle: (name) => `${name}, आपका स्वभाव`,
  whyMoon: (sign, nakshatra) => `आपका चंद्र ${sign} राशि, ${nakshatra} नक्षत्र में है।`,
  whySaturn: (sign) => `शनि इस समय ${sign} राशि में हैं।`,
  whyMars: (house, reference) => `मंगल आपके ${reference === 'lagna' ? 'लग्न' : 'चंद्र'} से ${house} भाव में है।`,
  remedyWhy: (planet) => `${planet} की महादशा चल रही है, इसलिए।`,
  selfLagna: (sign, text) => `लग्न ${sign}: ${text}`,
  selfMoon: (sign, text) => `चंद्र राशि ${sign}: ${text}`,
  selfNakshatra: (name, pada, trait) => `नक्षत्र ${name}, चरण ${pada}: आप ${trait} हैं।`,
  generalTitle: 'आने वाला समय',
  generalStrong: (topics) => `कुंडली में अधिक सहयोग: ${topics}।`,
  generalCare: (topics) => `अतिरिक्त ध्यान दें: ${topics}।`,
  suggestions: {
    start: ['आज का दिन कैसा रहेगा?', 'मेरी शादी कब होगी?', 'इस साल करियर कैसा रहेगा?', 'क्या साढ़े साती चल रही है?', 'मेरा स्वभाव बताइए'],
    marriage: ['मेरी शादी कब होगी?', 'क्या मैं मांगलिक हूँ?', 'प्रेम जीवन कैसा रहेगा?'],
    love: ['क्या रिश्ता शादी तक पहुँचेगा?', 'आज का दिन कैसा रहेगा?', 'मेरा शुभ रंग क्या है?'],
    career: ['प्रमोशन कब मिलेगा?', 'क्या मुझे व्यापार करना चाहिए?', 'क्या विदेश में नौकरी मिलेगी?'],
    business: ['धन की स्थिति कैसी है?', 'शुरू करने का अच्छा समय कब है?', 'करियर कैसा रहेगा?'],
    money: ['पैसों की तंगी कब दूर होगी?', 'क्या मुझे व्यापार करना चाहिए?', 'मेरे लिए कौन से उपाय हैं?'],
    health: ['आज का दिन कैसा रहेगा?', 'मेरे लिए कौन से उपाय हैं?', 'क्या साढ़े साती चल रही है?'],
    education: ['क्या विदेश में पढ़ाई होगी?', 'करियर कैसा रहेगा?', 'मेरा शुभ रंग क्या है?'],
    children: ['पारिवारिक जीवन कैसा रहेगा?', 'स्वास्थ्य कैसा रहेगा?', 'मेरे लिए कौन से उपाय हैं?'],
    family: ['घर और संपत्ति कैसी रहेगी?', 'स्वास्थ्य कैसा रहेगा?', 'आज का दिन कैसा रहेगा?'],
    travel: ['विदेश यात्रा कब होगी?', 'करियर कैसा रहेगा?', 'धन की स्थिति कैसी है?'],
    property: ['घर कब खरीद पाऊँगा?', 'धन की स्थिति कैसी है?', 'मेरी वर्तमान दशा क्या है?'],
    day: ['कल कैसा रहेगा?', 'मेरा शुभ रंग क्या है?', 'इस साल करियर कैसा रहेगा?'],
    dasha: ['क्या साढ़े साती चल रही है?', 'मेरी शादी कब होगी?', 'इस साल करियर कैसा रहेगा?'],
    other: ['आज का दिन कैसा रहेगा?', 'इस साल करियर कैसा रहेगा?', 'मेरी वर्तमान दशा क्या है?'],
  },
};
