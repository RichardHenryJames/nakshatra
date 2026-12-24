import { houseFrom, type Kundli } from './chart';
import { type Planet } from './constants';

export type ManglikCancellation = 'ownSign' | 'exalted' | 'jupiter';

export interface Manglik {
  /** Null when the birth time is unknown, because the lagna cannot be used. */
  fromLagna: boolean | null;
  fromMoon: boolean;
  /** 'unknown' when the Moon check is clear but the lagna check is impossible. */
  level: 'unknown' | 'none' | 'mild' | 'strong';
  cancellations: ManglikCancellation[];
}

const MANGLIK_HOUSES = [1, 4, 7, 8, 12];

export function manglik(kundli: Kundli): Manglik {
  const mars = kundli.planets.mars;
  const fromLagna = kundli.useMoonChart ? null : MANGLIK_HOUSES.includes(houseFrom(mars.sign, kundli.ascendant.sign));
  const fromMoon = MANGLIK_HOUSES.includes(houseFrom(mars.sign, kundli.planets.moon.sign));
  const hits = Number(fromLagna === true) + Number(fromMoon);
  const level = hits === 2 ? 'strong' : hits === 1 ? 'mild' : fromLagna === null ? 'unknown' : 'none';

  const cancellations: ManglikCancellation[] = [];
  if (hits > 0) {
    if (mars.dignity === 'own') cancellations.push('ownSign');
    if (mars.dignity === 'exalted') cancellations.push('exalted');
    // Conjunction or Jupiter's 5th, 7th or 9th aspect.
    if ([1, 5, 7, 9].includes(houseFrom(mars.sign, kundli.planets.jupiter.sign))) cancellations.push('jupiter');
  }
  return { fromLagna, fromMoon, level, cancellations };
}

export function hasKaalSarp(kundli: Kundli): boolean {
  const rahu = kundli.planets.rahu.longitude;
  const sides = (['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const)
    .map((p) => ((kundli.planets[p].longitude - rahu + 360) % 360) < 180);
  return sides.every(Boolean) || sides.every((s) => !s);
}

export type YogaKey =
  | 'gajakesari' | 'budhaditya' | 'chandraMangal' | 'ruchaka' | 'bhadra' | 'hamsa' | 'malavya' | 'sasa' | 'kemadruma';

const MAHAPURUSHA: [Planet, YogaKey][] = [
  ['mars', 'ruchaka'], ['mercury', 'bhadra'], ['jupiter', 'hamsa'], ['venus', 'malavya'], ['saturn', 'sasa'],
];

export function findYogas(kundli: Kundli): YogaKey[] {
  const { planets } = kundli;
  const found: YogaKey[] = [];
  const moonSign = planets.moon.sign;

  if ([1, 4, 7, 10].includes(houseFrom(planets.jupiter.sign, moonSign))) found.push('gajakesari');
  if (planets.sun.sign === planets.mercury.sign) found.push('budhaditya');
  if (planets.moon.sign === planets.mars.sign) found.push('chandraMangal');
  if (!kundli.useMoonChart) {
    for (const [planet, yoga] of MAHAPURUSHA) {
      const info = planets[planet];
      if ((info.dignity === 'own' || info.dignity === 'exalted') && [1, 4, 7, 10].includes(info.house)) {
        found.push(yoga);
      }
    }
  }
  const nearMoon = (['mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const)
    .some((p) => [1, 2, 12].includes(houseFrom(planets[p].sign, moonSign)));
  if (!nearMoon) found.push('kemadruma');
  return found;
}
