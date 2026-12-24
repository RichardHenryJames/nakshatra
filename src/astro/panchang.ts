import { Body, Observer, SearchRiseSet } from 'astronomy-engine';
import { NAKSHATRA_SPAN } from './constants';
import { norm360, siderealLongitude, toAstroTime, tropicalLongitude } from './ephemeris';
import { addDays, weekday, zonedToUtc } from './time';
import type { Place } from './chart';

const HOUR = 3_600_000;

export interface Interval { start: number; end: number }
export interface Limb { index: number; endsAt: number | null }
export type ChoghadiyaName = 'udveg' | 'char' | 'labh' | 'amrit' | 'kaal' | 'shubh' | 'rog';
export const CHOGHADIYA_QUALITY: Record<ChoghadiyaName, 'good' | 'mid' | 'low'> = {
  amrit: 'good', shubh: 'good', labh: 'good', char: 'mid', udveg: 'low', kaal: 'low', rog: 'low',
};
export type KaranaName =
  | 'kimstughna' | 'bava' | 'balava' | 'kaulava' | 'taitila' | 'garaja' | 'vanija' | 'vishti' | 'shakuni'
  | 'chatushpada' | 'naga';

export interface SunTimes {
  sunrise: number;
  sunset: number;
  /** False in polar day or night, where 06:00 and 18:00 are used instead. */
  observed: boolean;
}

export interface Panchang extends SunTimes {
  date: string;
  weekday: number;
  tithi: Limb;
  nakshatra: Limb;
  yoga: Limb;
  karana: Limb & { name: KaranaName };
  moonSign: number;
  sunSign: number;
  rahuKaal: Interval;
  yamaganda: Interval;
  gulika: Interval;
  abhijit: Interval | null;
  choghadiya: (Interval & { name: ChoghadiyaName })[];
  nightChoghadiya: (Interval & { name: ChoghadiyaName })[];
}

const sunCache = new Map<string, SunTimes>();

export function sunTimes(date: string, place: Place): SunTimes {
  const key = `${date}|${place.lat}|${place.lon}|${place.tz}`;
  const cached = sunCache.get(key);
  if (cached) return cached;

  const observer = new Observer(place.lat, place.lon, 0);
  const dayStart = zonedToUtc(date, '00:00', place.tz);
  const rise = SearchRiseSet(Body.Sun, observer, +1, new Date(dayStart), 1);
  const set = rise ? SearchRiseSet(Body.Sun, observer, -1, rise.date, 1) : null;
  const result = rise && set
    ? { sunrise: rise.date.getTime(), sunset: set.date.getTime(), observed: true }
    : { sunrise: zonedToUtc(date, '06:00', place.tz), sunset: zonedToUtc(date, '18:00', place.tz), observed: false };
  sunCache.set(key, result);
  return result;
}

/** Degrees the Moon is ahead of the Sun; a tithi is every 12° of it. */
export const elongation = (utc: number) => {
  const time = toAstroTime(utc);
  return norm360(tropicalLongitude('moon', time) - tropicalLongitude('sun', time));
};
export const tithiAt = (utc: number) => Math.floor(elongation(utc) / 12);
export const nakshatraAt = (utc: number) =>
  Math.floor(siderealLongitude('moon', toAstroTime(utc)) / NAKSHATRA_SPAN);
export const yogaAt = (utc: number) => {
  const time = toAstroTime(utc);
  return Math.floor(norm360(siderealLongitude('sun', time) + siderealLongitude('moon', time)) / NAKSHATRA_SPAN);
};
export const karanaIndexAt = (utc: number) => Math.floor(elongation(utc) / 6);

const MOVABLE_KARANAS: KaranaName[] = ['bava', 'balava', 'kaulava', 'taitila', 'garaja', 'vanija', 'vishti'];

export function karanaName(index: number): KaranaName {
  if (index === 0) return 'kimstughna';
  if (index >= 57) return (['shakuni', 'chatushpada', 'naga'] as const)[index - 57];
  return MOVABLE_KARANAS[(index - 1) % 7];
}

/** Finds when a step function of time next changes value (to within 30 seconds). */
function nextChange(indexAt: (utc: number) => number, from: number): number | null {
  const current = indexAt(from);
  let low = from;
  for (let step = 1; step <= 40; step++) {
    let high = from + step * HOUR;
    if (indexAt(high) !== current) {
      while (high - low > 30_000) {
        const mid = (low + high) / 2;
        if (indexAt(mid) === current) low = mid;
        else high = mid;
      }
      return high;
    }
    low = high;
  }
  return null;
}

const RAHU_SEGMENT = [7, 1, 6, 4, 5, 3, 2];
const YAMA_SEGMENT = [4, 3, 2, 1, 0, 6, 5];
const GULIKA_SEGMENT = [6, 5, 4, 3, 2, 1, 0];
const CHOGHADIYA_CYCLE: ChoghadiyaName[] = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
const CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4];

export function choghadiya(day: number, sun: SunTimes): (Interval & { name: ChoghadiyaName })[] {
  const length = (sun.sunset - sun.sunrise) / 8;
  return Array.from({ length: 8 }, (_, i) => ({
    name: CHOGHADIYA_CYCLE[(CHOGHADIYA_START[day] + i) % 7],
    start: sun.sunrise + i * length,
    end: sun.sunrise + (i + 1) * length,
  }));
}

// The night sequence steps back two places each slot, starting from the fifth lord from the weekday's.
const NIGHT_START = [5, 1, 4, 0, 3, 6, 2];

export function nightChoghadiya(day: number, sunset: number, nextSunrise: number): (Interval & { name: ChoghadiyaName })[] {
  const length = (nextSunrise - sunset) / 8;
  return Array.from({ length: 8 }, (_, i) => ({
    name: CHOGHADIYA_CYCLE[(((NIGHT_START[day] - 2 * i) % 7) + 7) % 7],
    start: sunset + i * length,
    end: sunset + (i + 1) * length,
  }));
}

export function abhijitMuhurat(day: number, sun: SunTimes): Interval | null {
  // Traditionally not used on Wednesdays.
  if (day === 3) return null;
  const middle = (sun.sunrise + sun.sunset) / 2;
  const half = (sun.sunset - sun.sunrise) / 30;
  return { start: middle - half, end: middle + half };
}

/** Rahu Kaal and Yamaganda for a weekday, given that day's sun times. */
export function inauspiciousSlots(day: number, sun: SunTimes): { rahu: Interval; yama: Interval } {
  const length = (sun.sunset - sun.sunrise) / 8;
  const slot = (index: number) => ({ start: sun.sunrise + index * length, end: sun.sunrise + (index + 1) * length });
  return { rahu: slot(RAHU_SEGMENT[day]), yama: slot(YAMA_SEGMENT[day]) };
}

/** Rahu Kaal for a date, or null where the Sun does not rise and set that day. */
export function rahuKaal(date: string, place: Place): Interval | null {
  const sun = sunTimes(date, place);
  return sun.observed ? inauspiciousSlots(weekday(date), sun).rahu : null;
}

export function computePanchang(date: string, place: Place): Panchang {
  const sun = sunTimes(date, place);
  const day = weekday(date);
  const at = sun.sunrise;
  const time = toAstroTime(at);
  const segment = (index: number): Interval => {
    const length = (sun.sunset - sun.sunrise) / 8;
    return { start: sun.sunrise + index * length, end: sun.sunrise + (index + 1) * length };
  };
  const karana = karanaIndexAt(at);

  return {
    date,
    weekday: day,
    ...sun,
    tithi: { index: tithiAt(at), endsAt: nextChange(tithiAt, at) },
    nakshatra: { index: nakshatraAt(at), endsAt: nextChange(nakshatraAt, at) },
    yoga: { index: yogaAt(at), endsAt: nextChange(yogaAt, at) },
    karana: { index: karana, name: karanaName(karana), endsAt: nextChange(karanaIndexAt, at) },
    moonSign: Math.floor(siderealLongitude('moon', time) / 30),
    sunSign: Math.floor(siderealLongitude('sun', time) / 30),
    rahuKaal: segment(RAHU_SEGMENT[day]),
    yamaganda: segment(YAMA_SEGMENT[day]),
    gulika: segment(GULIKA_SEGMENT[day]),
    abhijit: abhijitMuhurat(day, sun),
    choghadiya: choghadiya(day, sun),
    nightChoghadiya: nightChoghadiya(day, sun.sunset, sunTimes(addDays(date, 1), place).sunrise),
  };
}
