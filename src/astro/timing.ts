import type { Place } from './chart';
import type { Planet } from './constants';
import { choghadiya, nightChoghadiya, rahuKaal, sunTimes, type ChoghadiyaName, type Interval } from './panchang';
import { addDays, weekday, zonedDate } from './time';

// Planets in order of apparent slowness, which rules the planetary hours.
const CHALDEAN: Planet[] = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];
const DAY_LORD: Planet[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];

export interface Hora extends Interval { lord: Planet }

export function horas(day: number, sunrise: number, sunset: number, nextSunrise: number): Hora[] {
  const first = CHALDEAN.indexOf(DAY_LORD[day]);
  return Array.from({ length: 24 }, (_, i) => {
    const night = i >= 12;
    const base = night ? sunset : sunrise;
    const length = (night ? nextSunrise - sunset : sunset - sunrise) / 12;
    const slot = i % 12;
    return { lord: CHALDEAN[(first + i) % 7], start: base + slot * length, end: base + (slot + 1) * length };
  });
}

export interface Timings {
  choghadiya: Interval & { name: ChoghadiyaName };
  hora: Hora;
  /** Today's Rahu Kaal, or null where the Sun does not rise and set. */
  rahu: Interval | null;
  rahuActive: boolean;
  /** False in polar day or night, when the other timings assume 06:00 and 18:00. */
  observed: boolean;
}

/** What is running right now. The Vedic day starts at sunrise, so early mornings belong to the day before. */
export function timingsAt(now: number, place: Place): Timings {
  const calendar = zonedDate(now, place.tz);
  let date = calendar;
  let sun = sunTimes(date, place);
  if (now < sun.sunrise) {
    date = addDays(date, -1);
    sun = sunTimes(date, place);
  }
  const next = sunTimes(addDays(date, 1), place).sunrise;
  const day = weekday(date);
  const slots = [...choghadiya(day, sun), ...nightChoghadiya(day, sun.sunset, next)];
  const hours = horas(day, sun.sunrise, sun.sunset, next);
  // Before sunrise, the useful Rahu Kaal is the one still to come today.
  const rahu = rahuKaal(calendar, place);
  return {
    choghadiya: slots.find((s) => now < s.end) ?? slots[slots.length - 1],
    hora: hours.find((h) => now < h.end) ?? hours[hours.length - 1],
    rahu,
    rahuActive: !!rahu && now >= rahu.start && now < rahu.end,
    observed: sun.observed,
  };
}
