import { houseFrom, type Kundli, type Place } from '../astro/chart';
import { PLANETS, SIGN_LORDS, type Planet } from '../astro/constants';
import { YEAR_MS, currentDasha, vimshottari } from '../astro/dasha';
import { siderealLongitude, toAstroTime } from '../astro/ephemeris';
import { rahuKaal } from '../astro/panchang';
import { addDays, zonedDate } from '../astro/time';
import { forecast, saturnStatus } from '../astro/transits';
import { hasKaalSarp, manglik } from '../astro/yogas';
import { contentEn } from '../content/en';
import { contentHi } from '../content/hi';
import { namesEn, namesHi } from '../content/names';
import { formatDate, formatMonth, formatTime } from '../i18n/format';
import { describeFactor, moonReading, taraNote } from './factors';
import { detectSafety, detectTopic, hasDevanagari, isOffTopic, isTimingQuestion, type LifeTopic, type Topic } from './intent';
import { oracleEn, oracleHi, type OracleText } from './text';

export type Lang = 'en' | 'hi';

export interface OracleContext {
  kundli: Kundli;
  name: string;
  /** Where the user is now; used for daily timings. */
  place: Place;
  now: number;
  lang: Lang;
  previousTopic?: Topic;
  /** The previous reply was a crisis response, so stay gentle. */
  afterCrisis?: boolean;
}

export interface TimingWindow {
  range: string;
  label: string;
  reason: string;
}

export interface Answer {
  topic: Topic;
  lang: Lang;
  title: string;
  paragraphs: string[];
  windows?: TimingWindow[];
  advice?: string[];
  why?: string[];
  note?: string;
  suggestions: string[];
  crisis?: boolean;
  /** Safety, age-limit and off-topic replies: never replaced or shared with cloud AI. */
  guarded?: boolean;
}

export const TOPIC_CONFIG: Record<LifeTopic, { houses: number[]; karakas: Planet[] }> = {
  marriage: { houses: [7, 2], karakas: ['venus', 'jupiter'] },
  love: { houses: [5, 7], karakas: ['venus', 'moon'] },
  career: { houses: [10, 6], karakas: ['sun', 'saturn', 'mercury'] },
  business: { houses: [7, 10, 11], karakas: ['mercury', 'jupiter'] },
  money: { houses: [2, 11], karakas: ['jupiter', 'venus'] },
  health: { houses: [1, 6, 8], karakas: ['sun', 'moon'] },
  education: { houses: [4, 5], karakas: ['mercury', 'jupiter'] },
  children: { houses: [5, 9], karakas: ['jupiter'] },
  family: { houses: [4, 2], karakas: ['moon', 'sun'] },
  travel: { houses: [12, 9], karakas: ['rahu', 'jupiter'] },
  property: { houses: [4, 11], karakas: ['mars', 'venus'] },
};

const ADULT_TOPICS: Topic[] = ['marriage', 'love', 'children'];
const JUPITER_ASPECTS = [1, 5, 7, 9];
const SATURN_ASPECTS = [1, 3, 7, 10];

const isLifeTopic = (topic: Topic): topic is LifeTopic => topic in TOPIC_CONFIG;
const aspects = (fromSign: number, toSign: number, houses: number[]) => houses.includes(houseFrom(toSign, fromSign));
const signOfHouse = (kundli: Kundli, house: number) => (kundli.houseSign + house - 1) % 12;

export function topicStrength(kundli: Kundli, topic: LifeTopic): number {
  const { houses, karakas } = TOPIC_CONFIG[topic];
  const sign = signOfHouse(kundli, houses[0]);
  const lord = kundli.planets[SIGN_LORDS[sign]];
  let score = { exalted: 2, own: 2, friend: 1, neutral: 0, enemy: -1, debilitated: -2 }[lord.dignity];
  if ([1, 4, 5, 7, 9, 10].includes(lord.house)) score += 1;
  else if ([6, 8, 12].includes(lord.house)) score -= 1;
  if (lord.combust) score -= 1;
  for (const p of Object.values(kundli.planets)) {
    if (p.house === houses[0]) score += ['jupiter', 'venus', 'mercury', 'moon'].includes(p.planet) ? 1 : -0.5;
  }
  if (aspects(kundli.planets.jupiter.sign, sign, JUPITER_ASPECTS)) score += 1;
  const karaka = kundli.planets[karakas[0]].dignity;
  if (karaka === 'exalted' || karaka === 'own') score += 1;
  else if (karaka === 'debilitated') score -= 1;
  return score;
}

export const verdictOf = (score: number): 'strong' | 'mixed' | 'patience' =>
  score >= 2 ? 'strong' : score >= 0 ? 'mixed' : 'patience';

type Reason =
  | { kind: 'rules' | 'occupies'; planet: Planet; house: number }
  | { kind: 'karaka'; planet: Planet }
  | { kind: 'jupiter' };

export interface Window {
  start: number;
  end: number;
  maha: Planet;
  antar: Planet;
  score: number;
  reasons: Reason[];
}

/** Dasha periods (with Jupiter's transit) that favour a topic over the next eight years. */
export function timingWindows(kundli: Kundli, topic: LifeTopic, now: number): Window[] {
  const { houses, karakas } = TOPIC_CONFIG[topic];
  const primarySign = signOfHouse(kundli, houses[0]);
  const lords = houses.map((h) => SIGN_LORDS[signOfHouse(kundli, h)]);
  const occupants = PLANETS.filter((p) => kundli.planets[p].house === houses[0]);
  const earliest = ADULT_TOPICS.includes(topic) ? Math.max(now, kundli.utc + 18 * YEAR_MS) : now;
  const horizon = earliest + 8 * YEAR_MS;
  const candidates: Window[] = [];

  for (const maha of vimshottari(kundli.planets.moon.longitude, kundli.utc)) {
    for (const antar of maha.antardashas) {
      const start = Math.max(antar.start, earliest);
      if (antar.end - start < 60 * 86_400_000 || start >= horizon) continue;
      const lord = antar.lord;
      let score = 0;
      const reasons: Reason[] = [];
      const ruled = lords.indexOf(lord);
      if (ruled !== -1) {
        score += ruled === 0 ? 4 : 2;
        reasons.push({ kind: 'rules', planet: lord, house: houses[ruled] });
      }
      if (occupants.includes(lord)) {
        score += 3;
        reasons.push({ kind: 'occupies', planet: lord, house: houses[0] });
      }
      if (karakas.includes(lord)) {
        score += 2;
        reasons.push({ kind: 'karaka', planet: lord });
      }
      if (lords.includes(maha.lord) || karakas.includes(maha.lord) || occupants.includes(maha.lord)) score += 1;
      const jupiter = Math.floor(siderealLongitude('jupiter', toAstroTime((start + antar.end) / 2)) / 30);
      if (aspects(jupiter, primarySign, JUPITER_ASPECTS)) {
        score += 2;
        reasons.push({ kind: 'jupiter' });
      }
      // At least a clear significator link (e.g. karaka plus a supporting mahadasha).
      if (score >= 3) candidates.push({ start, end: antar.end, maha: maha.lord, antar: lord, score, reasons });
    }
  }
  return candidates
    .sort((a, b) => b.score - a.score || a.start - b.start)
    .slice(0, 3)
    .sort((a, b) => a.start - b.start);
}

interface Env {
  ctx: OracleContext;
  lang: Lang;
  t: OracleText;
  names: typeof namesEn;
  content: typeof contentEn;
}

function lifeAnswer(env: Env, topic: LifeTopic, timing: boolean): Answer {
  const { ctx, lang, t, names, content } = env;
  const { kundli, now, place } = ctx;
  if (ADULT_TOPICS.includes(topic) && now - kundli.utc < 18 * YEAR_MS) {
    return {
      topic, lang, title: t.topics[topic], paragraphs: [t.minor], note: t.notes.general,
      suggestions: t.suggestions.education, guarded: true,
    };
  }

  const { houses, karakas } = TOPIC_CONFIG[topic];
  const primary = houses[0];
  const ord = (h: number) => content.ordinals[h - 1];
  const planetName = (p: Planet) => names.planets[p];
  const sign = signOfHouse(kundli, primary);
  const lord = kundli.planets[SIGN_LORDS[sign]];
  const verdict = verdictOf(topicStrength(kundli, topic));

  const why = [
    t.houseIn(ord(primary), content.houses[primary - 1], names.signs[sign], planetName(lord.planet)),
    t.lordIn(planetName(lord.planet), ord(primary), ord(lord.house), content.houses[lord.house - 1], t.dignity[lord.dignity]),
  ];
  if (lord.combust) why.push(t.combust(planetName(lord.planet)));
  const occupants = PLANETS.filter((p) => kundli.planets[p].house === primary);
  if (occupants.length) {
    // Hindi reads "बुध और शुक्र", not a comma list; "तथा" keeps each planet's qualities apart.
    const planetList = lang === 'hi' ? new Intl.ListFormat('hi').format(occupants.map(planetName)) : occupants.map(planetName).join(', ');
    why.push(t.occupants(planetList, ord(primary), occupants.map((p) => content.qualities[p]).join(lang === 'hi' ? ' तथा ' : ', ')));
  }
  if (aspects(kundli.planets.jupiter.sign, sign, JUPITER_ASPECTS)) why.push(t.jupiterBlesses(ord(primary)));
  if (aspects(kundli.planets.saturn.sign, sign, SATURN_ASPECTS)) why.push(t.saturnAsks(ord(primary)));
  const karaka = kundli.planets[karakas[0]];
  why.push(t.karaka(planetName(karaka.planet), t.topics[topic], karaka.dignity));
  if (kundli.useMoonChart) why.push(t.notes.unknownTime);
  else if (kundli.timeAccuracy === 'approx') why.push(t.notes.approxTime);

  const paragraphs = [t.verdictLine[verdict]];
  const current = currentDasha(vimshottari(kundli.planets.moon.longitude, kundli.utc), now);
  if (current) {
    const significators = [...houses.map((h) => SIGN_LORDS[signOfHouse(kundli, h)]), ...karakas, ...occupants];
    const maha = planetName(current.maha.lord);
    const antar = planetName(current.antar.lord);
    const until = formatDate(current.antar.end, lang, place.tz);
    paragraphs.push(significators.includes(current.antar.lord)
      ? t.dashaActive(maha, antar, until)
      : t.dashaIndirect(maha, antar, until, content.dashaTheme[current.antar.lord]));
  }

  const found = timingWindows(kundli, topic, now);
  const windows = (timing ? found : found.slice(0, 1)).map((w): TimingWindow => ({
    range: `${formatMonth(w.start, lang, place.tz)} – ${formatMonth(w.end, lang, place.tz)}`,
    label: t.period(planetName(w.maha), planetName(w.antar)),
    reason: w.reasons.map((r) => {
      switch (r.kind) {
        case 'rules': return t.reasonRules(planetName(r.planet), ord(r.house));
        case 'occupies': return t.reasonOccupies(planetName(r.planet), ord(r.house));
        case 'karaka': return t.reasonKaraka(planetName(r.planet), t.topics[topic]);
        case 'jupiter': return t.reasonJupiter;
      }
    }).join(' · '),
  }));
  if (kundli.useMoonChart) paragraphs.push(t.notes.unknownDates);
  if (windows.length) paragraphs.push(t.windowsIntro(t.topics[topic]));
  else if (timing) paragraphs.push(t.noWindow);

  const note = topic === 'health' ? t.notes.health
    : topic === 'money' || topic === 'business' || topic === 'property' ? t.notes.money
      : topic === 'children' ? t.notes.children : t.notes.general;

  return {
    topic, lang, title: t.verdict[verdict](t.topics[topic]), paragraphs, windows: windows.length ? windows : undefined,
    advice: t.advice[topic], why, note, suggestions: t.suggestions[topic],
  };
}

function dayAnswer(env: Env, which: 'today' | 'tomorrow'): Answer {
  const { ctx, lang, t, names, content } = env;
  const today = zonedDate(ctx.now, ctx.place.tz);
  const date = which === 'today' ? today : addDays(today, 1);
  const f = forecast(ctx.kundli, date, ctx.place);
  const day = moonReading(content, f);
  const rahu = rahuKaal(date, ctx.place);
  const time = (utc: number) => formatTime(utc, lang, ctx.place.tz);
  const paragraphs = [
    day.text,
    taraNote(f, content),
    t.areas(f.areas.love, f.areas.career, f.areas.money, f.areas.health),
    t.lucky(content.colors[f.luckyColor], f.luckyNumber),
  ];
  if (f.luckyTime) paragraphs.push(t.luckyTime(time(f.luckyTime.start), time(f.luckyTime.end)));
  if (rahu) paragraphs.push(t.rahu(time(rahu.start), time(rahu.end)));
  const dayIndex = new Date(`${date}T12:00:00Z`).getUTCDay();
  return {
    topic: which, lang, title: t.dayTitle(which, day.title), paragraphs,
    why: f.factors.map((factor) => describeFactor(factor, names, content, lang, dayIndex)),
    note: t.notes.general, suggestions: t.suggestions.day,
  };
}

function dashaAnswer(env: Env): Answer {
  const { ctx, lang, t, names, content } = env;
  const { kundli, place, now } = ctx;
  const dashas = vimshottari(kundli.planets.moon.longitude, kundli.utc);
  const current = currentDasha(dashas, now);
  if (!current) return generalAnswer(env);
  const date = (utc: number) => formatDate(utc, lang, place.tz);
  const levels = [current.maha, current.antar, current.pratyantar].map((period, i) =>
    t.dashaNow(t.levels[i], names.planets[period.lord], date(period.start), date(period.end)));
  const paragraphs = [...levels, `${names.planets[current.antar.lord]}: ${content.dashaTheme[current.antar.lord]}${lang === 'hi' ? '।' : '.'}`];
  const next = dashas.flatMap((m) => m.antardashas).find((a) => a.start >= current.antar.end - 1000);
  if (next) paragraphs.push(t.dashaNext(names.planets[next.lord], date(next.start)));
  if (kundli.useMoonChart) paragraphs.push(t.notes.unknownDates);
  const why = [t.whyMoon(names.signs[kundli.planets.moon.sign], names.nakshatras[kundli.planets.moon.nakshatra])];
  if (kundli.timeAccuracy === 'approx') why.push(t.notes.approxTime);
  return {
    topic: 'dasha', lang, title: t.dashaTitle, paragraphs, why, note: t.notes.general, suggestions: t.suggestions.dasha,
  };
}

function saturnAnswer(env: Env): Answer {
  const { ctx, lang, t, names, content } = env;
  const { kundli, now, place } = ctx;
  const status = saturnStatus(kundli.planets.moon.sign, now);
  const paragraphs = [content.saturn[status.phase ?? 'none']];
  if (status.sadeSati) {
    paragraphs.push(t.saturnPeriod(formatMonth(status.sadeSati.start, lang, place.tz), formatMonth(status.sadeSati.end, lang, place.tz), status.active));
  }
  const saturnSign = Math.floor(siderealLongitude('saturn', toAstroTime(now)) / 30);
  return {
    topic: 'sadesati', lang, title: t.saturnTitle, paragraphs,
    advice: status.phase ? t.remedies.saturn : undefined,
    why: [
      t.whyMoon(names.signs[kundli.planets.moon.sign], names.nakshatras[kundli.planets.moon.nakshatra]),
      t.whySaturn(names.signs[saturnSign]),
    ],
    note: t.notes.general, suggestions: t.suggestions.dasha,
  };
}

function manglikAnswer(env: Env): Answer {
  const { ctx, lang, t, content } = env;
  const { kundli } = ctx;
  const m = manglik(kundli);
  const mars = kundli.planets.mars.sign;
  const why = [];
  if (!kundli.useMoonChart) why.push(t.whyMars(content.ordinals[houseFrom(mars, kundli.ascendant.sign) - 1], 'lagna'));
  why.push(t.whyMars(content.ordinals[houseFrom(mars, kundli.planets.moon.sign) - 1], 'moon'));
  if (kundli.useMoonChart) why.push(t.notes.unknownTime);
  else if (kundli.timeAccuracy === 'approx') why.push(t.notes.approxTime);
  return {
    topic: 'manglik', lang, title: t.manglikTitle,
    paragraphs: [content.manglik[m.level], ...m.cancellations.map((c) => content.manglik.cancellations[c])],
    why, note: t.notes.general, suggestions: t.suggestions.marriage,
  };
}

function remedyAnswer(env: Env): Answer {
  const { ctx, lang, t, names } = env;
  const current = currentDasha(vimshottari(ctx.kundli.planets.moon.longitude, ctx.kundli.utc), ctx.now);
  const planet = current?.maha.lord ?? SIGN_LORDS[ctx.kundli.planets.moon.sign];
  return {
    topic: 'remedy', lang, title: t.remedyTitle(names.planets[planet]), paragraphs: [t.remedyNote],
    advice: t.remedies[planet], why: current ? [t.remedyWhy(names.planets[planet])] : undefined,
    note: t.notes.general, suggestions: t.suggestions.other,
  };
}

function luckyAnswer(env: Env): Answer {
  const { ctx, lang, t, names, content } = env;
  const date = zonedDate(ctx.now, ctx.place.tz);
  const f = forecast(ctx.kundli, date, ctx.place);
  const time = (utc: number) => formatTime(utc, lang, ctx.place.tz);
  const paragraphs = [t.lucky(content.colors[f.luckyColor], f.luckyNumber)];
  if (f.luckyTime) paragraphs.push(t.luckyTime(time(f.luckyTime.start), time(f.luckyTime.end)));
  return {
    topic: 'lucky', lang, title: t.luckyTitle, paragraphs,
    why: [describeFactor({ kind: 'dayLord', planet: f.dayLord, impact: 0 }, names, content, lang, new Date(`${date}T12:00:00Z`).getUTCDay())],
    suggestions: t.suggestions.day,
  };
}

function selfAnswer(env: Env): Answer {
  const { ctx, lang, t, names, content } = env;
  const { kundli } = ctx;
  const moon = kundli.planets.moon;
  const paragraphs = [];
  if (!kundli.useMoonChart) paragraphs.push(t.selfLagna(names.signs[kundli.ascendant.sign], content.lagna[kundli.ascendant.sign]));
  paragraphs.push(
    t.selfMoon(names.signs[moon.sign], content.moonSign[moon.sign]),
    t.selfNakshatra(names.nakshatras[moon.nakshatra], moon.pada, content.nakshatra[moon.nakshatra]),
  );
  return {
    topic: 'self', lang, title: t.selfTitle(ctx.name), paragraphs,
    note: kundli.useMoonChart ? t.notes.unknownTime : t.notes.general, suggestions: t.suggestions.other,
  };
}

function generalAnswer(env: Env): Answer {
  const { ctx, lang, t, names, content } = env;
  const { kundli, now, place } = ctx;
  const paragraphs = [];
  const current = currentDasha(vimshottari(kundli.planets.moon.longitude, kundli.utc), now);
  if (current) {
    paragraphs.push(t.dashaIndirect(
      names.planets[current.maha.lord], names.planets[current.antar.lord],
      formatDate(current.antar.end, lang, place.tz), content.dashaTheme[current.antar.lord],
    ));
  }
  const adult = now - kundli.utc >= 18 * YEAR_MS;
  const topics: LifeTopic[] = adult ? ['career', 'money', 'marriage', 'health', 'education'] : ['education', 'health', 'family'];
  const scored = topics.map((topic) => ({ topic, score: topicStrength(kundli, topic) })).sort((a, b) => b.score - a.score);
  const strong = scored.filter((s) => s.score >= 1).slice(0, 2);
  const care = scored.filter((s) => s.score < 0).slice(-2);
  if (strong.length) paragraphs.push(t.generalStrong(strong.map((s) => t.topics[s.topic]).join(', ')));
  if (care.length) paragraphs.push(t.generalCare(care.map((s) => t.topics[s.topic]).join(', ')));
  const saturn = saturnStatus(kundli.planets.moon.sign, now);
  if (saturn.phase) paragraphs.push(content.saturn[saturn.phase]);
  return {
    topic: 'general', lang, title: t.generalTitle, paragraphs, note: t.notes.general, suggestions: t.suggestions.other,
  };
}

export function languageFor(question: string, fallback: Lang): Lang {
  return hasDevanagari(question) ? 'hi' : fallback;
}

/** Said to anything that is not astrology, like a request for code. */
export function offTopicAnswer(lang: Lang): Answer {
  const t = lang === 'hi' ? oracleHi : oracleEn;
  return { topic: 'unclear', lang, title: '', paragraphs: [t.offTopic], suggestions: t.suggestions.start, guarded: true };
}

export function answerQuestion(question: string, ctx: OracleContext): Answer {
  const lang = languageFor(question, ctx.lang);
  const t = lang === 'hi' ? oracleHi : oracleEn;
  const env: Env = {
    ctx, lang, t, names: lang === 'hi' ? namesHi : namesEn, content: lang === 'hi' ? contentHi : contentEn,
  };
  const crisis = (paragraphs: string[]): Answer => ({
    topic: 'unclear', lang, title: t.crisis.title, paragraphs, advice: t.crisis.helplines, suggestions: [],
    crisis: true, guarded: true,
  });
  const safety = detectSafety(question);
  if (safety === 'crisis') return crisis(t.crisis.paragraphs);
  if (safety === 'death') {
    return {
      topic: 'unclear', lang, title: t.death.title, paragraphs: t.death.paragraphs, suggestions: t.suggestions.health,
      guarded: true,
    };
  }
  if (isOffTopic(question)) return offTopicAnswer(lang);

  const timing = isTimingQuestion(question);
  let topic = detectTopic(question);
  if (!topic && timing) topic = ctx.previousTopic && isLifeTopic(ctx.previousTopic) ? ctx.previousTopic : 'general';
  if (!ctx.afterCrisis) return route(env, topic, timing);

  // Right after a crisis reply, vague messages get a gentle check-in rather than astrology.
  if (!topic || topic === 'general' || topic === 'thanks' || topic === 'greeting') return crisis([t.crisis.checkIn]);
  const answer = route(env, topic, timing);
  return { ...answer, paragraphs: [...answer.paragraphs, t.crisis.followUp], guarded: true };
}

function route(env: Env, topic: Topic | null, timing: boolean): Answer {
  const { ctx, lang, t } = env;
  if (topic && isLifeTopic(topic)) return lifeAnswer(env, topic, timing);
  switch (topic) {
    case 'today': return dayAnswer(env, 'today');
    case 'tomorrow': return dayAnswer(env, 'tomorrow');
    case 'dasha': return dashaAnswer(env);
    case 'sadesati': return saturnAnswer(env);
    case 'manglik': return manglikAnswer(env);
    case 'kaalsarp':
      return {
        topic, lang, title: t.kaalSarpTitle,
        paragraphs: [hasKaalSarp(ctx.kundli) ? env.content.kaalSarp.yes : env.content.kaalSarp.no],
        note: t.notes.general, suggestions: t.suggestions.dasha,
      };
    case 'remedy': return remedyAnswer(env);
    case 'lucky': return luckyAnswer(env);
    case 'self': return selfAnswer(env);
    case 'general': return generalAnswer(env);
    case 'greeting':
      return { topic, lang, title: '', paragraphs: t.greeting(ctx.name), suggestions: t.suggestions.start };
    case 'thanks': return { topic, lang, title: '', paragraphs: [t.thanks], suggestions: t.suggestions.other };
    case 'about': return { topic, lang, title: '', paragraphs: t.about, suggestions: t.suggestions.start };
    default: return { topic: 'unclear', lang, title: '', paragraphs: [t.unclear], suggestions: t.suggestions.start };
  }
}

export function answerToText(answer: Answer): string {
  return [
    answer.title,
    ...answer.paragraphs,
    ...(answer.windows?.map((w) => `• ${w.range}: ${w.label}`) ?? []),
    ...(answer.advice?.map((a) => `• ${a}`) ?? []),
  ].filter(Boolean).join('\n');
}
