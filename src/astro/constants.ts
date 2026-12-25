export const PLANETS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;
export type Planet = (typeof PLANETS)[number];

export const SIGN_LORDS: readonly Planet[] = [
  'mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter',
];

/** Signs each slow planet aspects, counted from its own (1 is conjunction). */
export const JUPITER_ASPECTS = [1, 5, 7, 9];
export const SATURN_ASPECTS = [1, 3, 7, 10];

export const EXALTATION_SIGN: Record<Planet, number> = {
  sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6, rahu: 1, ketu: 7,
};

export const OWN_SIGNS: Record<Planet, readonly number[]> = {
  sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5], jupiter: [8, 11], venus: [1, 6], saturn: [9, 10], rahu: [], ketu: [],
};

export const NATURAL_FRIENDS: Record<Planet, { friends: readonly Planet[]; enemies: readonly Planet[] }> = {
  sun: { friends: ['moon', 'mars', 'jupiter'], enemies: ['venus', 'saturn'] },
  moon: { friends: ['sun', 'mercury'], enemies: [] },
  mars: { friends: ['sun', 'moon', 'jupiter'], enemies: ['mercury'] },
  mercury: { friends: ['sun', 'venus'], enemies: ['moon'] },
  jupiter: { friends: ['sun', 'moon', 'mars'], enemies: ['mercury', 'venus'] },
  venus: { friends: ['mercury', 'saturn'], enemies: ['sun', 'moon'] },
  saturn: { friends: ['mercury', 'venus'], enemies: ['sun', 'moon', 'mars'] },
  rahu: { friends: ['mercury', 'venus', 'saturn'], enemies: ['sun', 'moon', 'mars'] },
  ketu: { friends: ['mars', 'venus', 'saturn'], enemies: ['sun', 'moon'] },
};

export function relationship(planet: Planet, other: Planet): 'friend' | 'neutral' | 'enemy' {
  if (NATURAL_FRIENDS[planet].friends.includes(other)) return 'friend';
  if (NATURAL_FRIENDS[planet].enemies.includes(other)) return 'enemy';
  return 'neutral';
}

export const DASHA_ORDER: readonly Planet[] = [
  'ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury',
];

export const DASHA_YEARS: Record<Planet, number> = {
  ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17,
};

export type Gana = 'deva' | 'manushya' | 'rakshasa';
export type Yoni =
  | 'horse' | 'elephant' | 'sheep' | 'serpent' | 'dog' | 'cat' | 'rat' | 'cow' | 'buffalo' | 'tiger' | 'deer'
  | 'monkey' | 'mongoose' | 'lion';
export type Nadi = 'adi' | 'madhya' | 'antya';

const D: Gana = 'deva';
const M: Gana = 'manushya';
const R: Gana = 'rakshasa';

export const NAKSHATRA_GANA: readonly Gana[] = [
  D, M, R, M, D, M, D, D, R, R, M, M, D, R, D, R, D, R, R, M, M, D, R, R, M, M, D,
];

export const NAKSHATRA_YONI: readonly Yoni[] = [
  'horse', 'elephant', 'sheep', 'serpent', 'serpent', 'dog', 'cat', 'sheep', 'cat', 'rat', 'rat', 'cow', 'buffalo',
  'tiger', 'buffalo', 'tiger', 'deer', 'deer', 'dog', 'monkey', 'mongoose', 'monkey', 'lion', 'horse', 'lion', 'cow',
  'elephant',
];

const NADI_CYCLE: readonly Nadi[] = ['adi', 'madhya', 'antya', 'antya', 'madhya', 'adi'];
export const NAKSHATRA_NADI: readonly Nadi[] = Array.from({ length: 27 }, (_, i) => NADI_CYCLE[i % 6]);

export const NAKSHATRA_SPAN = 360 / 27;

export function nakshatraLord(nakshatra: number): Planet {
  return DASHA_ORDER[nakshatra % 9];
}
