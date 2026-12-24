export type LifeTopic =
  | 'marriage' | 'love' | 'career' | 'business' | 'money' | 'health' | 'education' | 'children' | 'family' | 'travel'
  | 'property';

export type Topic =
  | LifeTopic | 'today' | 'tomorrow' | 'dasha' | 'sadesati' | 'manglik' | 'kaalsarp' | 'lucky' | 'remedy' | 'self'
  | 'general' | 'greeting' | 'thanks' | 'about' | 'unclear';

export type Safety = 'crisis' | 'death' | null;

// Matched against normalised text (lower case, straight apostrophes, single spaces).
const CRISIS = [
  /suicid/,
  /\b(kill(ing)?|hang(ing)?|shoot(ing)?|drown(ing)?|poison(ing)?|cut(ting)?|hurt(ing)?) my ?self\b/,
  /\bself[\s-]?harm/,
  /\b(end|ending|finish|finishing) (my|this) (own )?life\b/,
  // "take my life in a new direction" is not a crisis.
  /\b(take|taking) my (own )?life\b(?! (in|into|to|forward|seriously|back)\b)/,
  /\bend(ing)? it all\b/,
  /\b(want|wish|wanna|ready) (to )?(die|be dead)\b/,
  /\bwish (that )?i (was|were) (dead|never born)\b/,
  /\bbetter off (dead|without me)\b/,
  /\boverdos(e|ing)\b/,
  /\b(no (reason|point|purpose) (to|in) liv|nothing (left )?to live for|not worth living)/,
  /\b(don'?t|do not) (want to|wanna) (live|be alive|exist)\b/,
  /\bcan'?t (go on|take (it|this) anymore|do this anymore)\b/,
  /\b(marna|mar ja+na) (chah\w*|hai)\b|\bmar ja+(u|un|oo?n)\b/,
  /\b(marne|mar ja+ne) (ka|ki) (man|mann|dil|ichh?a|khaya?l)\b/,
  /\bjaa?n (de ?(du|dun|doon|dunga|dungi)\b|dene (ka|ki) (man|mann|dil)\b|de(na|ne) chah)/,
  /\bkhud ?(ko)? (khatam|maa?r)\b/,
  /\b(jeena|jina) nahi+n? chah\w*/,
  /\b(jeene|jine) (ka|ki) (man|mann|dil|ichh?a) nahi/,
  /\b(khud ?k(h)?ushi|a+tmahatya)\b/,
  /\bzindagi (khatam|se (tang|thak|haar))/,
  /आत्महत्या|खुदकुशी|ख़ुदकुशी|मरना (चाहत|है)|मर जाना चाहत|मर जाऊ|मर जाऊँ|मर जाऊं|मरने का (मन|दिल)|जान (दे दू|दे दूँ|दे दूं|देना चाहत)|खुद को (खत्म|ख़त्म|मार)|जीना नहीं चाहत|जीने का (मन|दिल) नहीं|जीने की इच्छा नहीं|(ज़िंदगी|जिंदगी) (खत्म|ख़त्म|से तंग|से थक|से हार)/,
];

const DEATH = [
  // Idioms like "dying to know", "dead end" or "die-hard fan" are not about death.
  /\bdie\b(?![ -]?hard)|\bdies\b|\bdying\b(?! (to|for))|\bdeath\b|\bdead\b(?![ -]?(end|line|lock))/,
  /\bhow long (will|do) .{0,30}\blive\b(?! (in|at|with|there|here)\b)/,
  /\b(life ?span|longevity)\b/,
  /\b(maut|mrityu)\b|\bkab (maru+n?g[ai]|marenge)\b|\bkitne saal (jiyu|jeeu|jiu)\w*/,
  /मौत|मृत्यु|कब मरू|कब मरेंगे|मेरी (आयु|उम्र) कितनी (है|होगी)|कितने साल (जिय|जीऊ|जिऊ)/,
];

const normalise = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');

export function detectSafety(text: string): Safety {
  const value = normalise(text);
  if (CRISIS.some((r) => r.test(value))) return 'crisis';
  if (DEATH.some((r) => r.test(value))) return 'death';
  return null;
}

// Checked in order, so specific subjects win over broader ones.
const PATTERNS: [Topic, RegExp[]][] = [
  ['manglik', [/\bmanglik\b|\bmang(a)?l dosh|\bkuja dosh/i, /मांगलिक|मंगल दोष/]],
  ['kaalsarp', [/\bka+l ?sarp/i, /कालसर्प|काल सर्प/]],
  ['sadesati', [/\bsade ?sati\b|\bsadhesati\b|\bshani\b|\bsaturn\b|\bdhaiya\b/i, /साढ़े ?साती|साढे ?साती|शनि|ढैय्?या/]],
  ['lucky', [/\blucky\b|\bcolou?r\b|\blucky number\b/i, /रंग|लकी|शुभ अंक|भाग्यशाली/]],
  ['remedy', [/\bremed|\bupa+y\b|\bmantra\b|\bgemstone\b|\bratna\b|\bpuja\b|\btotka\b|\bpractices? (help|for)\b/i, /उपाय|मंत्र|रत्न|टोटका/]],
  ['marriage', [/\b(marriage|married|marry|wedding|shaadi|shadi|vivah|biyah|byah|spouse|husband|wife|rishta|rishte|patni|pati)\b/i, /शादी|विवाह|ब्याह|पति|पत्नी|जीवनसाथी|रिश्ता|रिश्ते/]],
  ['children', [/\b(child|children|kid|kids|baby|santaa?n|bachcha|bacha|bachhe|pregnan\w*|conceive)\b/i, /संतान|बच्चा|बच्चे|गर्भ/]],
  ['business', [/\b(business|startup|start-up|vyapaa?r|dhandha|shop|venture|entrepreneur\w*)\b/i, /व्यापार|बिज़नेस|बिजनेस|धंधा|दुकान/]],
  ['career', [/\b(career|job|jobs|work|office|promotion|boss|naukri|interview|appraisal|resign\w*|profession|govt|government|sarkari|employ\w*)\b/i, /नौकरी|करियर|कैरियर|काम|पदोन्नति|प्रमोशन|रोज़गार|रोजगार|इंटरव्यू/]],
  ['education', [/\b(study|studies|studying|exam|exams|education|college|school|university|padhai|result|results|admission|course|degree|upsc|neet|jee)\b/i, /पढ़ाई|पढाई|परीक्षा|शिक्षा|कॉलेज|रिज़ल्ट|रिजल्ट|दाखिला/]],
  ['health', [/\b(health|healthy|sick|illness|disease|sehat|tabiyat|tabiyet|bimari|recover\w*|surgery|operation|anxiety|depress\w*|stress|sleep)\b/i, /सेहत|स्वास्थ्य|बीमारी|तबीयत|तबियत|रोग|तनाव|नींद/]],
  ['property', [/\b(property|house|flat|land|plot|real estate|car|vehicle|bike|gaadi|gadi|makaan|makan|zameen|jameen)\b|\bghar (kab|kharid|banega|lena|loonga|lungi)/i, /मकान|घर (कब|खरीद|बन)|ज़मीन|जमीन|संपत्ति|गाड़ी|वाहन|फ्लैट/]],
  ['travel', [/\b(abroad|foreign|travel\w*|visa|videsh|overseas|immigrat\w*|settle|relocat\w*|canada|usa|america|australia|germany|dubai)\b/i, /विदेश|यात्रा|वीज़ा|वीजा/]],
  ['money', [/\b(money|financ\w*|wealth|rich|paisa|paise|dhan|loan|debt|karz|karza|invest\w*|salary|income|stocks?|crypto|savings?)\b/i, /पैसा|पैसे|पैसों|धन|कर्ज|कर्ज़|ऋण|निवेश|आमदनी|वेतन|तनख्वाह/]],
  ['love', [/\b(love|relationship|crush|partner|boyfriend|girlfriend|bf|gf|pyaa?r|prem|ex|breakup|break up|patch ?up|romance|dating)\b/i, /प्यार|प्रेम|रिलेशन|ब्रेकअप/]],
  ['family', [/\b(family|parents|mother|father|mom|dad|mummy|papa|sister|brother|in-?laws|saas|sasur|gharwale|parivaa?r)\b/i, /परिवार|माता|पिता|माँ|मां|पापा|मम्मी|भाई|बहन|सास|ससुर|घरवाले/]],
  ['dasha', [/\b(dasha|dasa|mahadasha|antardasha)\b/i, /दशा|महादशा|अंतर्दशा/]],
  ['tomorrow', [/\btomorrow\b|\bkal (ka|kaisa|kya)\b/i, /(^|\s)कल(\s|\?|।|,|$)/]],
  ['today', [/\btoday\b|\baaj\b|\bmy day\b/i, /आज/]],
  ['self', [/\b(myself|personality|my nature|swabhav|who am i|about me|my chart|kundli|kundali|strengths?|weakness\w*)\b/i, /स्वभाव|व्यक्तित्व|मेरे बारे|कुंडली|खूबी|कमज़ोरी|कमजोरी/]],
  ['general', [/\b(future|bhavishya|life|year|month|ahead|zindagi|upcoming)\b/i, /भविष्य|जीवन|साल|महीना|ज़िंदगी|जिंदगी|आगे/]],
  ['about', [/\bwho are you\b|\bare you (a )?(real|human|bot|ai|astrologer)\b|\byour name\b|\bwhat can you do\b/i, /आप कौन|तुम कौन|क्या आप असली|आप क्या कर/]],
  ['thanks', [/\b(thanks|thank you|thankyou|thx|dhanyavaa?d|shukriya)\b/i, /धन्यवाद|शुक्रिया/]],
  ['greeting', [/^\s*(hi+|hello|hey|namaste|namaskar|good (morning|evening|afternoon)|ram ram|jai \w+)\b/i, /^\s*(नमस्ते|नमस्कार|हेलो|हैलो|राम राम)/]],
];

export function detectTopic(text: string): Topic | null {
  // "Will it work out?" is not about work.
  const cleaned = text.replace(/\bwork(s|ed|ing)? out\b/gi, ' ');
  return PATTERNS.find(([, patterns]) => patterns.some((p) => p.test(cleaned)))?.[0] ?? null;
}

export function isTimingQuestion(text: string): boolean {
  return /\b(when|kab|which year|what time|how long|kis saal|kitne (time|din)|by when|timing)\b/i.test(text)
    || /कब|किस साल|कितने समय|किस समय/.test(text);
}

export const hasDevanagari = (text: string) => /[\u0900-\u097F]/.test(text);
