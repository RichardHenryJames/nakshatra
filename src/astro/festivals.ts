/**
 * Hindu festivals and fasts for a place, by the common North Indian (smarta) rules and checked against
 * Drik Panchang for New Delhi. Dates follow the city's sunrise, sunset and moonrise, so they can differ
 * between cities.
 */
import { Body, Observer, SearchRiseSet } from 'astronomy-engine';
import type { Place } from './chart';
import { NAKSHATRA_SPAN } from './constants';
import { norm360, siderealLongitude, toAstroTime } from './ephemeris';
import { elongation, sunTimes, type Interval } from './panchang';
import { addDays, zonedDate, zonedToUtc } from './time';

export type VratId = 'ekadashi' | 'pradosh' | 'sankashti' | 'purnima' | 'amavasya';

/** [amanta month (0 = Chaitra), tithi (0–29), the part of the day that decides the date]. */
type Moment = 'sunrise' | 'forenoon' | 'midday' | 'afternoon' | 'sunset' | 'evening' | 'midnight' | 'moonrise';
const BY_TITHI = {
  vasantPanchami: [10, 4, 'forenoon'],
  shivaratri: [10, 28, 'midnight'],
  holika: [11, 14, 'evening'],
  navratri: [0, 0, 'sunrise'],
  ramNavami: [0, 8, 'midday'],
  hanumanJayanti: [0, 14, 'sunrise'],
  akshayaTritiya: [1, 2, 'forenoon'],
  vatSavitri: [1, 29, 'sunrise'],
  gangaDussehra: [2, 9, 'sunrise'],
  rathYatra: [3, 1, 'sunrise'],
  guruPurnima: [3, 14, 'sunrise'],
  hariyaliTeej: [4, 2, 'sunrise'],
  nagPanchami: [4, 4, 'sunrise'],
  hartalikaTeej: [5, 2, 'sunrise'],
  ganeshChaturthi: [5, 3, 'midday'],
  anantChaturdashi: [5, 13, 'sunrise'],
  sharadNavratri: [6, 0, 'sunrise'],
  durgaAshtami: [6, 7, 'sunrise'],
  mahaNavami: [6, 8, 'afternoon'],
  dussehra: [6, 9, 'afternoon'],
  sharadPurnima: [6, 14, 'midnight'],
  karwaChauth: [6, 18, 'moonrise'],
  dhanteras: [6, 27, 'evening'],
  diwali: [6, 29, 'evening'],
  govardhanPuja: [7, 0, 'sunrise'],
  bhaiDooj: [7, 1, 'afternoon'],
  chhathPuja: [7, 5, 'sunset'],
  gurunanakJayanti: [7, 14, 'sunrise'],
} satisfies Record<string, [number, number, Moment]>;

export type FestivalId =
  | keyof typeof BY_TITHI | 'lohri' | 'sankranti' | 'baisakhi' | 'holi' | 'buddhaPurnima' | 'rakshaBandhan' | 'janmashtami';

export interface CalendarEvent {
  date: string;
  id: VratId | FestivalId;
  /** Purnimanta month (0 = Chaitra) and fortnight that name a fast. */
  month: number;
  shukla: boolean;
  /** Inside a leap (adhik) month. */
  adhik: boolean;
  /** When a fast broken on seeing the Moon ends. */
  moonrise?: number;
  /** The evening puja window. */
  window?: Interval;
}

const DAY = 86_400_000;
const MOTION = 12.1908; // mean growth of the elongation, degrees a day
const SUN_MOTION = 0.9856;

/** Newton iteration towards the moment an angle reaches its target. */
function reach(angle: (utc: number) => number, target: number, rate: number, near: number): number {
  let utc = near;
  for (let i = 0; i < 12; i++) {
    const diff = norm360(target - angle(utc) + 180) - 180;
    utc += (diff / rate) * DAY;
    if (Math.abs(diff) < 1e-4) break;
  }
  return utc;
}

/** When the elongation reaches `units` tithis (fractions give karana boundaries). */
const tithiStart = (units: number, near: number) => reach(elongation, (units * 12) % 360, MOTION, near);
const sunSidereal = (utc: number) => siderealLongitude('sun', toAstroTime(utc));
const sunSign = (utc: number) => Math.floor(sunSidereal(utc) / 30);
const nakshatra = (utc: number) => Math.floor(siderealLongitude('moon', toAstroTime(utc)) / NAKSHATRA_SPAN);

interface LunarMonth { start: number; end: number; index: number; adhik: boolean; afterAdhik: boolean }

/** Amanta months (new moon to new moon), named from the Sun's sign when they begin. */
function lunarMonths(from: number, to: number): LunarMonth[] {
  const months: LunarMonth[] = [];
  // Two months of lead-in, so a leap month just before the range is known.
  let start = tithiStart(0, from - 70 * DAY);
  while (start < to) {
    const end = tithiStart(0, start + 29.53 * DAY);
    const sign = sunSign(start);
    const index = (sign + 1) % 12;
    const previous = months.at(-1);
    months.push({ start, end, index, adhik: sunSign(end) === sign, afterAdhik: !!previous?.adhik && previous.index === index });
    start = end;
  }
  return months;
}

export function hinduCalendar(from: string, to: string, place: Place): CalendarEvent[] {
  const observer = new Observer(place.lat, place.lon, 0);
  const dayOf = (utc: number) => zonedDate(utc, place.tz);
  const sun = (date: string) => sunTimes(date, place);
  const moonrise = (date: string) => SearchRiseSet(Body.Moon, observer, +1, new Date(sun(date).sunrise), 1)?.date.getTime() ?? null;

  /** The part of a date that a rule looks at; points have no length. */
  function part(date: string, moment: Moment): Interval | null {
    const { sunrise, sunset } = sun(date);
    const length = sunset - sunrise;
    const night = () => sun(addDays(date, 1)).sunrise - sunset;
    const point = (at: number) => ({ start: at, end: at });
    switch (moment) {
      case 'sunrise': return point(sunrise);
      case 'sunset': return point(sunset);
      case 'moonrise': {
        const rise = moonrise(date);
        return rise === null ? null : point(rise);
      }
      case 'forenoon': return { start: sunrise, end: sunrise + length / 2 };
      case 'midday': return { start: sunrise + (2 * length) / 5, end: sunrise + (3 * length) / 5 };
      case 'afternoon': return { start: sunrise + (3 * length) / 5, end: sunrise + (4 * length) / 5 };
      case 'evening': return { start: sunset, end: sunset + night() / 5 };
      case 'midnight': return { start: sunset + (7 * night()) / 15, end: sunset + (8 * night()) / 15 };
    }
  }

  /** The dates from the day before a tithi begins to the day it ends. */
  function datesAround(start: number, end: number) {
    const dates = [addDays(dayOf(start), -1)];
    while (dates.at(-1)! <= dayOf(end)) dates.push(addDays(dates.at(-1)!, 1));
    return dates;
  }

  const overlap = (window: Interval, start: number, end: number) => Math.max(0, Math.min(end, window.end) - Math.max(start, window.start));
  const holds = (start: number, end: number, at: number) => at >= start && at < end;

  /** The date on which a tithi counts, judged by the part of the day the rule names. */
  function choose(start: number, end: number, moment: Moment): string {
    const dates = datesAround(start, end);
    if (moment === 'sunrise' || moment === 'sunset' || moment === 'moonrise') {
      const hit = dates.find((date) => {
        const at = part(date, moment);
        return at !== null && holds(start, end, at.start);
      });
      if (hit) return hit;
      // The tithi slips between two of them: fasts broken at moonrise take the night it ends.
      if (moment === 'moonrise') return dates.find((date) => (moonrise(date) ?? 0) >= end) ?? dates.at(-1)!;
      return dates.filter((date) => part(date, moment)!.start < start).at(-1) ?? dates[0];
    }
    let best = '';
    let most = 0;
    for (const date of dates) {
      const length = overlap(part(date, moment)!, start, end);
      if (length > most) [best, most] = [date, length];
    }
    return best || choose(start, end, 'sunrise');
  }

  /** Smarta Ekadashi: the sunrise that has it (the second, if two do), or the day before when Dwadashi is skipped. */
  function ekadashi(start: number, end: number, index: number): string {
    const dates = datesAround(start, end).filter((date) => holds(start, end, sun(date).sunrise));
    if (dates.length === 0) return choose(start, end, 'sunrise');
    if (dates.length > 1) return dates[1];
    const next = Math.floor(elongation(sun(addDays(dates[0], 1)).sunrise) / 12);
    return next === (index + 1) % 30 ? dates[0] : addDays(dates[0], -1);
  }

  /** The full-moon fast moves a day later only when Purnima begins after midday. */
  function purnimaFast(start: number): string {
    let date = dayOf(start);
    if (start < sun(date).sunrise) date = addDays(date, -1);
    return start < part(date, 'midday')!.end ? date : addDays(date, 1);
  }

  /** Ashtami with Rohini at midnight when one of its two nights has both, else Ashtami at midnight. */
  function janmashtami(start: number, end: number): string {
    const rohini = datesAround(start, end).find((date) => {
      const midnight = part(date, 'midnight')!;
      const middle = (midnight.start + midnight.end) / 2;
      return nakshatra(middle) === 3 && (overlap(midnight, start, end) > 0 || holds(start, end, sun(date).sunrise));
    });
    return rohini ?? choose(start, end, 'midnight');
  }

  /** The first daytime stretch of Purnima after Bhadra, its first half, has ended. */
  function rakshaBandhan(start: number, end: number, bhadraEnd: number): string {
    return datesAround(start, end).find((date) => {
      const { sunrise, sunset } = sun(date);
      return Math.min(sunset, end) - Math.max(sunrise, bhadraEnd) > 24 * 60_000;
    }) ?? choose(start, end, 'sunrise');
  }

  /** The Purnima evening, or the next when Bhadra spoils it and Purnima still lasts most of that day. */
  function holika(start: number, end: number, bhadraEnd: number): string {
    const first = choose(start, end, 'evening');
    const next = addDays(first, 1);
    const { sunrise, sunset } = sun(next);
    return bhadraEnd >= part(first, 'evening')!.end && end > sunrise + (7 / 8) * (sunset - sunrise) ? next : first;
  }

  /** The forenoon with Tritiya; of two, the second only if Tritiya lasts a fifth of that day. */
  function akshayaTritiya(start: number, end: number): string {
    const [first, second] = datesAround(start, end).filter((date) => overlap(part(date, 'forenoon')!, start, end) > 0);
    if (!second) return first ?? choose(start, end, 'sunrise');
    const { sunrise, sunset } = sun(second);
    return end - sunrise > (sunset - sunrise) / 5 ? second : first;
  }

  const events: CalendarEvent[] = [];
  const rangeStart = zonedToUtc(from, '00:00', place.tz);
  const rangeEnd = zonedToUtc(addDays(to, 1), '00:00', place.tz);

  for (const month of lunarMonths(rangeStart, rangeEnd + DAY)) {
    if (month.end < rangeStart - 2 * DAY || month.start > rangeEnd) continue;
    const span = (index: number) => {
      const start = tithiStart(index, month.start + index * 0.9843 * DAY);
      return { start, end: tithiStart(index + 1, start + DAY) };
    };
    const add = (date: string, id: CalendarEvent['id'], index: number, extra: Partial<CalendarEvent> = {}) => {
      const shukla = index < 15;
      // Fasts are named by the purnimanta month, which a dark fortnight enters a month early; leap months keep their own.
      const named = (month.index + (shukla || month.adhik ? 0 : 1)) % 12;
      events.push({ date, id, month: named, shukla, adhik: month.adhik, ...extra });
    };

    for (const fortnight of [0, 15]) {
      const eleventh = span(10 + fortnight);
      add(ekadashi(eleventh.start, eleventh.end, 10 + fortnight), 'ekadashi', 10 + fortnight);
      const thirteenth = span(12 + fortnight);
      const pradosh = choose(thirteenth.start, thirteenth.end, 'evening');
      const evening = part(pradosh, 'evening')!;
      add(pradosh, 'pradosh', 12 + fortnight, {
        window: { start: Math.max(evening.start, thirteenth.start), end: Math.min(evening.end, thirteenth.end) },
      });
    }
    const chaturthi = span(18);
    const sankashti = choose(chaturthi.start, chaturthi.end, 'moonrise');
    add(sankashti, 'sankashti', 18, { moonrise: moonrise(sankashti) ?? undefined });
    const full = span(14);
    add(purnimaFast(full.start), 'purnima', 14);
    const dark = span(29);
    add(choose(dark.start, dark.end, 'sunrise'), 'amavasya', 29);

    // Festivals skip leap months, except Ganga Dussehra, which is kept in a leap Jyeshtha.
    const bhadraEnd = () => tithiStart(14.5, full.start + DAY / 2);
    for (const [id, [index, tithi, moment]] of Object.entries(BY_TITHI)) {
      if (index !== month.index || (id === 'gangaDussehra' ? month.afterAdhik : month.adhik)) continue;
      const { start, end } = span(tithi);
      const date = id === 'holika' ? holika(start, end, bhadraEnd())
        : id === 'akshayaTritiya' ? akshayaTritiya(start, end) : choose(start, end, moment);
      const extra: Partial<CalendarEvent> = {};
      if (id === 'karwaChauth') extra.moonrise = moonrise(date) ?? undefined;
      if (id === 'diwali' || id === 'dhanteras') {
        const evening = part(date, 'evening')!;
        if (overlap(evening, start, end) > 0) extra.window = { start: Math.max(evening.start, start), end: Math.min(evening.end, end) };
      }
      add(date, id as FestivalId, tithi, extra);
      if (id === 'holika') add(addDays(date, 1), 'holi', tithi);
    }
    if (month.adhik) continue;
    if (month.index === 1) add(purnimaFast(full.start), 'buddhaPurnima', 14);
    if (month.index === 4) {
      add(rakshaBandhan(full.start, full.end, bhadraEnd()), 'rakshaBandhan', 14);
      const eighth = span(22);
      add(janmashtami(eighth.start, eighth.end), 'janmashtami', 22);
    }
  }

  // Sankrantis: the Sun entering Capricorn (Makar) and Aries (Baisakhi); after sunset counts for the next day.
  for (let year = Number(from.slice(0, 4)); year <= Number(to.slice(0, 4)); year++) {
    for (const [sign, month, id] of [[9, 1, 'sankranti'], [0, 4, 'baisakhi']] as const) {
      const near = Date.UTC(year, month - 1, 14);
      const ingress = reach(sunSidereal, sign * 30, SUN_MOTION, near);
      let date = dayOf(ingress);
      if (ingress > sun(date).sunset) date = addDays(date, 1);
      const lunar = { month: sign === 9 ? 9 : 0, shukla: true, adhik: false };
      events.push({ date, id, ...lunar });
      if (id === 'sankranti') events.push({ date: addDays(date, -1), id: 'lohri', ...lunar });
    }
  }

  return events
    .filter((e) => e.date >= from && e.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
}
