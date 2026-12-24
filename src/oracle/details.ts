/**
 * Reads birth details typed into the chat, in English, Hindi or Hinglish: "Asha, 12 May 1996, 3:30 pm, Patna" or
 * "मेरा जन्म 12 मई 1996 को सुबह 5 बजे पटना में हुआ था".
 */

export type Half = 'am' | 'noon' | 'pm' | 'night';

export interface Details {
  date?: string;
  time?: string;
  /** The hour was given without saying morning or evening. */
  halfUnknown?: boolean;
  timeUnknown?: boolean;
  timeApprox?: boolean;
  name?: string;
  /** Text to look up in the place list. */
  place?: string;
}

/** What the chat has just asked for, so a bare "5" or "Patna" is understood. */
export type Asked = 'date' | 'time' | 'half' | 'place' | 'name';

const MONTHS = new Map(Object.entries({
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
  जनवरी: 1, फरवरी: 2, फ़रवरी: 2, मार्च: 3, अप्रैल: 4, अप्रेल: 4, मई: 5, जून: 6, जुलाई: 7, अगस्त: 8, सितंबर: 9, सितम्बर: 9,
  अक्टूबर: 10, अक्तूबर: 10, नवंबर: 11, नवम्बर: 11, दिसंबर: 12, दिसम्बर: 12,
}).map(([name, month]) => [name.normalize('NFC'), month]));

const DATES: [RegExp, (m: RegExpMatchArray) => [string, string | number, string] | null][] = [
  [/(?<!\d)((?:19|20)\d\d)[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/g, (m) => [m[1], m[2], m[3]]],
  [/(?<![\d:])(\d{1,2})([-/. ])(\d{1,2})\2((?:19|20)\d\d|\d\d)(?![\d:])/g, (m) => [m[4], m[3], m[1]]],
  [/(?<!\d)(\d{1,2})(?:st|nd|rd|th)?[\s,.-]*(?:of\s+)?([\p{L}\p{M}]+)[\s,.'-]*((?:19|20)\d\d|\d\d)(?![\d:])/gu,
    (m) => (MONTHS.has(m[2].toLowerCase()) ? [m[3], MONTHS.get(m[2].toLowerCase())!, m[1]] : null)],
  [/(?<![\p{L}])([\p{L}\p{M}]+)[\s.-]*(\d{1,2})(?:st|nd|rd|th)?[\s,.'-]+((?:19|20)\d\d|\d\d)(?![\d:])/gu,
    (m) => (MONTHS.has(m[1].toLowerCase()) ? [m[3], MONTHS.get(m[1].toLowerCase())!, m[2]] : null)],
];

const pad = (n: number) => String(n).padStart(2, '0');

function findDate(text: string, today: string): { date: string; matched: string; at: number } | null {
  const dates: { date: string; matched: string; at: number }[] = [];
  for (const [pattern, parts] of DATES) {
    for (const match of text.matchAll(pattern)) {
      const found = parts(match);
      if (!found) continue;
      let year = Number(found[0]);
      // Two-digit years are read as the last hundred years.
      if (found[0].length === 2) year += year <= Number(today.slice(2, 4)) ? 2000 : 1900;
      const month = Number(found[1]);
      const day = Number(found[2]);
      const date = `${year}-${pad(month)}-${pad(day)}`;
      const real = new Date(Date.UTC(year, month - 1, day));
      if (real.getUTCMonth() === month - 1 && real.getUTCDate() === day && year >= 1900 && date <= today) {
        dates.push({ date, matched: match[0], at: match.index });
      }
    }
  }
  // Any later date is an event, such as a wedding or a first job.
  return dates.sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
}

export function halfOf(text: string): Half | null {
  if (/आधी रात|midnight/i.test(text)) return 'night';
  if (/\d\s*a\.?m\b|^\s*a\.?m\.?\s*$|\b(morning|subah|subha|savere|sawere)\b|सुबह|सवेरे|प्रातः/i.test(text)) return 'am';
  if (/\b(noon|afternoon|dopahar|dophar)\b|दोपहर/i.test(text)) return 'noon';
  // Whole words only: शामली and रातू are towns.
  if (/\d\s*p\.?m\b|^\s*p\.?m\.?\s*$|\b(evening|shaam|sham)\b|शाम(?![\p{L}\p{M}])/iu.test(text)) return 'pm';
  if (/\b(night|raat)\b|रात(?![\p{L}\p{M}])|रात्रि/iu.test(text)) return 'night';
  return null;
}

/** A 12-hour clock hour on the 24-hour clock, given the part of the day. */
export function to24(hour: number, half: Half): number {
  if (half === 'am') return hour % 12;
  if (half === 'pm') return (hour % 12) + 12;
  if (half === 'noon') return hour === 12 ? 12 : hour <= 6 ? hour + 12 : hour;
  // "रात 9" is the evening, "रात 2" the small hours.
  return hour === 12 ? 0 : hour >= 6 && hour < 12 ? hour + 12 : hour;
}

const CLOCK = /(?<![\d/.]|\d-)(\d{1,2})\s*(?::|\.|बजकर|bajkar)\s*(\d{2})(?![\d/-])\s*(?:a\.?m\b\.?|p\.?m\b\.?|बजे|baje\b)?/i;
const HOUR = /(?<![\d/.]|\d-)(\d{1,2})\s*(?:a\.?m\b\.?|p\.?m\b\.?|बजे|baje\b|o'?clock)/i;
const BARE = /(?<![\d/.]|\d-)(\d{1,2})(?![\d/.-])/;

const APPROX_BEFORE = /approx|around|about|लगभग|करीब|आसपास|lagbhag|kareeb|karib|aas ?paas/i;
// Not "about", so that "5 pm tell me about…" stays exact.
const APPROX_AFTER = /approx|लगभग|करीब|आसपास|lagbhag|kareeb|karib|aas ?paas/i;

/** A few words either side of the time, from the same part of the sentence. */
function nearby(text: string, match: RegExpExecArray): [string, string] {
  const words = (part: string) => part.trim().split(/\s+/);
  return [
    words(text.slice(0, match.index).split(/[,;.?!।\n]/).at(-1)!).slice(-4).join(' '),
    words(text.slice(match.index + match[0].length).split(/[,;.?!।\n]/)[0]).slice(0, 3).join(' '),
  ];
}

function findTime(text: string, asked?: Asked): Pick<Details, 'time' | 'halfUnknown' | 'timeApprox'> & { matched?: string } {
  const match = CLOCK.exec(text) ?? HOUR.exec(text) ?? (asked === 'time' ? BARE.exec(text) : null);
  if (!match) return /आधी रात|midnight/i.test(text) ? { time: '00:00' } : {};
  const hour = Number(match[1]);
  const minute = match[2] && /^\d{2}$/.test(match[2]) ? Number(match[2]) : 0;
  if (hour > 23 || minute > 59) return {};
  const [before, after] = nearby(text, match);
  // Its own am or pm, else the words beside it ("सुबह 5 बजे"), never the rest of the message.
  const own = /([ap])\.?m/i.exec(match[0]);
  const half: Half | null = own ? (own[1].toLowerCase() === 'a' ? 'am' : 'pm') : halfOf(`${before} ${match[0]} ${after}`);
  const rest = { matched: match[0], ...((APPROX_BEFORE.test(before) || APPROX_AFTER.test(after)) && { timeApprox: true }) };
  // 15:30 is already on the 24-hour clock, and so is 05:30 when no part of the day is said.
  if (hour > 12 || hour === 0 || (!half && match[1].startsWith('0'))) return { time: `${pad(hour)}:${pad(minute)}`, ...rest };
  return half ? { time: `${pad(to24(hour, half))}:${pad(minute)}`, ...rest } : { time: `${pad(hour)}:${pad(minute)}`, halfUnknown: true, ...rest };
}

const UNKNOWN = String.raw`(?:don['’]?t|do not) (?:know|remember)|no idea|not sure|not known|unknown|पता नहीं|मालूम नहीं|याद नहीं|(?:pata|yaad) (?:nahi|nhi)|(?:nahi|nhi) (?:pata|yaad)`;
const TIME_WORD = String.raw`(?:time(?: of birth)?|tob|समय|टाइम|samay)`;
// "time pata nahi" or "I don't know my birth time", but not "पता नहीं मेरा अच्छा समय कब आएगा".
const TIME_UNKNOWN = new RegExp(String.raw`${TIME_WORD}(?:\s*[:-]|\s+(?:is|का|ka))?\s*(?:${UNKNOWN})(?!\s+(?:कब|क्या|कि|kab\b|kya\b|when\b|if\b))`
  + String.raw`|(?:${UNKNOWN})\s+(?:(?:about|of|my|the|exact|birth|अपना|अपने|जन्म|का|janm|janam|ka)\s+)*${TIME_WORD}(?!\s+(?:to\b|for\b|कब|kab\b))`, 'i');
const UNSURE = new RegExp(UNKNOWN, 'i');

const NOT_A_PLACE = /\?|\b(when|what|how|why|will|shall|should|is|are|am|my|me|i|born|kab|kya|kaise|meri|mera|shaadi|shadi|job|career|marriage|morning|evening|night|afternoon)\b|कब|क्या|कैसे|कैसा|मेरी|मेरा|शादी|नौकरी/i;
const LABELS = /(?:^|\s)(?:time|tob|pob|dob|[dpt]\.o\.b\.?|date|birth|place|samay|baje|समय|टाइम|जन्म|स्थान|तारीख|बजे)(?=[\s:=-]|$)/iu;
const placeLike = (text: string) => /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,39}$/u.test(text) && text.split(/\s+/).length <= 3
  && !NOT_A_PLACE.test(text) && !LABELS.test(text);

// Greetings and labels that can stand where a name would.
const NOT_A_NAME = /(?:^|\s)(?:hi+|hello|hey|namaste|namaskar|sir|madam|ji|guru ?ji|pandit ?ji|dear|astrologer|please|pls|plz|name|details?|kundli|dekhiye|batao|bataiye|janam|janm|tithi|tareekh|tarikh|नमस्ते|नमस्कार|प्रणाम|पंडित|गुरुजी|जी|नाम|जन्मतिथि|विवरण|कुंडली|देखिए|बताइए|बताओ)(?=\s|$)/iu;

/** A leading name is set off by a comma or a new line: "Asha, 12 May…", never "DOB 12/05…". */
const opensWith = (text: string, name: string) => text.trimStart().startsWith(name) && /^\s*[,;\n]/.test(text.trimStart().slice(name.length));

/** A reply to "where were you born?", without the words around the name. */
export function placeQuery(text: string): string {
  return text.trim()
    .replace(/[।.!?]+$/, '')
    .replace(/^(i (was |am )?born (in|at)|born (in|at)|in|at|from|(birth ?)?place( of birth)?( is)?:?|जन्म स्थान( है)?:?|जगह:?)\s+/iu, '')
    .replace(/\s+(में|mein|me|se|से)(\s+(हुआ|हुई|पैदा|hua|hui|paida).*)?$/iu, '')
    .trim();
}

function findName(text: string): string | undefined {
  const match = /(?:(?:my name is|i am called|mera naam|मेरा नाम)[ \t]+|(?:\bname|नाम)[ \t]*[:=-][ \t]*)([\p{L}\p{M}]+(?:[ \t]+[\p{L}\p{M}]+)?)/iu.exec(text);
  return match?.[1].replace(/\s+(है|hai|and|born|dob|date)$/iu, '').trim();
}

export function parseDetails(text: string, today: string, asked?: Asked): Details {
  const value = text.normalize('NFC').replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
  const details: Details = {};
  if (asked === 'half') {
    // A full time corrects the earlier one; otherwise just which half of the day.
    const { time, halfUnknown } = findTime(value);
    if (time && !halfUnknown) return { time };
    const half = halfOf(value);
    return half ? { time: half } : {};
  }
  const found = findDate(value, today);
  if (found) details.date = found.date;
  const rest = found ? value.slice(0, found.at) + ' , ' + value.slice(found.at + found.matched.length) : value;

  const { matched, ...time } = findTime(rest, asked);
  Object.assign(details, time);
  if (!details.time && (TIME_UNKNOWN.test(rest) || (asked === 'time' && UNSURE.test(rest)))) details.timeUnknown = true;

  const name = findName(value) ?? (asked === 'name' ? value.trim().slice(0, 40) : undefined);
  if (name) details.name = name;

  // "born in Gaya", "Place - Gaya", "POB: Gaya" or "पटना में हुआ".
  const explicit = /(?:born (?:in|at)(?=\s)|(?:(?:birth ?)?place(?: of birth)?(?: is)?|\bp\.?o\.?b\.?|जन्म स्थान)(?![\p{L}\p{M}]))[\s:=-]*(?!the\b|\d)([\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)?)/iu.exec(rest)
    ?? /([\p{L}\p{M}]+)\s+(?:में|mein|me)\s+(?:हुआ|हुई|पैदा|hua|hui|paida)/iu.exec(rest);
  if (asked === 'place') details.place = placeQuery(value);
  else {
    if (explicit && !NOT_A_PLACE.test(explicit[1])) details.place = explicit[1].replace(/\s+(?:on|at|in|and|time|tob|dob|date|को|में|से|mein|me|se)$/iu, '');
    if (found) {
      // "Asha, 12 May 1996, 3:30 pm, Patna, Bihar": the name comes before the date, the town and state after.
      let others = matched ? rest.replace(matched, ' , ') : rest;
      others = others.replace(/(^|\s)(a\.?m\.?|p\.?m\.?|सुबह|शाम|रात|दोपहर|को|subah|shaam|raat|morning|evening)(?=\s|,|$)/giu, '$1,');
      const [before, ...after] = others.split(/[,;.?!।\n]+|\s+(?:in|at|on|को)\s+/iu).map((s) => s.trim());
      const place = after.map((s) => placeQuery(s)).filter(placeLike).slice(0, 2).join(', ');
      if (!details.place && place) details.place = place;
      if (!details.name && details.place && placeLike(before) && !NOT_A_NAME.test(before) && opensWith(value, before)) details.name = before;
    }
  }
  return details;
}
