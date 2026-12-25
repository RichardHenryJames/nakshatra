/**
 * What the AI is told with each question: the birth details the person gave (not their name) and the
 * facts computed from them. The server accepts only these shapes (api/src/lib/prompt.mjs).
 */
import { houseFrom, type Kundli, type Place } from '../astro/chart';
import { PLANETS } from '../astro/constants';
import { YEAR_MS, currentDasha, vimshottari } from '../astro/dasha';
import { siderealLongitude, toAstroTime } from '../astro/ephemeris';
import { addDays, zonedDate } from '../astro/time';
import { signChanges, timeline } from '../astro/timeline';
import { forecast, saturnStatus } from '../astro/transits';
import { findYogas, hasKaalSarp, manglik } from '../astro/yogas';
import { TOPIC_CONFIG, timingWindows, topicStrength, verdictOf } from '../oracle/engine';
import type { LifeTopic, Topic } from '../oracle/intent';
import type { Profile } from '../state/model';

const month = (utc: number) => new Date(utc).toISOString().slice(0, 7);
const date = (utc: number) => new Date(utc).toISOString().slice(0, 10);
// Single days are read from the day's own numbers; months ahead would only confuse them.
const ONE_DAY: Topic[] = ['today', 'tomorrow', 'lucky'];

export function chartContext(profile: Profile, kundli: Kundli, place: Place, topic: Topic, now: number) {
  const today = zonedDate(now, place.tz);
  const moonSign = kundli.planets.moon.sign;
  const lagna = kundli.useMoonChart ? null : kundli.ascendant;
  const dashas = vimshottari(kundli.planets.moon.longitude, kundli.utc);
  const current = currentDasha(dashas, now);
  const antardashas = dashas.flatMap((maha) => maha.antardashas.map((antar) => ({ maha: maha.lord, antar: antar.lord, start: antar.start, end: antar.end })));
  const past = current && [...antardashas].reverse().find((a) => a.end <= current.antar.start + 1000);
  const saturn = saturnStatus(moonSign, now);
  const life = topic in TOPIC_CONFIG ? topic as LifeTopic : null;
  const ahead = !ONE_DAY.includes(topic);
  const day = topic === 'tomorrow' ? addDays(today, 1) : today;
  const forecastFor = ['today', 'tomorrow', 'general', 'lucky'].includes(topic) ? forecast(kundli, day, place) : null;

  return {
    today,
    birth: {
      date: profile.date,
      time: profile.timeAccuracy === 'unknown' || !profile.time ? null : profile.time,
      accuracy: profile.timeAccuracy,
      place: [profile.place.name, profile.place.region, profile.place.country].filter(Boolean).join(', ').slice(0, 120),
      age: Math.max(0, Math.floor((now - kundli.utc) / YEAR_MS)),
    },
    lagna: lagna && { sign: lagna.sign, degree: lagna.degree },
    planets: PLANETS.map((planet) => {
      const p = kundli.planets[planet];
      return {
        planet, sign: p.sign, house: p.house, degree: p.degree, nakshatra: p.nakshatra, pada: p.pada, dignity: p.dignity,
        retrograde: p.retrograde, combust: p.combust, navamsa: p.navamsaSign,
      };
    }),
    manglik: manglik(kundli).level,
    kaalSarp: hasKaalSarp(kundli),
    yogas: findYogas(kundli),
    dasha: current && {
      maha: { lord: current.maha.lord, until: date(current.maha.end) },
      antar: { lord: current.antar.lord, from: date(current.antar.start), until: date(current.antar.end) },
      pratyantar: { lord: current.pratyantar.lord, until: date(current.pratyantar.end) },
    },
    recent: past ? { maha: past.maha, antar: past.antar, from: date(past.start), to: date(past.end) } : null,
    upcoming: antardashas
      .filter((a) => current && a.start >= current.antar.end - 1000)
      .slice(0, 4)
      .map((a) => ({ maha: a.maha, antar: a.antar, from: date(a.start), to: date(a.end) })),
    saturn: {
      phase: saturn.phase,
      from: saturn.sadeSati ? month(saturn.sadeSati.start) : null,
      to: saturn.sadeSati ? month(saturn.sadeSati.end) : null,
    },
    transits: (['jupiter', 'saturn', 'rahu'] as const).map((planet) => {
      const sign = Math.floor(siderealLongitude(planet, toAstroTime(now)) / 30);
      return { planet, sign, moonHouse: houseFrom(sign, moonSign), lagnaHouse: lagna ? houseFrom(sign, lagna.sign) : null };
    }),
    ingress: ahead ? signChanges(now).map((c) => ({ planet: c.planet, date: date(c.at), sign: c.sign })) : null,
    timeline: ahead ? timeline(kundli, life ? TOPIC_CONFIG[life] : null, now).map((p) => ({
      from: date(p.start), to: date(p.end), maha: p.maha, antar: p.antar, pratyantar: p.pratyantar, outlook: p.outlook,
      best: !!p.best,
    })) : null,
    focus: {
      topic,
      verdict: life ? verdictOf(topicStrength(kundli, life)) : null,
      windows: life ? timingWindows(kundli, life, now).map((w) => ({ from: month(w.start), to: month(w.end), maha: w.maha, antar: w.antar })) : null,
    },
    day: forecastFor && { date: day, score: forecastFor.overall, ...forecastFor.areas },
  };
}

export type ChartContext = ReturnType<typeof chartContext>;
