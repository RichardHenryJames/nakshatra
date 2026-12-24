/** Tables computed from the engine while the site is built. */
import { siderealLongitude, toAstroTime } from '../astro/ephemeris';
import { hinduCalendar } from '../astro/festivals';
import { findMuhurats, type Activity } from '../astro/muhurat';
import { NAME_SYLLABLES } from '../astro/naming';
import { houseFrom } from '../astro/chart';
import { saturnStatus } from '../astro/transits';
import { contentEn } from '../content/en';
import { describeEvent, isFestival } from '../content/festivals';
import { contentHi } from '../content/hi';
import { namesEn, namesHi } from '../content/names';
import { formatTime } from '../i18n/format';
import { TRANSIT_TEXT, type Block } from './content';
import { escapeHtml, panel, table } from './html';
import type { PageLang } from './links';

const YEAR = 2027;
const DELHI = { name: 'New Delhi', region: 'Delhi', country: 'India', lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' };
const KOOTA_POINTS = { varna: 1, vashya: 2, tara: 3, yoni: 4, maitri: 5, gana: 6, bhakoot: 7, nadi: 8 } as const;

const locale = (lang: PageLang) => (lang === 'hi' ? 'hi-IN' : 'en-IN');
const namesFor = (lang: PageLang) => (lang === 'hi' ? namesHi : namesEn);
const day = (utc: number, lang: PageLang, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale(lang), { timeZone: DELHI.tz, ...options }).format(utc);
const clock = (utc: number, lang: PageLang) => (lang === 'hi'
  ? formatTime(utc, lang, DELHI.tz) : day(utc, lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
// Hindi short months carry a '॰', so Hindi tables spell them out.
const shortMonth = (lang: PageLang) => (lang === 'hi' ? 'long' : 'short');
const rashiTitle = (sign: number, lang: PageLang) =>
  lang === 'hi' ? `${namesHi.rashis[sign]} राशि` : `${namesEn.rashis[sign]} (${namesEn.signs[sign]})`;

function kootas(lang: PageLang): string {
  const content = lang === 'hi' ? contentHi : contentEn;
  const rows = (Object.keys(KOOTA_POINTS) as (keyof typeof KOOTA_POINTS)[])
    .map((k) => [content.kootas[k].name, content.kootas[k].meaning, String(KOOTA_POINTS[k])]);
  rows.push(lang === 'hi' ? ['कुल', '', '36'] : ['Total', '', '36']);
  return panel(lang === 'hi' ? 'अष्टकूट (36 गुण)' : 'The eight kootas (36 gunas)',
    table(lang === 'hi' ? ['कूट', 'किससे जुड़ा है', 'गुण'] : ['Koota', 'What it looks at', 'Points'], rows));
}

function syllables(lang: PageLang): string {
  const names = namesFor(lang);
  const pada = lang === 'hi' ? 'चरण' : 'Pada';
  return panel(lang === 'hi' ? 'सभी 27 नक्षत्रों के नामाक्षर' : 'Name letters for all 27 nakshatras',
    table([lang === 'hi' ? 'नक्षत्र' : 'Nakshatra', `${pada} 1`, `${pada} 2`, `${pada} 3`, `${pada} 4`],
      NAME_SYLLABLES.map((s, i) => [names.nakshatras[i], ...s[lang]])));
}

function sadesatiTable(lang: PageLang, now: number): string {
  const rows = Array.from({ length: 12 }, (_, sign) => {
    const { sadeSati, active } = saturnStatus(sign, now);
    const dates = sadeSati
      ? `${day(sadeSati.start, lang, { month: shortMonth(lang), year: 'numeric' })} – ${day(sadeSati.end, lang, { month: shortMonth(lang), year: 'numeric' })}`
      : '—';
    const state = active ? (lang === 'hi' ? 'अभी चल रही है' : 'Running now') : (lang === 'hi' ? 'अगली' : 'Next');
    return [rashiTitle(sign, lang), state, dates];
  });
  return panel(lang === 'hi' ? 'सभी राशियों की साढ़ेसाती की तारीखें' : 'Sade Sati dates for every rashi',
    table(lang === 'hi' ? ['राशि', 'स्थिति', 'अवधि'] : ['Rashi', 'Status', 'Period'], rows));
}

const ACTIVITIES: [Activity, string, string][] = [
  ['marriage', 'Vivah (marriage) muhurat 2027', 'विवाह मुहूर्त 2027'],
  ['vehicle', 'Vehicle purchase muhurat 2027', 'वाहन खरीद मुहूर्त 2027'],
  ['property', 'Property purchase muhurat 2027', 'प्रॉपर्टी खरीद मुहूर्त 2027'],
  ['business', 'New business muhurat 2027', 'व्यापार आरंभ मुहूर्त 2027'],
];

function muhurat(lang: PageLang): string {
  const names = namesFor(lang);
  return ACTIVITIES.map(([activity, en, hi]) => {
    const months = new Map<string, string[]>();
    for (const found of findMuhurats(activity, DELHI, `${YEAR}-01-01`, 365)) {
      const month = day(found.window.start, lang, { month: 'long' });
      const date = day(found.window.start, lang, { day: 'numeric', weekday: 'short' });
      // Weddings are booked around the exact window, so it is shown for them.
      const entry = activity === 'marriage'
        ? `${date} · ${clock(found.window.start, lang)}–${clock(found.window.end, lang)} · ${names.nakshatras[found.nakshatra]}`
        : day(found.window.start, lang, { day: 'numeric' });
      months.set(month, [...(months.get(month) ?? []), entry]);
    }
    const body = [...months].map(([month, entries]) => activity === 'marriage'
      ? `<h3>${escapeHtml(month)}</h3><ul>${entries.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`
      : `<p><strong>${escapeHtml(month)}:</strong> ${escapeHtml(entries.join(', '))}</p>`).join('');
    return panel(lang === 'hi' ? hi : en, body, activity);
  }).join('');
}

/** Stretches of one sign across the year, sampled daily at noon in India. */
function transitSegments(planet: 'saturn' | 'jupiter' | 'rahu') {
  const segments: { sign: number; from: number; to: number }[] = [];
  for (let utc = Date.UTC(YEAR, 0, 1, 6, 30); utc < Date.UTC(YEAR + 1, 0, 1); utc += 86_400_000) {
    const sign = Math.floor(siderealLongitude(planet, toAstroTime(utc)) / 30);
    const last = segments[segments.length - 1];
    if (last?.sign === sign) last.to = utc;
    else segments.push({ sign, from: utc, to: utc });
  }
  return segments;
}

function yearly(lang: PageLang): string {
  const names = namesFor(lang);
  const planets = (['saturn', 'jupiter', 'rahu'] as const).map((planet) => ({ planet, segments: transitSegments(planet) }));
  const short = (utc: number) => day(utc, lang, { day: 'numeric', month: shortMonth(lang) });
  const house = (n: number) => (lang === 'hi' ? `${contentHi.ordinals[n - 1]} भाव` : `house ${n}`);
  const index = Array.from({ length: 12 }, (_, sign) => `<a href="#rashi-${sign + 1}">${escapeHtml(names.rashis[sign])}</a>`).join(' · ');

  const rashis = Array.from({ length: 12 }, (_, sign) => {
    // Saturn moving between the 12th, 1st and 2nd keeps Sade Sati running, so those stretches are joined.
    const sadeSati: { from: number; to: number }[] = [];
    for (const s of planets[0].segments.filter((s) => [12, 1, 2].includes(houseFrom(s.sign, sign)))) {
      const last = sadeSati[sadeSati.length - 1];
      if (last && s.from - last.to <= 86_400_000) last.to = s.to;
      else sadeSati.push({ from: s.from, to: s.to });
    }
    const note = sadeSati.length
      ? `<p><strong>${lang === 'hi' ? 'साढ़ेसाती:' : 'Sade Sati:'}</strong> ${sadeSati.map((s) => `${short(s.from)} – ${short(s.to)}`).join(', ')}</p>`
      : '';
    const body = planets.map(({ planet, segments }) => `<h3>${escapeHtml(names.planets[planet])}</h3><ul>${segments.map((s) => {
      const n = houseFrom(s.sign, sign);
      return `<li><strong>${short(s.from)} – ${short(s.to)}</strong> (${house(n)}): ${escapeHtml(TRANSIT_TEXT[planet][lang][n - 1])}</li>`;
    }).join('')}</ul>`).join('');
    const title = lang === 'hi' ? `${rashiTitle(sign, lang)} – राशिफल ${YEAR}` : `${rashiTitle(sign, lang)} rashifal ${YEAR}`;
    return panel(title, note + body, `rashi-${sign + 1}`);
  }).join('');
  return `<p class="index">${index}</p>${rashis}`;
}

function festivalCalendar(lang: PageLang): string {
  const hi = lang === 'hi';
  const events = hinduCalendar(`${YEAR}-01-01`, `${YEAR}-12-31`, DELHI);
  const dated = (date: string) => new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' })
    .format(Date.parse(date));
  const name = (e: (typeof events)[number]) => describeEvent(e, lang).name;
  const of = (...ids: string[]) => events.filter((e) => ids.includes(e.id));
  const date = hi ? 'तारीख' : 'Date';

  const parts: [string, string, string][] = [
    ['festivals', hi ? `${YEAR} के बड़े त्योहार` : `Festivals in ${YEAR}`,
      table([date, hi ? 'त्योहार' : 'Festival'], events.filter(isFestival).map((e) => [dated(e.date), name(e)]))],
    ['ekadashi', hi ? `एकादशी ${YEAR}` : `Ekadashi dates ${YEAR}`,
      table([date, hi ? 'एकादशी' : 'Ekadashi'], of('ekadashi').map((e) => [dated(e.date), name(e)]))],
    ['purnima', hi ? `पूर्णिमा और अमावस्या ${YEAR}` : `Purnima and Amavasya ${YEAR}`,
      table([date, hi ? 'तिथि' : 'Day'], of('purnima', 'amavasya').map((e) => [dated(e.date), name(e)]))],
    ['sankashti', hi ? `संकष्टी चतुर्थी ${YEAR}` : `Sankashti Chaturthi ${YEAR}`,
      table([date, hi ? 'चंद्रोदय (दिल्ली)' : 'Moonrise (Delhi)'], of('sankashti').map((e) => [dated(e.date), e.moonrise ? clock(e.moonrise, lang) : '—']))],
    ['pradosh', hi ? `प्रदोष व्रत ${YEAR}` : `Pradosh vrat ${YEAR}`,
      table([date, hi ? 'व्रत' : 'Vrat'], of('pradosh').map((e) => [dated(e.date), name(e)]))],
  ];
  const index = parts.map(([id, title]) => `<a href="#${id}">${escapeHtml(title)}</a>`).join(' · ');
  return `<p class="index">${index}</p>${parts.map(([id, title, body]) => panel(title, body, id)).join('')}`;
}

export function renderBlock(block: Block, lang: PageLang, now: number): string {
  switch (block) {
    case 'calendar': return festivalCalendar(lang);
    case 'kootas': return kootas(lang);
    case 'syllables': return syllables(lang);
    case 'sadesatiTable': return sadesatiTable(lang, now);
    case 'muhurat': return muhurat(lang);
    case 'yearly': return yearly(lang);
  }
}
