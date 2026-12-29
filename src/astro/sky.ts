import { MoonPhase, SearchMoonPhase } from 'astronomy-engine';
import { describePoint, type Point } from './chart';
import { PLANETS, type Planet } from './constants';
import { isRetrograde, siderealLongitude, toAstroTime } from './ephemeris';

const DAY = 86_400_000;

export interface SkyBody extends Point {
  planet: Planet;
  retrograde: boolean;
}

export function skyAt(utc: number): SkyBody[] {
  const time = toAstroTime(utc);
  return PLANETS.map((planet) => ({
    planet,
    ...describePoint(siderealLongitude(planet, time)),
    // The mean nodes always move backwards, so flagging them would say nothing.
    retrograde: planet !== 'rahu' && planet !== 'ketu' && isRetrograde(planet, time),
  }));
}

const PHASES = [
  'new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'full', 'waningGibbous', 'lastQuarter', 'waningCrescent',
] as const;
export type PhaseKey = (typeof PHASES)[number];

export function moonPhase(utc: number): { angle: number; illumination: number; key: PhaseKey } {
  const angle = MoonPhase(new Date(utc));
  const illumination = Math.round(((1 - Math.cos((angle * Math.PI) / 180)) / 2) * 100);
  return { angle, illumination, key: PHASES[Math.round(angle / 45) % 8] };
}

export const nextFullMoon = (now: number): number | null =>
  SearchMoonPhase(180, new Date(now), 31)?.date.getTime() ?? null;

export interface SkyEvent {
  at: number;
  planet: Planet;
  type: 'ingress' | 'retrograde' | 'direct';
  sign: number;
}

const INGRESS: Planet[] = ['mars', 'jupiter', 'saturn', 'rahu'];
const STATIONS: Planet[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];

const signAt = (planet: Planet, utc: number) => Math.floor(siderealLongitude(planet, toAstroTime(utc)) / 30);
const retroAt = (planet: Planet, utc: number) => isRetrograde(planet, toAstroTime(utc));

function firstChange(changed: (utc: number) => boolean, low: number, high: number): number {
  while (high - low > 60_000) {
    const mid = (low + high) / 2;
    if (changed(mid)) high = mid;
    else low = mid;
  }
  return high;
}

/** Sign changes of the slow planets and retrograde stations over the coming days. */
export function skyEvents(from: number, days: number): SkyEvent[] {
  const events: SkyEvent[] = [];
  const signs = INGRESS.map((p) => signAt(p, from));
  const retro = STATIONS.map((p) => retroAt(p, from));
  for (let i = 1; i <= days; i++) {
    const t = from + i * DAY;
    INGRESS.forEach((planet, k) => {
      const sign = signAt(planet, t);
      if (sign === signs[k]) return;
      const before = signs[k];
      events.push({ at: firstChange((x) => signAt(planet, x) !== before, t - DAY, t), planet, type: 'ingress', sign });
      signs[k] = sign;
    });
    STATIONS.forEach((planet, k) => {
      const now = retroAt(planet, t);
      if (now === retro[k]) return;
      const before = retro[k];
      const at = firstChange((x) => retroAt(planet, x) !== before, t - DAY, t);
      events.push({ at, planet, type: now ? 'retrograde' : 'direct', sign: signAt(planet, at) });
      retro[k] = now;
    });
  }
  return events.sort((a, b) => a.at - b.at);
}
