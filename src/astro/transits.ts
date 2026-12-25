import { houseFrom, type Kundli, type Place } from './chart';
import { NAKSHATRA_SPAN, SIGN_LORDS, relationship, type Planet } from './constants';
import { siderealLongitude, toAstroTime } from './ephemeris';
import { abhijitMuhurat, choghadiya, sunTimes, type Interval } from './panchang';
import { weekday, zonedToUtc } from './time';

/** Classical gochar: houses from the natal Moon where each transiting planet gives good results. */
export const GOCHAR_GOOD: Record<Planet, readonly number[]> = {
  sun: [3, 6, 10, 11],
  moon: [1, 3, 6, 7, 10, 11],
  mars: [3, 6, 11],
  mercury: [2, 4, 6, 8, 10, 11],
  jupiter: [2, 5, 7, 9, 11],
  venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  saturn: [3, 6, 11],
  rahu: [3, 6, 11],
  ketu: [3, 6, 11],
};

/** Tara Bala, counted from the birth star: 0 Janma, 1 Sampat ... 8 Ati-Mitra. */
export const GOOD_TARAS = [1, 3, 5, 7, 8];
export const BAD_TARAS = [2, 4, 6];

export type ColorKey = 'orange' | 'white' | 'red' | 'green' | 'yellow' | 'pink' | 'blue';
const DAY_LORDS: Planet[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const PLANET_COLOR: Record<string, ColorKey> = {
  sun: 'orange', moon: 'white', mars: 'red', mercury: 'green', jupiter: 'yellow', venus: 'pink', saturn: 'blue',
};
const PLANET_NUMBER: Record<string, number> = { sun: 1, moon: 2, mars: 9, mercury: 5, jupiter: 3, venus: 6, saturn: 8 };

export type AreaKey = 'love' | 'career' | 'money' | 'health';

export type Factor =
  | { kind: 'moonHouse'; house: number; impact: -1 | 0 | 1 }
  | { kind: 'tara'; tara: number; impact: -1 | 0 | 1 }
  | { kind: 'dayLord'; planet: Planet; impact: -1 | 0 | 1 }
  | { kind: 'gochar'; planet: Planet; house: number; impact: -1 | 1 };

export interface DayForecast {
  date: string;
  overall: number;
  areas: Record<AreaKey, number>;
  chandraHouse: number;
  tara: number;
  moonSign: number;
  nakshatra: number;
  dayLord: Planet;
  luckyPlanet: Planet;
  luckyColor: ColorKey;
  luckyNumber: number;
  luckyTime: Interval | null;
  factors: Factor[];
}

const clamp = (x: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, x)));

export function forecast(kundli: Kundli, date: string, place: Place): DayForecast {
  return forecastFor(kundli.planets.moon, date, place);
}

/** A day for a Moon sign and birth star; without the star (rashi-only readings) Tara Bala is left out. */
export function forecastFor(natal: { sign: number; nakshatra: number | null }, date: string, place: Place): DayForecast {
  const time = toAstroTime(zonedToUtc(date, '12:00', place.tz));
  const moon = siderealLongitude('moon', time);
  const moonSign = Math.floor(moon / 30);
  const nakshatra = Math.floor(moon / NAKSHATRA_SPAN);
  const natalSign = natal.sign;
  const chandraHouse = houseFrom(moonSign, natalSign);
  const tara = natal.nakshatra === null ? null : ((nakshatra - natal.nakshatra + 27) % 27) % 9;
  const day = weekday(date);
  const dayLord = DAY_LORDS[day];
  const signLord = SIGN_LORDS[natalSign];

  const houseOf = (planet: Planet) => houseFrom(Math.floor(siderealLongitude(planet, time) / 30), natalSign);
  const transits = {
    sun: houseOf('sun'), mars: houseOf('mars'), mercury: houseOf('mercury'), jupiter: houseOf('jupiter'),
    venus: houseOf('venus'), saturn: houseOf('saturn'),
  };
  const good = (planet: keyof typeof transits) => GOCHAR_GOOD[planet].includes(transits[planet]);

  const moonImpact = GOCHAR_GOOD.moon.includes(chandraHouse) ? 1 : [2, 5, 9].includes(chandraHouse) ? 0 : -1;
  const taraImpact = tara === null ? 0 : GOOD_TARAS.includes(tara) ? 1 : BAD_TARAS.includes(tara) ? -1 : 0;
  const lordRelation = dayLord === signLord ? 'friend' : relationship(signLord, dayLord);
  const lordImpact = lordRelation === 'friend' ? 1 : lordRelation === 'enemy' ? -1 : 0;

  const overall = 60
    + (moonImpact === 1 ? 14 : moonImpact === 0 ? 2 : -14)
    + taraImpact * 12
    + lordImpact * 4
    + (good('jupiter') ? 3 : -2)
    + (good('saturn') ? 3 : -2);
  const base = overall * 0.6 + 24;
  const pick = (planet: keyof typeof transits, up: number, down: number) => (good(planet) ? up : -down);

  const areas: Record<AreaKey, number> = {
    love: base + pick('venus', 10, 6) + (chandraHouse === 7 ? 8 : 0) - ([6, 8, 12].includes(chandraHouse) ? 4 : 0),
    career: base + pick('sun', 8, 4) + pick('saturn', 6, 4) + pick('mercury', 4, 2) + (chandraHouse === 10 ? 8 : 0),
    money: base + pick('jupiter', 10, 5) + pick('mercury', 3, 2) + ([2, 11].includes(chandraHouse) ? 8 : 0)
      - (chandraHouse === 12 ? 8 : 0),
    health: base + pick('mars', 6, 3) - (chandraHouse === 8 ? 10 : 0) - ([6, 12].includes(chandraHouse) ? 4 : 0)
      - ([8, 12].includes(transits.sun) ? 4 : 0),
  };

  const luckyPlanet = lordImpact === -1 ? signLord : dayLord;
  const sun = sunTimes(date, place);
  // Without a real sunrise (polar day or night) there is no meaningful time slot.
  const luckyTime = sun.observed
    ? abhijitMuhurat(day, sun)
      ?? choghadiya(day, sun).find((c) => c.name === 'amrit' || c.name === 'shubh' || c.name === 'labh') ?? null
    : null;

  const factors: Factor[] = [
    { kind: 'moonHouse', house: chandraHouse, impact: moonImpact },
    ...(tara === null ? [] : [{ kind: 'tara' as const, tara, impact: taraImpact as -1 | 0 | 1 }]),
    { kind: 'dayLord', planet: dayLord, impact: lordImpact },
    ...(['jupiter', 'saturn', 'venus', 'sun'] as const).map((planet): Factor => ({
      kind: 'gochar', planet, house: transits[planet], impact: good(planet) ? 1 : -1,
    })),
  ];

  return {
    date,
    overall: clamp(overall, 22, 95),
    areas: {
      love: clamp(areas.love, 20, 96),
      career: clamp(areas.career, 20, 96),
      money: clamp(areas.money, 20, 96),
      health: clamp(areas.health, 20, 96),
    },
    chandraHouse,
    tara: tara ?? -1,
    moonSign,
    nakshatra,
    dayLord,
    luckyPlanet,
    luckyColor: PLANET_COLOR[luckyPlanet],
    luckyNumber: PLANET_NUMBER[luckyPlanet],
    luckyTime,
    factors,
  };
}

export type SaturnPhase = 'rising' | 'peak' | 'setting' | 'kantaka' | 'ashtama';

export interface SaturnStatus {
  phase: SaturnPhase | null;
  /** Bounds of the current Sade Sati, or of the next one when not in it. */
  sadeSati: Interval | null;
  active: boolean;
}

const DAY_MS = 86_400_000;
const SATURN_STEP = 10 * DAY_MS;
// Saturn's sign on a fixed time grid, shared by every chart so the scan runs only once per session.
const saturnSigns = new Map<number, number>();

const saturnSignAt = (utc: number) => Math.floor(siderealLongitude('saturn', toAstroTime(utc)) / 30);

function saturnSignOnGrid(index: number): number {
  let sign = saturnSigns.get(index);
  if (sign === undefined) {
    sign = saturnSignAt(index * SATURN_STEP);
    saturnSigns.set(index, sign);
  }
  return sign;
}

/** Saturn's current relationship to the natal Moon; cheap enough for every screen. */
export function saturnPhase(moonSign: number, now: number): SaturnPhase | null {
  const house = houseFrom(saturnSignAt(now), moonSign);
  return house === 12 ? 'rising' : house === 1 ? 'peak' : house === 2 ? 'setting'
    : house === 4 ? 'kantaka' : house === 8 ? 'ashtama' : null;
}

/** Narrows a sign crossing between an instant outside and one inside a period to within a day. */
function crossing(outside: number, inside: number, isInside: (utc: number) => boolean): number {
  while (Math.abs(inside - outside) > DAY_MS) {
    const middle = (inside + outside) / 2;
    if (isInside(middle)) inside = middle;
    else outside = middle;
  }
  return inside;
}

/** The phase plus the dates of the current or next Sade Sati. */
export function saturnStatus(moonSign: number, now: number): SaturnStatus {
  const phase = saturnPhase(moonSign, now);
  const inSadeSati = (sign: number) => [12, 1, 2].includes(houseFrom(sign, moonSign));
  const periods: Interval[] = [];
  const first = Math.floor((now - 9 * 365 * DAY_MS) / SATURN_STEP);
  const last = Math.ceil((now + 32 * 365 * DAY_MS) / SATURN_STEP);
  for (let i = first; i <= last; i++) {
    if (!inSadeSati(saturnSignOnGrid(i))) continue;
    const t = i * SATURN_STEP;
    const current = periods[periods.length - 1];
    // Saturn steps back out of a sign for up to half a year while retrograde; that is still the same period.
    if (current && t - current.end < 400 * DAY_MS) current.end = t;
    else periods.push({ start: t, end: t });
  }
  const found = periods.find((p) => p.end + SATURN_STEP >= now);
  const isInside = (utc: number) => inSadeSati(saturnSignAt(utc));
  const sadeSati = found
    ? { start: crossing(found.start - SATURN_STEP, found.start, isInside), end: crossing(found.end + SATURN_STEP, found.end, isInside) }
    : null;
  const active = phase === 'rising' || phase === 'peak' || phase === 'setting'
    || (!!sadeSati && sadeSati.start <= now && now <= sadeSati.end);
  return { phase, sadeSati, active };
}
