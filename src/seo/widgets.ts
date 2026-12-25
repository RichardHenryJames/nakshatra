/** Live tools on the public pages: today's panchang, Rahu Kaal, rashifal, name letter and Sade Sati. */
import { describePoint, type Place } from '../astro/chart';
import { siderealLongitude, toAstroTime } from '../astro/ephemeris';
import { NAME_SYLLABLES } from '../astro/naming';
import { CHOGHADIYA_QUALITY, computePanchang, inauspiciousSlots, sunTimes, type Interval } from '../astro/panchang';
import { addDays, deviceTimeZone, weekday, zonedDate, zonedToUtc } from '../astro/time';
import { forecastFor, saturnStatus } from '../astro/transits';
import { namesEn, namesHi } from '../content/names';
import { formatTime } from '../i18n/format';
import { moonReading } from '../oracle/factors';
import type { PageLang } from './links';

const lang: PageLang = document.documentElement.lang === 'hi' ? 'hi' : 'en';
const names = lang === 'hi' ? namesHi : namesEn;
const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
const content = () => (lang === 'hi' ? import('../content/hi').then((m) => m.contentHi) : import('../content/en').then((m) => m.contentEn));

const WORDS = {
  en: {
    city: 'City', tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', moonSign: 'Moon sign',
    sunrise: 'Sunrise', sunset: 'Sunset', abhijit: 'Abhijit muhurat', rahu: 'Rahu Kaal', yama: 'Yamaganda',
    gulika: 'Gulika', until: 'till', dayChoghadiya: 'Day choghadiya', nightChoghadiya: 'Night choghadiya',
    week: 'Rahu Kaal in the next 7 days', noAbhijit: 'Not used on Wednesdays', date: 'Date', lucky: 'Lucky',
    born: 'Date of birth', time: 'Time of birth', place: 'Birth city', find: 'Find the name letter',
    letter: 'Name letter', otherPadas: 'Letters of this nakshatra', rashi: 'Your rashi (Moon sign)', choose: 'Choose',
    notNow: 'No Sade Sati right now.', sadeSati: 'Sade Sati', next: 'Next Sade Sati', pada: 'pada',
  },
  hi: {
    city: 'शहर', tithi: 'तिथि', nakshatra: 'नक्षत्र', yoga: 'योग', karana: 'करण', moonSign: 'चंद्र राशि',
    sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', abhijit: 'अभिजीत मुहूर्त', rahu: 'राहुकाल', yama: 'यमगंड',
    gulika: 'गुलिक काल', until: 'तक', dayChoghadiya: 'दिन का चौघड़िया', nightChoghadiya: 'रात का चौघड़िया',
    week: 'अगले 7 दिन का राहुकाल', noAbhijit: 'बुधवार को नहीं होता', date: 'तारीख', lucky: 'शुभ रंग और अंक',
    born: 'जन्म तारीख', time: 'जन्म समय', place: 'जन्म का शहर', find: 'नाम का अक्षर जानें',
    letter: 'नामाक्षर', otherPadas: 'इस नक्षत्र के सभी अक्षर', rashi: 'अपनी चंद्र राशि चुनें', choose: 'चुनें',
    notNow: 'अभी साढ़ेसाती नहीं चल रही है।', sadeSati: 'साढ़ेसाती', next: 'अगली साढ़ेसाती', pada: 'चरण',
  },
}[lang];

const city = (en: string, hi: string, lat: number, lon: number, tz = 'Asia/Kolkata'): Place & { label: string } =>
  ({ name: en, region: '', country: '', lat, lon, tz, label: lang === 'hi' ? hi : en });

const CITIES = [
  city('New Delhi', 'नई दिल्ली', 28.61, 77.21), city('Mumbai', 'मुंबई', 19.08, 72.88), city('Kolkata', 'कोलकाता', 22.57, 88.36),
  city('Chennai', 'चेन्नई', 13.08, 80.27), city('Bengaluru', 'बेंगलुरु', 12.97, 77.59), city('Hyderabad', 'हैदराबाद', 17.39, 78.49),
  city('Ahmedabad', 'अहमदाबाद', 23.02, 72.57), city('Pune', 'पुणे', 18.52, 73.86), city('Jaipur', 'जयपुर', 26.91, 75.79),
  city('Lucknow', 'लखनऊ', 26.85, 80.95), city('Patna', 'पटना', 25.59, 85.14), city('Varanasi', 'वाराणसी', 25.32, 82.97),
  city('Indore', 'इंदौर', 22.72, 75.86), city('Bhopal', 'भोपाल', 23.26, 77.41), city('Nagpur', 'नागपुर', 21.15, 79.09),
  city('Chandigarh', 'चंडीगढ़', 30.73, 76.78), city('Kathmandu', 'काठमांडू', 27.72, 85.32, 'Asia/Kathmandu'),
  city('Dubai', 'दुबई', 25.2, 55.27, 'Asia/Dubai'), city('Singapore', 'सिंगापुर', 1.35, 103.82, 'Asia/Singapore'),
  city('London', 'लंदन', 51.51, -0.13, 'Europe/London'), city('New York', 'न्यूयॉर्क', 40.71, -74.01, 'America/New_York'),
  city('Toronto', 'टोरंटो', 43.65, -79.38, 'America/Toronto'), city('Sydney', 'सिडनी', -33.87, 151.21, 'Australia/Sydney'),
];

const CITY_KEY = 'nakshatra.city';
const remembered = () => {
  try {
    return localStorage.getItem(CITY_KEY);
  } catch {
    return null;
  }
};
// Someone abroad most likely wants their own city; everyone else starts with New Delhi.
const initialCity = () => CITIES.find((c) => c.name === remembered())
  ?? CITIES.find((c) => c.tz !== 'Asia/Kolkata' && c.tz === deviceTimeZone()) ?? CITIES[0];

type Child = Node | string;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...children: Child[]) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

const rows = (head: string[] | null, body: Child[][]) => h('table', {},
  ...(head ? [h('thead', {}, h('tr', {}, ...head.map((c) => h('th', {}, c))))] : []),
  h('tbody', {}, ...body.map((r) => h('tr', {}, ...r.map((c) => h('td', {}, c))))));

const options = (items: string[]) => items.map((label, i) => h('option', { value: String(i) }, label));

function citySelect(current: Place, onChange: (next: (typeof CITIES)[number]) => void) {
  const select = h('select', {}, ...options(CITIES.map((c) => c.label)));
  select.value = String(CITIES.indexOf(current as (typeof CITIES)[number]));
  select.addEventListener('change', () => {
    const next = CITIES[Number(select.value)];
    try {
      localStorage.setItem(CITY_KEY, next.name);
    } catch { /* private mode: just don't remember */ }
    onChange(next);
  });
  return h('label', {}, WORDS.city, select);
}

const timeIn = (tz: string) => {
  const format = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const dayMonth = new Intl.DateTimeFormat(locale, { timeZone: tz, day: 'numeric', month: lang === 'hi' ? 'long' : 'short' });
  const at = (utc: number) => (lang === 'hi' ? formatTime(utc, lang, tz) : format.format(utc));
  return { at, range: (i: Interval) => `${at(i.start)} – ${at(i.end)}`, date: (utc: number) => dayMonth.format(utc) };
};
const longDate = (tz: string, utc: number) =>
  new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(utc);

const choghadiyaRows = (slots: ReturnType<typeof computePanchang>['choghadiya'], tz: string) => {
  const time = timeIn(tz);
  return rows(null, slots.map((s) => [
    h('span', { class: CHOGHADIYA_QUALITY[s.name] }, names.choghadiya[s.name]), time.range(s),
  ]));
};

function panchang(root: HTMLElement, place: (typeof CITIES)[number]) {
  const today = zonedDate(Date.now(), place.tz);
  const p = computePanchang(today, place);
  const time = timeIn(place.tz);
  // Limbs that change after midnight show their date too.
  const until = (endsAt: number | null) => {
    if (!endsAt) return '';
    const sameDay = zonedDate(endsAt, place.tz) === today;
    return ` (${sameDay ? '' : `${time.date(endsAt)}, `}${time.at(endsAt)} ${WORDS.until})`;
  };
  const paksha = p.tithi.index < 15 ? names.paksha.shukla : names.paksha.krishna;
  root.replaceChildren(
    citySelect(place, (next) => panchang(root, next)),
    h('p', { class: 'big' }, longDate(place.tz, p.sunrise)),
    rows(null, [
      [WORDS.tithi, `${names.tithis[p.tithi.index]}, ${paksha}${until(p.tithi.endsAt)}`],
      [WORDS.nakshatra, `${names.nakshatras[p.nakshatra.index]}${until(p.nakshatra.endsAt)}`],
      [WORDS.yoga, `${names.yogaNames[p.yoga.index]}${until(p.yoga.endsAt)}`],
      [WORDS.karana, `${names.karanas[p.karana.name]}${until(p.karana.endsAt)}`],
      [WORDS.moonSign, names.rashis[p.moonSign]],
      [WORDS.sunrise, time.at(p.sunrise)],
      [WORDS.sunset, time.at(p.sunset)],
      [WORDS.abhijit, p.abhijit ? h('span', { class: 'good' }, time.range(p.abhijit)) : WORDS.noAbhijit],
      [WORDS.rahu, h('span', { class: 'low' }, time.range(p.rahuKaal))],
      [WORDS.yama, time.range(p.yamaganda)],
      [WORDS.gulika, time.range(p.gulika)],
    ]),
    h('h3', {}, WORDS.dayChoghadiya), choghadiyaRows(p.choghadiya, place.tz),
    h('h3', {}, WORDS.nightChoghadiya), choghadiyaRows(p.nightChoghadiya, place.tz),
  );
}

function rahu(root: HTMLElement, place: (typeof CITIES)[number]) {
  const today = zonedDate(Date.now(), place.tz);
  const p = computePanchang(today, place);
  const time = timeIn(place.tz);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i + 1);
    const sun = sunTimes(date, place);
    return [longDate(place.tz, sun.sunrise), sun.observed ? time.range(inauspiciousSlots(weekday(date), sun).rahu) : '—'];
  });
  root.replaceChildren(
    citySelect(place, (next) => rahu(root, next)),
    h('p', { class: 'muted' }, longDate(place.tz, p.sunrise)),
    h('p', { class: 'big low' }, `${WORDS.rahu}: ${time.range(p.rahuKaal)}`),
    rows(null, [[WORDS.yama, time.range(p.yamaganda)], [WORDS.gulika, time.range(p.gulika)],
      [WORDS.abhijit, p.abhijit ? time.range(p.abhijit) : WORDS.noAbhijit]]),
    h('h3', {}, WORDS.week), rows([WORDS.date, WORDS.rahu], week),
    h('h3', {}, WORDS.dayChoghadiya), choghadiyaRows(p.choghadiya, place.tz),
  );
}

async function rashifal(root: HTMLElement) {
  const text = await content();
  const tz = deviceTimeZone();
  const today = zonedDate(Date.now(), tz);
  const place = initialCity();
  const cards = Array.from({ length: 12 }, (_, sign) => {
    const day = forecastFor({ sign, nakshatra: null }, today, place);
    const moon = moonReading(text, day);
    const tone = day.overall >= 70 ? 'good' : day.overall >= 50 ? 'mid' : 'low';
    const title = lang === 'hi' ? names.rashis[sign] : `${names.rashis[sign]} · ${names.signs[sign]}`;
    return h('article', { class: 'card' },
      h('h3', {}, title),
      h('p', { class: tone }, `${day.overall}/100 · ${moon.title}`),
      h('p', {}, moon.text),
      h('p', { class: 'muted' }, `${WORDS.lucky}: ${text.colors[day.luckyColor]} · ${day.luckyNumber}`));
  });
  root.replaceChildren(h('p', { class: 'big' }, longDate(tz, zonedToUtc(today, '12:00', tz))), h('div', { class: 'cards' }, ...cards));
}

function nameLetter(root: HTMLElement) {
  let place = initialCity();
  const date = h('input', { type: 'date', required: '', min: '1900-01-01' });
  const time = h('input', { type: 'time', required: '' });
  const result = h('div');
  const form = h('form', {},
    h('label', {}, WORDS.born, date), h('label', {}, WORDS.time, time),
    citySelect(place, (next) => { place = next; }),
    h('p', {}, h('button', { type: 'submit' }, WORDS.find)));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const moon = describePoint(siderealLongitude('moon', toAstroTime(zonedToUtc(date.value, time.value, place.tz))));
    const letters = NAME_SYLLABLES[moon.nakshatra][lang];
    result.replaceChildren(
      h('p', { class: 'big' }, `${WORDS.letter}: ${letters[moon.pada - 1]}`),
      h('p', {}, `${names.nakshatras[moon.nakshatra]}, ${WORDS.pada} ${moon.pada} · ${names.rashis[moon.sign]}`),
      h('p', { class: 'muted' }, `${WORDS.otherPadas}: ${letters.join(', ')}`));
  });
  root.replaceChildren(form, result);
}

async function sadeSati(root: HTMLElement) {
  const text = await content();
  const select = h('select', {}, h('option', { value: '' }, WORDS.choose), ...options(names.rashis));
  const result = h('div');
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
  select.addEventListener('change', () => {
    if (!select.value) return result.replaceChildren();
    const { phase, sadeSati: period, active } = saturnStatus(Number(select.value), Date.now());
    const dates = period ? `${month.format(period.start)} – ${month.format(period.end)}` : '';
    result.replaceChildren(
      h('p', { class: `big ${active ? 'low' : 'good'}` }, active ? `${WORDS.sadeSati}: ${dates}` : WORDS.notNow),
      ...(phase ? [h('p', {}, text.saturn[phase])] : []),
      ...(!active && dates ? [h('p', { class: 'muted' }, `${WORDS.next}: ${dates}`)] : []));
  });
  root.replaceChildren(h('label', {}, WORDS.rashi, select), result);
}

const root = document.querySelector<HTMLElement>('[data-widget]');
if (root) {
  const widgets: Record<string, () => void | Promise<void>> = {
    panchang: () => panchang(root, initialCity()),
    rahu: () => rahu(root, initialCity()),
    rashifal: () => rashifal(root),
    names: () => nameLetter(root),
    sadesati: () => sadeSati(root),
  };
  void widgets[root.dataset.widget!]();
}
