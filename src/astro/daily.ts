import type { Place } from './chart';
import type { CalendarEvent } from './festivals';
import { rahuKaal, sunTimes, tithiAt } from './panchang';
import { deviceTimeZone } from './time';
import type { DayForecast, Factor } from './transits';

export const isRashi = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < 12;

// Only the clock is used until a city is chosen; never show timings for these coordinates.
export const deviceReadingPlace = (tz = deviceTimeZone()): Place => ({ name: '', country: '', lat: 0, lon: 0, tz });

export const isVrat = ({ id }: CalendarEvent): boolean =>
  ['ekadashi', 'pradosh', 'sankashti', 'purnima', 'amavasya', 'karwaChauth'].includes(id);

export function dailyTimings(date: string, place: Place) {
  const { sunrise, observed } = sunTimes(date, place);
  return { tithi: observed ? tithiAt(sunrise) : null, rahu: rahuKaal(date, place) };
}

export function dailyChange(before: DayForecast, after: DayForecast):
  { moonFrom: number; moonTo: number } | { factor: Factor } | null {
  if (before.moonSign !== after.moonSign) return { moonFrom: before.moonSign, moonTo: after.moonSign };
  for (const factor of after.factors) {
    if (factor.kind === 'tara' && before.tara !== after.tara) return { factor };
    if (factor.kind === 'gochar' && before.factors.some((previous) =>
      previous.kind === 'gochar' && previous.planet === factor.planet && previous.house !== factor.house)) return { factor };
  }
  return null;
}
