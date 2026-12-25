/** The months ahead: dasha sub-periods weighed with Jupiter's and Saturn's transits. */
import { houseFrom, type Kundli } from './chart';
import { JUPITER_ASPECTS, SATURN_ASPECTS, SIGN_LORDS, type Planet } from './constants';
import { subPeriods, vimshottari } from './dasha';
import { siderealLongitude, toAstroTime } from './ephemeris';
import { GOCHAR_GOOD } from './transits';

export type Outlook = 'good' | 'mixed' | 'care';
export type SlowPlanet = 'jupiter' | 'saturn' | 'rahu';

export interface Phase {
  start: number;
  end: number;
  maha: Planet;
  antar: Planet;
  pratyantar: Planet;
  score: number;
  outlook: Outlook;
  /** The strongest stretch of the timeline. */
  best?: boolean;
}

/** The houses (main one first) and natural significators of one area of life. */
export interface Focus {
  houses: number[];
  karakas: Planet[];
}

const DAY_MS = 86_400_000;
const MONTH_MS = 30.44 * DAY_MS;
const BENEFICS: Planet[] = ['jupiter', 'venus', 'mercury', 'moon'];

const signAt = (planet: Planet, at: number) => Math.floor(siderealLongitude(planet, toAstroTime(at)) / 30);
// Set from the spread across many charts: about a quarter of stretches are favourable and a quarter need care.
const outlookOf = (score: number): Outlook => (score >= 2 ? 'good' : score >= 0.25 ? 'mixed' : 'care');

/** How much a planet's period helps, from what it rules, where it sits and how strong it is. */
function weight(kundli: Kundli, planet: Planet, focus: Focus | null): number {
  const info = kundli.planets[planet];
  const rules = (house: number) => SIGN_LORDS[(kundli.houseSign + house - 1) % 12] === planet;
  let w = 0;
  if (focus) {
    const [main, ...others] = focus.houses;
    if (rules(main)) w += 2;
    if (others.some(rules)) w += 1;
    if (info.house === main) w += 1;
    if (focus.karakas.includes(planet)) w += 1;
  } else {
    if (BENEFICS.includes(planet)) w += 0.75;
    if ([1, 5, 9].some(rules)) w += 1;
  }
  if (!focus?.houses.some((h) => [6, 8, 12].includes(h)) && [6, 8, 12].some(rules)) w -= 0.5;
  if (info.dignity === 'exalted' || info.dignity === 'own') w += 0.5;
  if (info.dignity === 'debilitated') w -= 1;
  if (info.combust) w -= 0.5;
  if ([6, 8, 12].includes(info.house)) w -= 0.5;
  return w;
}

function transitScore(kundli: Kundli, focus: Focus | null, at: number): number {
  const moon = kundli.planets.moon.sign;
  const jupiter = signAt('jupiter', at);
  const saturn = signAt('saturn', at);
  const saturnHouse = houseFrom(saturn, moon);
  let score = GOCHAR_GOOD.jupiter.includes(houseFrom(jupiter, moon)) ? 1 : -0.25;
  score += GOCHAR_GOOD.saturn.includes(saturnHouse) ? 0.5 : saturnHouse === 8 ? -0.75 : [12, 1, 2, 4].includes(saturnHouse) ? -0.5 : 0;
  if (focus) {
    const target = (kundli.houseSign + focus.houses[0] - 1) % 12;
    if (JUPITER_ASPECTS.includes(houseFrom(target, jupiter))) score += 1;
    if (SATURN_ASPECTS.includes(houseFrom(target, saturn))) score -= 0.25;
  }
  return score;
}

/** Stretches of the next months, alike neighbours joined, with the strongest one marked. */
export function timeline(kundli: Kundli, focus: Focus | null, from: number, months = 12, max = 8): Phase[] {
  const to = from + months * MONTH_MS;
  const phases: Phase[] = [];
  for (const maha of vimshottari(kundli.planets.moon.longitude, kundli.utc)) {
    for (const antar of maha.antardashas) {
      if (antar.end <= from || antar.start >= to) continue;
      for (const sub of subPeriods(antar)) {
        const start = Math.max(sub.start, from);
        const end = Math.min(sub.end, to);
        if (end <= start) continue;
        const score = weight(kundli, sub.lord, focus) + weight(kundli, antar.lord, focus) / 2 + transitScore(kundli, focus, (start + end) / 2);
        const phase = { start, end, maha: maha.lord, antar: antar.lord, pratyantar: sub.lord, score, outlook: outlookOf(score) };
        const last = phases.at(-1);
        // A few days are not worth a line of their own, and short neighbours with one outlook read as one stretch.
        if (last && (end - start < 14 * DAY_MS || (last.outlook === phase.outlook && end - last.start <= 125 * DAY_MS))) {
          if (phase.score > last.score && end - start >= 14 * DAY_MS) Object.assign(last, phase, { start: last.start });
          last.end = end;
        } else phases.push(phase);
      }
    }
  }
  if (!phases.length) return [];
  const best = phases.reduce((a, b) => (b.score > a.score ? b : a));
  best.best = true;
  return phases.length <= max ? phases : [...phases.slice(0, max - 1), ...(phases.indexOf(best) >= max - 1 ? [best] : [phases[max - 1]])];
}

/** When Jupiter, Saturn and Rahu next move into another sign. */
export function signChanges(from: number, months = 18): { planet: SlowPlanet; at: number; sign: number }[] {
  const changes: { planet: SlowPlanet; at: number; sign: number }[] = [];
  const to = from + months * MONTH_MS;
  for (const planet of ['jupiter', 'saturn', 'rahu'] as const) {
    let sign = signAt(planet, from);
    for (let t = from + 4 * DAY_MS; t <= to; t += 4 * DAY_MS) {
      const next = signAt(planet, t);
      if (next === sign) continue;
      let before = t - 4 * DAY_MS;
      let after = t;
      while (after - before > DAY_MS / 2) {
        const middle = (before + after) / 2;
        if (signAt(planet, middle) === sign) before = middle;
        else after = middle;
      }
      changes.push({ planet, at: after, sign: next });
      sign = next;
    }
  }
  return changes.sort((a, b) => a.at - b.at).slice(0, 6);
}
