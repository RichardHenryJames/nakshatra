// Catches the commonest model slip, naming the wrong planet as a house's lord, so another model can answer instead.
import { SIGN_LORDS } from './prompt.mjs';

const NAMES = {
  sun: 'Sun|Surya|सूर्य', moon: 'Moon|Chandra|चंद्रमा|चंद्र|चन्द्र', mars: 'Mars|Mangal|मंगल', mercury: 'Mercury|Budh|बुध',
  jupiter: 'Jupiter|Guru|गुरु|बृहस्पति', venus: 'Venus|Shukra|शुक्र', saturn: 'Saturn|Shani|शनि', rahu: 'Rahu|राहु', ketu: 'Ketu|केतु',
};
const HOUSE_WORDS = [
  'पहले|प्रथम', 'दूसरे|द्वितीय', 'तीसरे|तृतीय', 'चौथे|चतुर्थ', 'पाँचवें|पांचवें|पंचम', 'छठे|छठवें|षष्ठ',
  'सातवें|सप्तम', 'आठवें|अष्टम', 'नौवें|नवें|नवम', 'दसवें|दशम', 'ग्यारहवें|एकादश', 'बारहवें|द्वादश',
];

const P = `(${Object.values(NAMES).join('|')})`;
const N = '(\\d{1,2})(?:st|nd|rd|th)?';
const H = `(${HOUSE_WORDS.join('|')}|\\d{1,2}\\s*(?:वें|वां|वाँ)?)\\s*भाव(?:\\s*\\([^)]*\\))?\\s*(?:के|का|की)\\s*(?:स्वामी|मालिक|अधिपति)`;
const THE = '(?:(?:the|your)\\s+)?';
const ASIDE = '(?:\\s*\\([^)]*\\))?';

// Each pattern captures a planet and up to two house numbers it is said to rule (the first house if none).
const CLAIMS = [
  // "Venus, the lord of the 3rd and 10th houses", "Venus is your lord of house 10".
  [`\\b${P}\\s*[,(—–-]?\\s*(?:(?:which|who)\\s+)?(?:(?:is|as)\\s+)?(?:also\\s+)?${THE}(?:lord|ruler)\\s+of\\s+${THE}(?:houses?\\s+)?${N}(?:\\s*(?:and|&)\\s*${THE}${N})?`, 1, 2, 3],
  // "Venus, which rules your 10th".
  [`\\b${P}\\s*,?\\s*(?:(?:which|who)\\s+)?(?:rules|owns)\\s+${THE}(\\d{1,2})(?:st|nd|rd|th)(?:\\s*(?:and|&)\\s*${THE}(\\d{1,2})(?:st|nd|rd|th))?`, 1, 2, 3],
  // "your 10th lord Venus".
  [`\\b(\\d{1,2})(?:st|nd|rd|th)[\\s-]+(?:house\\s+)?lord\\s*,?\\s+(?:is\\s+)?${P}\\b`, 2, 1],
  // "the lord of your 10th house, Venus," or "… is Venus".
  [`\\blord\\s+of\\s+${THE}${N}(?:\\s+house)?${ASIDE}(?:\\s+is\\s+${P}\\b|\\s*,\\s*${P}(?=\\s*[,.)]))`, [2, 3], 1],
  // "The 2nd house of income is Virgo, ruled by Mercury" and "House 10 (career) is ruled by Venus".
  [`\\b(\\d{1,2})(?:st|nd|rd|th)\\s+house${ASIDE}(?:\\s+of\\s+[\\w\\s]{0,20}?)?(?:\\s+is\\s+\\w+)?\\s*,?\\s*(?:which\\s+is\\s+)?(?:is\\s+)?(?:ruled|owned)\\s+by\\s+${P}\\b`, 2, 1],
  [`\\bhouse\\s+(\\d{1,2})${ASIDE}\\s*,?\\s*(?:which\\s+)?is\\s+(?:ruled|owned)\\s+by\\s+${P}\\b`, 2, 1],
  // Hindi: "दसवें भाव के स्वामी शुक्र" and "शुक्र, जो आपके दसवें भाव के स्वामी हैं".
  [`${H}\\s*(?:ग्रह\\s+)?${P}`, 2, 1],
  [`${P}\\s*,?\\s*(?:जो\\s+)?(?:आपके\\s+)?${H}`, 1, 2],
  // Hinglish: "10th bhav ke swami Shukra" and "Shukra, jo aapke 10th house ke lord hain".
  [`\\b${N}\\s+(?:house|bhav)${ASIDE}\\s+(?:ke|ka)\\s+(?:swami|malik|lord)\\s+${P}\\b`, 2, 1],
  [`\\b${P}\\s*,?\\s*(?:jo\\s+)?(?:aapke\\s+)?${N}\\s+(?:house|bhav)${ASIDE}\\s+(?:ke|ka)\\s+(?:swami|malik|lord)`, 1, 2],
  // The chart or lagna lord rules the first house: "the chart lord Mercury", "लग्नेश सूर्य".
  [`\\b(?:chart|lagna|ascendant)\\s+(?:lord|ruler)(?:\\s+is\\s+${P}\\b|\\s*,\\s*${P}(?=\\s*[,.)])|\\s+${P}\\b)`, [1, 2, 3]],
  [`\\b${P}\\s*,\\s*(?:the|your)\\s+(?:chart|lagna|ascendant)\\s+(?:lord|ruler)`, 1],
  [`(?:लग्नेश|\\blagnesh)\\s+${P}`, 1],
  [`${P}\\s*,?\\s*(?:जो\\s+)?(?:आपके\\s+)?लग्नेश(?!\\s*(?:के|की|का|को|पर|से))`, 1],
].map(([source, planet, ...houses]) => ({ pattern: new RegExp(source, 'gi'), planet: [planet].flat(), houses }));

const planetOf = (name) => Object.keys(NAMES).find((planet) => NAMES[planet].split('|').some((n) => n.toLowerCase() === name.toLowerCase()));
const houseOf = (word) => Number.parseInt(word, 10) || HOUSE_WORDS.findIndex((words) => words.split('|').includes(word)) + 1;

/** True when the answer names a planet as lord of a house it does not rule in this chart. */
export function misnamesLord(text, context) {
  const first = context.lagna ? context.lagna.sign : context.planets.find((p) => p.planet === 'moon').sign;
  const lord = (house) => SIGN_LORDS[(first + house - 1) % 12];
  const words = text.replace(/\*+/g, '');
  return CLAIMS.some(({ pattern, planet, houses }) => [...words.matchAll(pattern)].some((match) => {
    const named = planetOf(planet.map((g) => match[g]).find(Boolean));
    return (houses.length ? houses.map((g) => match[g]).filter(Boolean).map(houseOf) : [1])
      .some((house) => house >= 1 && house <= 12 && lord(house) !== named);
  }));
}
