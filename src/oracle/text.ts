import type { Dignity } from '../astro/chart';
import type { Outlook } from '../astro/timeline';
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
  /** Said to requests that are not astrology. */
  offTopic: string;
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
  /** For questions that do not ask "when": the months ahead. */
  nearIntro: (topic: string) => string;
  outlook: Record<Outlook, string>;
  bestPhase: string;
  phasePlanet: (planet: string) => string;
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
      'India: Tele-MANAS 14416 or 1-800-891-4416 (24x7)', 'US and Canada: call or text 988',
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
  offTopic: 'I only help with astrology and your kundli: marriage, love, career, money, health, studies, good timing and matching. Ask me about any of these.',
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
  nearIntro: (topic) => `Your next months for ${topic.toLowerCase()}:`,
  outlook: { good: 'Favourable', mixed: 'Mixed', care: 'Go carefully' },
  bestPhase: 'Strongest stretch',
  phasePlanet: (planet) => `${planet} pratyantar, a short dasha period`,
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
  marriage: 'विवाह', love: 'प्रेम जीवन', career: 'करियर', business: 'व्यापार', money: 'धन', health: 'सेहत',
  education: 'पढ़ाई', children: 'संतान', family: 'परिवार', travel: 'यात्रा और विदेश', property: 'घर और वाहन',
};

const karakaHi: Record<Dignity, string> = {
  exalted: 'उच्च के', debilitated: 'नीच के', own: 'अपनी राशि में', friend: 'मित्र राशि में', neutral: 'सम राशि में',
  enemy: 'शत्रु राशि में',
};

export const oracleHi: OracleText = {
  topics: topicsHi,
  greeting: (name) => [
    `नमस्ते ${name} जी 🙏 आपकी कुंडली मेरे सामने खुली है।`,
    'विवाह, प्रेम, करियर, धन, सेहत, पढ़ाई या आज के दिन के बारे में पूछिए। हर जवाब की वजह भी बताऊँगी।',
  ],
  thanks: 'आपका बहुत-बहुत स्वागत है। आपका दिन मंगलमय हो। 🌟',
  about: [
    'मैं नक्षत्र हूँ, एक AI ज्योतिषी। मैं कंप्यूटर प्रोग्राम हूँ, कोई इंसान नहीं।',
    'आपकी कुंडली असली खगोलीय गणना (लाहिरी अयनांश) से बनती है और मैं उसे वैदिक ज्योतिष के नियमों से समझाती हूँ। मेरी बात को मार्गदर्शन मानें, पत्थर की लकीर नहीं।',
  ],
  unclear: 'मैं आपको सही जवाब देना चाहती हूँ। कृपया किसी एक विषय पर पूछें, जैसे करियर, विवाह, धन, सेहत, पढ़ाई, परिवार या आज का दिन।',
  crisis: {
    title: 'आप अनमोल हैं, और अकेले नहीं हैं',
    paragraphs: [
      'आप ऐसा महसूस कर रहे हैं, यह जानकर मुझे बहुत दुख हुआ। कोई ग्रह या कुंडली आपकी कीमत या आने वाला कल तय नहीं करती, और सही सहारे से यह एहसास बदल सकता है।',
      'कृपया अभी किसी अपने से या नीचे दी गई मुफ़्त हेल्पलाइन पर बात करें। अगर तुरंत खतरा हो तो 112 पर फ़ोन करें।',
    ],
    helplines: [
      'भारत: Tele-MANAS 14416 या 1-800-891-4416 (24 घंटे)', 'अमेरिका/कनाडा: 988 पर कॉल या मैसेज',
      'यूके/आयरलैंड: Samaritans 116 123', 'अन्य देश: findahelpline.com',
    ],
    checkIn: 'मैं अभी भी आपके साथ हूँ। यह बोझ अकेले मत उठाइए। किसी अपने से या इनमें से किसी हेल्पलाइन पर अभी बात कीजिए।',
    followUp: 'और अगर मन अब भी भारी लगे, तो Tele-MANAS 14416 या अपनी नज़दीकी हेल्पलाइन पर ज़रूर बात करें।',
  },
  death: {
    title: 'मैं मृत्यु या आयु की भविष्यवाणी नहीं करती',
    paragraphs: [
      'कोई भी कुंडली पक्के तौर पर नहीं बता सकती कि किसी की मृत्यु कब होगी। ऐसा दावा सिर्फ़ डर फैलाता है।',
      'सेहत की चिंता हो तो डॉक्टर से मिलें; चाहें तो मैं सेहत के लिए अनुकूल समय देख सकती हूँ। मन बहुत भारी लगे तो Tele-MANAS 14416 पर बात करें।',
    ],
  },
  minor: 'यह सवाल बड़े होने के बाद का है। अभी आपकी कुंडली पढ़ाई, दोस्ती और परिवार के मामलों में सबसे अच्छा साथ देती है।',
  offTopic: 'मैं सिर्फ़ ज्योतिष और आपकी कुंडली से जुड़े सवालों में मदद कर सकती हूँ, जैसे शादी, प्रेम, करियर, धन, सेहत, पढ़ाई, शुभ समय या कुंडली मिलान। इनमें से कुछ भी पूछिए।',
  verdict: {
    strong: (t) => `${t}: कुंडली आपके पक्ष में है`,
    mixed: (t) => `${t}: मिले-जुले योग, मेहनत रंग लाएगी`,
    patience: (t) => `${t}: धैर्य रखें, कोशिश से बात बनेगी`,
  },
  verdictLine: {
    strong: 'इस विषय के मुख्य ग्रह अच्छी स्थिति में हैं। नीचे बताए शुभ समय का पूरा लाभ उठाएँ।',
    mixed: 'कुछ ग्रह साथ दे रहे हैं, कुछ अड़चन भी है। यहाँ आपके फ़ैसले और सही समय बड़ा फ़र्क डालेंगे।',
    patience: 'इस मामले में थोड़ी ज़्यादा मेहनत लगेगी। योग मना नहीं करते; धैर्य, तैयारी और सही समय से काम बनेगा।',
  },
  houseIn: (house, theme, sign, lord) => `आपका ${house} भाव (${theme}) ${sign} राशि में पड़ता है, जिसके स्वामी ${lord} हैं।`,
  lordIn: (lord, house, lordHouse, theme, dignity) => `${house} भाव के स्वामी ${lord} आपके ${lordHouse} भाव (${theme}) में बैठे हैं${dignity}।`,
  dignity: {
    exalted: ' और उच्च के हैं, जो बहुत बड़ी ताकत है', debilitated: ' और नीच के हैं, इसलिए थोड़ा ज़्यादा ध्यान रखना होगा',
    own: ' और अपनी ही राशि में होने से बलवान हैं', friend: ' और मित्र राशि में हैं', neutral: '', enemy: ' और शत्रु राशि में हैं',
  },
  combust: (p) => `${p} सूर्य के बहुत पास होने से अस्त हैं, इसलिए फल कुछ देर से मिल सकते हैं।`,
  occupants: (planets, house, qualities) => `${house} भाव में ${planets} बैठे हैं, जो इस क्षेत्र में ${qualities} लाते हैं।`,
  jupiterBlesses: (house) => `${house} भाव पर गुरु का शुभ प्रभाव है, जो रक्षा और सहारा देता है।`,
  saturnAsks: (house) => `${house} भाव पर शनि का प्रभाव है: फल देर से मिलते हैं, पर टिकते हैं।`,
  karaka: (planet, topic, dignity) => `${topic} के कारक ग्रह ${planet} ${karakaHi[dignity]} हैं।`,
  dashaActive: (maha, antar, until) => `अभी ${maha} की महादशा में ${antar} की अंतर्दशा (${until} तक) चल रही है, जो इस क्षेत्र को सीधे सक्रिय करती है।`,
  dashaIndirect: (maha, antar, until, theme) => `अभी ${maha} की महादशा में ${antar} की अंतर्दशा (${until} तक) चल रही है: ${theme}।`,
  windowsIntro: (topic) => `आने वाले सालों में ${topic} के लिए शुभ समय:`,
  noWindow: 'अगले कुछ सालों में कोई एक समय ख़ास तौर पर नहीं उभरता; यहाँ सही समय से ज़्यादा लगातार मेहनत काम आएगी।',
  nearIntro: (topic) => `${topic} के लिए आने वाले महीने:`,
  outlook: { good: 'अनुकूल समय', mixed: 'मिला-जुला समय', care: 'सावधानी का समय' },
  bestPhase: 'सबसे अच्छा समय',
  phasePlanet: (planet) => `${planet} की प्रत्यंतर दशा`,
  period: (maha, antar) => `${maha}–${antar} दशा`,
  reasonRules: (p, house) => `${p} ${house} भाव के स्वामी हैं`,
  reasonOccupies: (p, house) => `${p} आपके ${house} भाव में बैठे हैं`,
  reasonKaraka: (p, topic) => `${p} ${topic} के कारक हैं`,
  reasonJupiter: 'गुरु का गोचर साथ दे रहा है',
  advice: {
    marriage: ['रिश्ता देखने से पहले तय करें कि आपके लिए क्या सबसे ज़रूरी है।', 'घरवालों से समय और उम्मीदों पर खुलकर बात करें।', 'कुंडली मिलान को एक आधार मानें, इकलौता आधार नहीं।'],
    love: ['जो चाहते हैं, प्यार से पर साफ़-साफ़ कहें।', 'सिर्फ़ बातों पर नहीं, व्यवहार पर भी ध्यान दें।', '“ना” का सम्मान करें, अपनी भी और उनकी भी।'],
    career: ['अगले 90 दिनों में कोई एक हुनर निखारें।', 'अपनी उपलब्धियाँ लिखकर रखें; अप्रेज़ल और इंटरव्यू में काम आएँगी।', 'आवेदन शुभ समय में करें, पर तैयारी आज से शुरू करें।'],
    business: ['बड़ा दाँव लगाने से पहले छोटे बजट में आज़माएँ।', 'साझेदारी की हर शर्त लिखित में रखें।', 'कम से कम छह महीने का खर्च अलग बचाकर रखें।'],
    money: ['हर महीने थोड़ी बचत अपने-आप होने दें (ऑटो सेविंग)।', 'सबसे महँगा कर्ज़ सबसे पहले चुकाएँ।', 'पक्के मुनाफ़े के वादे पर कभी पैसा न लगाएँ।'],
    health: ['सोने और खाने का समय तय रखें।', 'तबीयत ठीक हो तब भी साल में एक बार जाँच कराएँ।', 'हफ़्ते के ज़्यादातर दिन कम से कम 30 मिनट टहलें या कसरत करें।'],
    education: ['थोड़े-थोड़े समय पूरा ध्यान लगाकर पढ़ें और दोहराते रहें।', 'घड़ी लगाकर पिछले सालों के पेपर हल करें।', 'परीक्षा से पहले पूरी नींद लें; याददाश्त के लिए ज़रूरी है।'],
    children: ['संतान की योजना हो तो समय रहते डॉक्टर से मिलें।', 'खुद को वक्त दें; तनाव से किसी का भला नहीं होता।', 'बच्चों को परफ़ेक्ट माता-पिता नहीं, आपका साथ चाहिए।'],
    family: ['जवाब देने से पहले पूरी बात सुनें।', 'हफ़्ते में एक बार पूरे परिवार के साथ समय बिताएँ।', 'मुश्किल बातें शांत माहौल में करें।'],
    travel: ['वीज़ा के नियम सरकारी वेबसाइट से पहले ही जाँच लें।', 'विदेश के पहले छह महीने के खर्च की बचत रखें।', 'पैसे देने से पहले हर एजेंट और ऑफ़र की पुष्टि करें।'],
    property: ['रजिस्ट्री से पहले वकील से कागज़ और मंज़ूरी जँचवाएँ।', 'EMI उतनी ही रखें जितनी आराम से भर सकें।', 'किसी तारीख के दबाव में सौदा पक्का न करें।'],
  },
  notes: {
    health: 'ज्योतिष डॉक्टरी सलाह की जगह नहीं ले सकता। सेहत की कोई परेशानी हो तो डॉक्टर से मिलें।',
    money: 'यह निवेश की सलाह नहीं है। पैसा लगाने से पहले रजिस्टर्ड वित्तीय सलाहकार से बात करें।',
    children: 'ज्योतिष से संतान होने की क्षमता नहीं जानी जा सकती; यह डॉक्टर ही बता सकते हैं।',
    unknownTime: 'जन्म समय पता नहीं है, इसलिए भाव चंद्र लग्न से गिने गए हैं।',
    approxTime: 'जन्म समय अंदाज़े से है, इसलिए लग्न से जुड़ी बातें थोड़ी बदल सकती हैं।',
    unknownDates: 'जन्म समय के बिना ये तारीखें सिर्फ़ अनुमान हैं और कुछ साल आगे-पीछे हो सकती हैं।',
    general: 'ज्योतिष राह दिखाता है, भविष्य तय नहीं करता। आपके कर्म और फ़ैसले सबसे बड़े हैं।',
  },
  dayTitle: (date, title) => `${date === 'today' ? 'आज' : 'कल'}: ${title}`,
  areas: (l, c, m, h) => `प्रेम ${l} · करियर ${c} · धन ${m} · सेहत ${h} (100 में से)`,
  lucky: (color, num) => `शुभ रंग: ${color}, शुभ अंक: ${num}।`,
  luckyTime: (from, to) => `शुभ समय: ${from} से ${to} तक।`,
  rahu: (from, to) => `राहुकाल (${from} – ${to}) में कोई नया काम शुरू न करें।`,
  dashaTitle: 'आपकी मौजूदा दशा',
  dashaNow: (level, planet, from, to) => `${level}: ${planet} (${from} से ${to} तक)`,
  levels: ['महादशा', 'अंतर्दशा', 'प्रत्यंतर दशा'],
  dashaNext: (antar, from) => `इसके बाद ${from} से ${antar} की अंतर्दशा शुरू होगी।`,
  saturnTitle: 'शनि और साढ़ेसाती',
  saturnPeriod: (from, to, active) => (active ? `यह साढ़ेसाती लगभग ${from} से ${to} तक रहेगी।` : `अगली साढ़ेसाती लगभग ${from} से ${to} तक रहेगी।`),
  manglikTitle: 'मांगलिक दोष जाँच',
  kaalSarpTitle: 'कालसर्प योग जाँच',
  luckyTitle: 'आज आपके लिए शुभ',
  remedyTitle: (p) => `${p} के आसान उपाय`,
  remedies: {
    sun: ['रोज़ सुबह उगते सूर्य को जल चढ़ाएँ।', 'सुबह जल्दी उठने की आदत डालें।', 'पिता और बड़ों का सम्मान करें।'],
    moon: ['कुछ देर पानी के पास या चाँदनी में शांति से बैठें।', 'भरपूर पानी पिएँ और समय पर सोएँ।', 'माँ या माँ समान महिलाओं की सेवा करें।'],
    mars: ['रोज़ कसरत करें, ताकि ऊर्जा सही जगह लगे।', 'गुस्सा आए तो जवाब देने से पहले थोड़ा रुकें।', 'डॉक्टर की सलाह से रक्तदान करें।'],
    mercury: ['रोज़ कुछ पढ़ें या लिखें।', 'सच बोलें और अपना वादा निभाएँ।', 'गाय को हरा चारा खिलाएँ या एक पौधा लगाएँ।'],
    jupiter: ['किसी गुरु या अनुभवी व्यक्ति से सीखें।', 'हो सके तो किसी की पढ़ाई में मदद करें।', 'हर सुबह ईश्वर का धन्यवाद करें।'],
    venus: ['घर और आसपास साफ़-सुथरा रखें।', 'जीवनसाथी और महिलाओं का सम्मान करें।', 'कला या संगीत के लिए समय निकालें।'],
    saturn: ['ऐसे व्यक्ति की सेवा करें जो बदले में कुछ न दे सके।', 'समय के पाबंद रहें और काम अधूरा न छोड़ें।', 'बुज़ुर्गों और मज़दूरों की मदद करें।'],
    rahu: ['मोबाइल कम चलाएँ और शॉर्टकट से बचें।', 'मन साफ़ रखने के लिए ध्यान (मेडिटेशन) करें।', 'ज़रूरतमंद और बेसहारा लोगों की मदद करें।'],
    ketu: ['रोज़ कुछ देर मौन रहें या ध्यान करें।', 'जिस चीज़ की ज़रूरत नहीं, उसे दान कर दें।', 'बेज़ुबान और आवारा जानवरों पर दया करें।'],
  },
  remedyNote: 'महँगे रत्न या खर्चीली पूजा की कोई ज़रूरत नहीं। सच्चे मन से किया गया सरल उपाय ही काफ़ी है।',
  selfTitle: (name) => `${name}, आपका स्वभाव ऐसा है`,
  whyMoon: (sign, nakshatra) => `आपकी चंद्र राशि ${sign} है और जन्म नक्षत्र ${nakshatra}।`,
  whySaturn: (sign) => `शनि इस समय ${sign} राशि में गोचर कर रहे हैं।`,
  whyMars: (house, reference) => `मंगल आपके ${reference === 'lagna' ? 'लग्न' : 'चंद्र'} से ${house} भाव में हैं।`,
  remedyWhy: (planet) => `आप पर अभी ${planet} की महादशा चल रही है, इसलिए ये उपाय चुने गए हैं।`,
  selfLagna: (sign, text) => `${sign} लग्न: ${text}`,
  selfMoon: (sign, text) => `चंद्र राशि (${sign}): ${text}`,
  selfNakshatra: (name, pada, trait) => `${name} नक्षत्र, चरण ${pada}: आप ${trait} हैं।`,
  generalTitle: 'आने वाला समय कैसा रहेगा',
  generalStrong: (topics) => `कुंडली इनमें ज़्यादा साथ दे रही है: ${topics}।`,
  generalCare: (topics) => `इन पर ख़ास ध्यान दें: ${topics}।`,
  suggestions: {
    start: ['आज का दिन कैसा रहेगा?', 'मेरी शादी कब होगी?', 'इस साल करियर कैसा रहेगा?', 'क्या साढ़ेसाती चल रही है?', 'मेरा स्वभाव कैसा है?'],
    marriage: ['मेरी शादी कब होगी?', 'क्या मैं मांगलिक हूँ?', 'मेरा प्रेम जीवन कैसा रहेगा?'],
    love: ['क्या हमारा रिश्ता शादी तक पहुँचेगा?', 'आज का दिन कैसा रहेगा?', 'मेरा शुभ रंग क्या है?'],
    career: ['प्रमोशन कब मिलेगा?', 'क्या मुझे व्यापार करना चाहिए?', 'क्या विदेश में नौकरी मिलेगी?'],
    business: ['धन की स्थिति कैसी रहेगी?', 'शुरू करने का अच्छा समय कब है?', 'करियर कैसा रहेगा?'],
    money: ['पैसों की तंगी कब दूर होगी?', 'क्या मुझे व्यापार करना चाहिए?', 'मेरे लिए कौन-से उपाय हैं?'],
    health: ['आज का दिन कैसा रहेगा?', 'मेरे लिए कौन-से उपाय हैं?', 'क्या साढ़ेसाती चल रही है?'],
    education: ['क्या विदेश में पढ़ाई हो पाएगी?', 'करियर कैसा रहेगा?', 'मेरा शुभ रंग क्या है?'],
    children: ['परिवार में सुख-शांति रहेगी?', 'मेरी सेहत कैसी रहेगी?', 'मेरे लिए कौन-से उपाय हैं?'],
    family: ['घर और संपत्ति का सुख कैसा रहेगा?', 'मेरी सेहत कैसी रहेगी?', 'आज का दिन कैसा रहेगा?'],
    travel: ['विदेश यात्रा कब होगी?', 'करियर कैसा रहेगा?', 'धन की स्थिति कैसी रहेगी?'],
    property: ['अपना घर कब बनेगा?', 'धन की स्थिति कैसी रहेगी?', 'अभी कौन-सी दशा चल रही है?'],
    day: ['कल का दिन कैसा रहेगा?', 'मेरा शुभ रंग क्या है?', 'इस साल करियर कैसा रहेगा?'],
    dasha: ['क्या साढ़ेसाती चल रही है?', 'मेरी शादी कब होगी?', 'इस साल करियर कैसा रहेगा?'],
    other: ['आज का दिन कैसा रहेगा?', 'इस साल करियर कैसा रहेगा?', 'अभी कौन-सी दशा चल रही है?'],
  },
};
