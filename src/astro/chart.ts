import { EXALTATION_SIGN, OWN_SIGNS, PLANETS, SIGN_LORDS, relationship, type Planet } from './constants';
import { ayanamsa, isRetrograde, norm360, siderealAscendant, siderealLongitude, toAstroTime } from './ephemeris';
import { zonedToUtc } from './time';

export interface Place {
  name: string;
  hindiName?: string;
  region?: string;
  country: string;
  lat: number;
  lon: number;
  tz: string;
}

export type TimeAccuracy = 'exact' | 'approx' | 'unknown';

export interface BirthDetails {
  date: string;
  /** HH:MM; ignored when accuracy is unknown. */
  time: string;
  timeAccuracy: TimeAccuracy;
  place: Place;
}

export type Dignity = 'exalted' | 'debilitated' | 'own' | 'friend' | 'neutral' | 'enemy';

export interface Point {
  longitude: number;
  sign: number;
  degree: number;
  nakshatra: number;
  pada: number;
  navamsaSign: number;
}

export interface PlanetInfo extends Point {
  planet: Planet;
  house: number;
  retrograde: boolean;
  combust: boolean;
  dignity: Dignity;
}

export interface Kundli {
  utc: number;
  ayanamsa: number;
  ascendant: Point;
  /** Sign used for the first house: the lagna, or the Moon sign when the birth time is unknown. */
  houseSign: number;
  useMoonChart: boolean;
  timeAccuracy: TimeAccuracy;
  planets: Record<Planet, PlanetInfo>;
  moonSignUncertain: boolean;
  moonNakshatraUncertain: boolean;
}

export function describePoint(longitude: number): Point {
  const lon = norm360(longitude);
  // 108 padas of 3°20' each; multiplying first keeps exact boundaries like 30° exact.
  const quarter = Math.floor((lon * 108) / 360);
  return {
    longitude: lon,
    sign: Math.floor(lon / 30),
    degree: lon % 30,
    nakshatra: Math.floor(quarter / 4),
    pada: (quarter % 4) + 1,
    navamsaSign: quarter % 12,
  };
}

export function houseFrom(sign: number, referenceSign: number): number {
  return ((sign - referenceSign + 12) % 12) + 1;
}

export function dignityOf(planet: Planet, sign: number): Dignity {
  if (EXALTATION_SIGN[planet] === sign) return 'exalted';
  if ((EXALTATION_SIGN[planet] + 6) % 12 === sign) return 'debilitated';
  if (OWN_SIGNS[planet].includes(sign)) return 'own';
  return relationship(planet, SIGN_LORDS[sign]);
}

const COMBUST_ORB: Partial<Record<Planet, number>> = {
  moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15,
};

export function isCombust(planet: Planet, longitude: number, sunLongitude: number, retrograde: boolean): boolean {
  let orb = COMBUST_ORB[planet];
  if (orb === undefined) return false;
  if (retrograde && planet === 'mercury') orb = 12;
  if (retrograde && planet === 'venus') orb = 8;
  return Math.abs(norm360(longitude - sunLongitude + 180) - 180) < orb;
}

export function computeKundli(birth: BirthDetails): Kundli {
  const unknown = birth.timeAccuracy === 'unknown';
  const utc = zonedToUtc(birth.date, unknown ? '12:00' : birth.time, birth.place.tz);
  const time = toAstroTime(utc);

  const ascendant = describePoint(siderealAscendant(time, birth.place.lat, birth.place.lon));
  const longitudes = Object.fromEntries(PLANETS.map((p) => [p, siderealLongitude(p, time)])) as Record<Planet, number>;
  const houseSign = unknown ? Math.floor(longitudes.moon / 30) : ascendant.sign;

  const planets = Object.fromEntries(
    PLANETS.map((planet) => {
      const point = describePoint(longitudes[planet]);
      const retrograde = isRetrograde(planet, time);
      const info: PlanetInfo = {
        ...point,
        planet,
        house: houseFrom(point.sign, houseSign),
        retrograde,
        combust: isCombust(planet, point.longitude, longitudes.sun, retrograde),
        dignity: dignityOf(planet, point.sign),
      };
      return [planet, info];
    }),
  ) as Record<Planet, PlanetInfo>;

  let moonSignUncertain = false;
  let moonNakshatraUncertain = false;
  if (unknown) {
    const early = describePoint(siderealLongitude('moon', toAstroTime(zonedToUtc(birth.date, '00:00', birth.place.tz))));
    const late = describePoint(siderealLongitude('moon', toAstroTime(zonedToUtc(birth.date, '23:59', birth.place.tz))));
    moonSignUncertain = early.sign !== late.sign;
    moonNakshatraUncertain = early.nakshatra !== late.nakshatra;
  }

  return {
    utc,
    ayanamsa: ayanamsa(time),
    ascendant,
    houseSign,
    useMoonChart: unknown,
    timeAccuracy: birth.timeAccuracy,
    planets,
    moonSignUncertain,
    moonNakshatraUncertain,
  };
}
