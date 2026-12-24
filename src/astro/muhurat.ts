import { houseFrom, isCombust, type Kundli, type Place } from './chart';
import { siderealLongitude, toAstroTime } from './ephemeris';
import {
  abhijitMuhurat, choghadiya, inauspiciousSlots, karanaIndexAt, karanaName, nakshatraAt, sunTimes, tithiAt, yogaAt,
  type Interval, type SunTimes,
} from './panchang';
import { addDays, weekday } from './time';
import { BAD_TARAS, GOCHAR_GOOD, GOOD_TARAS } from './transits';

export type Activity = 'business' | 'vehicle' | 'property' | 'travel' | 'marriage';

export interface MuhuratDay {
  date: string;
  quality: 'excellent' | 'good' | 'fair';
  score: number;
  /** Panchang at the start of the recommended window. */
  nakshatra: number;
  tithi: number;
  window: Interval;
}

// Nakshatra indices (0 = Ashwini) and weekdays (0 = Sunday) traditionally preferred per activity.
export const MUHURAT_RULES: Record<Activity, { nakshatras: number[]; weekdays: number[] }> = {
  business: { nakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 16, 20, 21, 22, 23, 25, 26], weekdays: [1, 3, 4, 5] },
  vehicle: { nakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], weekdays: [1, 3, 4, 5] },
  property: { nakshatras: [3, 4, 11, 13, 16, 20, 25, 26], weekdays: [1, 3, 4, 5] },
  travel: { nakshatras: [0, 4, 6, 7, 12, 16, 21, 22, 26], weekdays: [1, 3, 4, 5] },
  marriage: { nakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], weekdays: [1, 3, 4, 5] },
};

const RIKTA_AND_AMAVASYA = [3, 8, 13, 18, 23, 28, 29];
const INAUSPICIOUS_YOGAS = [16, 26];
// Marriages are traditionally held while the Sun is in Mesha, Vrishabha, Mithuna, Vrishchika, Makara or Kumbha.
const MARRIAGE_SUN_SIGNS = [0, 1, 2, 7, 9, 10];
const MIN_WINDOW = 20 * 60_000;

const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;

/** Abhijit with any Rahu Kaal overlap trimmed off, else a good choghadiya clear of Rahu Kaal and Yamaganda. */
export function muhuratWindow(day: number, sun: SunTimes): Interval | null {
  const { rahu, yama } = inauspiciousSlots(day, sun);
  let abhijit = abhijitMuhurat(day, sun);
  if (abhijit && overlaps(abhijit, rahu)) {
    abhijit = abhijit.start < rahu.start ? { start: abhijit.start, end: rahu.start } : { start: rahu.end, end: abhijit.end };
  }
  if (abhijit && abhijit.end - abhijit.start >= MIN_WINDOW) return abhijit;
  const slot = choghadiya(day, sun).find((c) =>
    (c.name === 'amrit' || c.name === 'shubh' || c.name === 'labh') && !overlaps(c, rahu) && !overlaps(c, yama));
  return slot ? { start: slot.start, end: slot.end } : null;
}

export function findMuhurats(
  activity: Activity, place: Place, from: string, days: number, kundli?: Kundli,
): MuhuratDay[] {
  const rules = MUHURAT_RULES[activity];
  const results: MuhuratDay[] = [];
  const favourable = (at: number) => rules.nakshatras.includes(nakshatraAt(at))
    && !RIKTA_AND_AMAVASYA.includes(tithiAt(at))
    && !INAUSPICIOUS_YOGAS.includes(yogaAt(at))
    && karanaName(karanaIndexAt(at)) !== 'vishti';

  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const day = weekday(date);
    if (!rules.weekdays.includes(day)) continue;

    const sun = sunTimes(date, place);
    if (!sun.observed) continue;
    const window = muhuratWindow(day, sun);
    // The panchang must be favourable for the whole recommended time, not only at sunrise.
    if (!window || !favourable(window.start) || !favourable(window.end)) continue;

    const at = window.start;
    const time = toAstroTime(at);
    if (activity === 'marriage') {
      const sunLongitude = siderealLongitude('sun', time);
      if (!MARRIAGE_SUN_SIGNS.includes(Math.floor(sunLongitude / 30))) continue;
      const combust = (['jupiter', 'venus'] as const)
        .some((p) => isCombust(p, siderealLongitude(p, time), sunLongitude, false));
      if (combust) continue;
    }

    const nakshatra = nakshatraAt(at);
    const tithi = tithiAt(at);
    let score = 65 + (tithi < 15 ? 5 : 0) + (nakshatra === 7 ? 10 : 0);
    if (kundli) {
      const house = houseFrom(Math.floor(siderealLongitude('moon', time) / 30), kundli.planets.moon.sign);
      if (house === 8) continue;
      const tara = ((nakshatra - kundli.planets.moon.nakshatra + 27) % 27) % 9;
      score += GOCHAR_GOOD.moon.includes(house) ? 12 : -5;
      score += GOOD_TARAS.includes(tara) ? 13 : BAD_TARAS.includes(tara) ? -15 : 0;
    }

    results.push({
      date,
      score,
      quality: score >= 88 ? 'excellent' : score >= 70 ? 'good' : 'fair',
      nakshatra,
      tithi,
      window,
    });
  }
  return results;
}
