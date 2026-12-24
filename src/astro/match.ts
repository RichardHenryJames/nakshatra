import {
  NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI, SIGN_LORDS, relationship, type Gana, type Nadi, type Planet,
  type Yoni,
} from './constants';

/** Ashtakoota (36 guna) matching. "bride" and "groom" follow the traditional direction of the tables. */

export interface MoonProfile {
  moonLongitude: number;
  nakshatra: number;
  sign: number;
}

export type Varna = 'brahmin' | 'kshatriya' | 'vaishya' | 'shudra';
export type Vashya = 'quadruped' | 'human' | 'water' | 'wild' | 'insect';
export type KootaKey = 'varna' | 'vashya' | 'tara' | 'yoni' | 'maitri' | 'gana' | 'bhakoot' | 'nadi';

export interface Koota {
  key: KootaKey;
  score: number;
  max: number;
  bride: string;
  groom: string;
}

export type Verdict = 'excellent' | 'good' | 'average' | 'challenging';

export interface MatchResult {
  kootas: Koota[];
  total: number;
  verdict: Verdict;
  nadiDosha: boolean;
  bhakootDosha: boolean;
  ganaDosha: boolean;
  /** Traditional reasons that soften a nadi or bhakoot dosha. */
  cancellations: ('nadiSameSignDiffNakshatra' | 'nadiSameNakshatraDiffSign' | 'bhakootSameLord' | 'bhakootFriendlyLords')[];
}

const VARNA_BY_ELEMENT: Varna[] = ['kshatriya', 'vaishya', 'shudra', 'brahmin'];
const VARNA_RANK: Record<Varna, number> = { brahmin: 4, kshatriya: 3, vaishya: 2, shudra: 1 };

export function varnaOf(sign: number): Varna {
  return VARNA_BY_ELEMENT[sign % 4];
}

export function vashyaOf(moonLongitude: number): Vashya {
  const sign = Math.floor(moonLongitude / 30) % 12;
  const firstHalf = moonLongitude % 30 < 15;
  switch (sign) {
    case 0:
    case 1:
      return 'quadruped';
    case 3:
    case 11:
      return 'water';
    case 4:
      return 'wild';
    case 7:
      return 'insect';
    case 8:
      return firstHalf ? 'human' : 'quadruped';
    case 9:
      return firstHalf ? 'quadruped' : 'water';
    default:
      return 'human';
  }
}

const VASHYA_ORDER: Vashya[] = ['quadruped', 'human', 'water', 'wild', 'insect'];
// Rows: bride, columns: groom.
const VASHYA_TABLE = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 1, 2, 0],
  [1, 0, 1, 0, 2],
];

const YONI_ORDER: Yoni[] = [
  'horse', 'elephant', 'sheep', 'serpent', 'dog', 'cat', 'rat', 'cow', 'buffalo', 'tiger', 'deer', 'monkey',
  'mongoose', 'lion',
];
const YONI_TABLE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

const GANA_ORDER: Gana[] = ['deva', 'manushya', 'rakshasa'];
// Rows: bride, columns: groom.
const GANA_TABLE = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

function maitriScore(a: Planet, b: Planet): number {
  if (a === b) return 5;
  const pair = [relationship(a, b), relationship(b, a)].sort().join('-');
  switch (pair) {
    case 'friend-friend': return 5;
    case 'friend-neutral': return 4;
    case 'neutral-neutral': return 3;
    case 'enemy-friend': return 1;
    case 'enemy-neutral': return 0.5;
    default: return 0;
  }
}

/** Counting from one birth star to the other; the 3rd, 5th and 7th taras are unfavourable. */
function taraFavourable(from: number, to: number): boolean {
  const count = ((to - from + 27) % 27) + 1;
  const remainder = count % 9;
  return remainder !== 3 && remainder !== 5 && remainder !== 7;
}

function verdictFor(total: number): Verdict {
  if (total >= 28) return 'excellent';
  if (total >= 24) return 'good';
  if (total >= 18) return 'average';
  return 'challenging';
}

export function matchMoons(bride: MoonProfile, groom: MoonProfile): MatchResult {
  const bVarna = varnaOf(bride.sign);
  const gVarna = varnaOf(groom.sign);
  const bVashya = vashyaOf(bride.moonLongitude);
  const gVashya = vashyaOf(groom.moonLongitude);
  const bYoni = NAKSHATRA_YONI[bride.nakshatra];
  const gYoni = NAKSHATRA_YONI[groom.nakshatra];
  const bLord = SIGN_LORDS[bride.sign];
  const gLord = SIGN_LORDS[groom.sign];
  const bGana = NAKSHATRA_GANA[bride.nakshatra];
  const gGana = NAKSHATRA_GANA[groom.nakshatra];
  const bNadi: Nadi = NAKSHATRA_NADI[bride.nakshatra];
  const gNadi: Nadi = NAKSHATRA_NADI[groom.nakshatra];

  const distance = ((groom.sign - bride.sign + 12) % 12) + 1;
  const bhakootDosha = [2, 12, 5, 9, 6, 8].includes(distance);
  const tara = (taraFavourable(bride.nakshatra, groom.nakshatra) ? 1.5 : 0)
    + (taraFavourable(groom.nakshatra, bride.nakshatra) ? 1.5 : 0);

  const kootas: Koota[] = [
    { key: 'varna', max: 1, score: VARNA_RANK[gVarna] >= VARNA_RANK[bVarna] ? 1 : 0, bride: bVarna, groom: gVarna },
    {
      key: 'vashya', max: 2, score: VASHYA_TABLE[VASHYA_ORDER.indexOf(bVashya)][VASHYA_ORDER.indexOf(gVashya)],
      bride: bVashya, groom: gVashya,
    },
    { key: 'tara', max: 3, score: tara, bride: String(bride.nakshatra), groom: String(groom.nakshatra) },
    {
      key: 'yoni', max: 4, score: YONI_TABLE[YONI_ORDER.indexOf(bYoni)][YONI_ORDER.indexOf(gYoni)],
      bride: bYoni, groom: gYoni,
    },
    { key: 'maitri', max: 5, score: maitriScore(bLord, gLord), bride: bLord, groom: gLord },
    {
      key: 'gana', max: 6, score: GANA_TABLE[GANA_ORDER.indexOf(bGana)][GANA_ORDER.indexOf(gGana)],
      bride: bGana, groom: gGana,
    },
    { key: 'bhakoot', max: 7, score: bhakootDosha ? 0 : 7, bride: String(bride.sign), groom: String(groom.sign) },
    { key: 'nadi', max: 8, score: bNadi === gNadi ? 0 : 8, bride: bNadi, groom: gNadi },
  ];

  const nadiDosha = bNadi === gNadi;
  const cancellations: MatchResult['cancellations'] = [];
  if (nadiDosha && bride.sign === groom.sign && bride.nakshatra !== groom.nakshatra) {
    cancellations.push('nadiSameSignDiffNakshatra');
  }
  if (nadiDosha && bride.nakshatra === groom.nakshatra && bride.sign !== groom.sign) {
    cancellations.push('nadiSameNakshatraDiffSign');
  }
  if (bhakootDosha && bLord === gLord) cancellations.push('bhakootSameLord');
  else if (bhakootDosha && relationship(bLord, gLord) === 'friend' && relationship(gLord, bLord) === 'friend') {
    cancellations.push('bhakootFriendlyLords');
  }

  const total = kootas.reduce((sum, k) => sum + k.score, 0);
  const gana = kootas[5].score;
  return {
    kootas, total, verdict: verdictFor(total), nadiDosha, bhakootDosha, ganaDosha: gana <= 1, cancellations,
  };
}
