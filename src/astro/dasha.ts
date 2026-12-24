import { DASHA_ORDER, DASHA_YEARS, NAKSHATRA_SPAN, nakshatraLord, type Planet } from './constants';

export const YEAR_MS = 365.25 * 86_400_000;

export interface Period {
  lord: Planet;
  start: number;
  end: number;
  /** Start of the full theoretical period (may precede birth for the first one). */
  fullStart: number;
  fullEnd: number;
}

export interface MahaDasha extends Period {
  antardashas: Period[];
}

/** Splits a period into nine sub-periods proportional to dasha years, beginning with its own lord. */
export function subPeriods(period: Period): Period[] {
  const total = period.fullEnd - period.fullStart;
  const startIndex = DASHA_ORDER.indexOf(period.lord);
  const result: Period[] = [];
  let cursor = period.fullStart;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(startIndex + i) % 9];
    const end = cursor + (total * DASHA_YEARS[lord]) / 120;
    if (end > period.start) {
      result.push({ lord, start: Math.max(cursor, period.start), end, fullStart: cursor, fullEnd: end });
    }
    cursor = end;
  }
  return result;
}

export function vimshottari(moonLongitude: number, birthUtc: number): MahaDasha[] {
  const nakshatra = Math.floor(moonLongitude / NAKSHATRA_SPAN) % 27;
  const elapsed = (moonLongitude % NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const firstLord = nakshatraLord(nakshatra);
  const startIndex = DASHA_ORDER.indexOf(firstLord);
  let fullStart = birthUtc - elapsed * DASHA_YEARS[firstLord] * YEAR_MS;

  const result: MahaDasha[] = [];
  for (let i = 0; i < 10 && fullStart < birthUtc + 120 * YEAR_MS; i++) {
    const lord = DASHA_ORDER[(startIndex + i) % 9];
    const fullEnd = fullStart + DASHA_YEARS[lord] * YEAR_MS;
    const period: Period = { lord, start: Math.max(fullStart, birthUtc), end: fullEnd, fullStart, fullEnd };
    result.push({ ...period, antardashas: subPeriods(period) });
    fullStart = fullEnd;
  }
  return result;
}

export interface CurrentDasha {
  maha: MahaDasha;
  antar: Period;
  pratyantar: Period;
}

export function currentDasha(dashas: MahaDasha[], at: number): CurrentDasha | null {
  const maha = dashas.find((d) => at >= d.start && at < d.end);
  if (!maha) return null;
  const antar = maha.antardashas.find((a) => at >= a.start && at < a.end);
  if (!antar) return null;
  const pratyantar = subPeriods(antar).find((p) => at >= p.start && at < p.end);
  return pratyantar ? { maha, antar, pratyantar } : null;
}
