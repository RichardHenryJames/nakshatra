import {
  Body, Ecliptic, EclipticGeoMoon, GeoVector, MakeTime, SiderealTime, SunPosition, e_tilt, type AstroTime,
} from 'astronomy-engine';
import type { Planet } from './constants';

const RAD = Math.PI / 180;

export const norm360 = (x: number) => ((x % 360) + 360) % 360;

export const toAstroTime = (utc: number): AstroTime => MakeTime(new Date(utc));

/** Mean Lahiri (Chitrapaksha) ayanamsa, matching Swiss Ephemeris within a fraction of an arcsecond. */
export function ayanamsa(time: AstroTime): number {
  const T = time.tt / 36525;
  return 23.857103 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}

/** Mean lunar ascending node (Meeus), referred to the mean equinox of date. */
function meanNode(time: AstroTime): number {
  const T = time.tt / 36525;
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000);
}

type PhysicalPlanet = Exclude<Planet, 'rahu' | 'ketu'>;

const BODIES: Record<Exclude<PhysicalPlanet, 'sun' | 'moon'>, Body> = {
  mars: Body.Mars, mercury: Body.Mercury, jupiter: Body.Jupiter, venus: Body.Venus, saturn: Body.Saturn,
};

/** Apparent geocentric ecliptic longitude, true equinox of date. */
export function tropicalLongitude(planet: PhysicalPlanet, time: AstroTime): number {
  if (planet === 'sun') return SunPosition(time).elon;
  if (planet === 'moon') return EclipticGeoMoon(time).lon;
  return Ecliptic(GeoVector(BODIES[planet], time, true)).elon;
}

export function siderealLongitude(planet: Planet, time: AstroTime): number {
  const ayan = ayanamsa(time);
  if (planet === 'rahu') return norm360(meanNode(time) - ayan);
  if (planet === 'ketu') return norm360(meanNode(time) + 180 - ayan);
  return norm360(tropicalLongitude(planet, time) - e_tilt(time).dpsi / 3600 - ayan);
}

export function isRetrograde(planet: Planet, time: AstroTime): boolean {
  if (planet === 'rahu' || planet === 'ketu') return true;
  if (planet === 'sun' || planet === 'moon') return false;
  const before = tropicalLongitude(planet, time.AddDays(-0.5));
  const after = tropicalLongitude(planet, time.AddDays(0.5));
  return norm360(after - before + 180) - 180 < 0;
}

export function siderealAscendant(time: AstroTime, latitude: number, longitude: number): number {
  const tilt = e_tilt(time);
  const lst = norm360(SiderealTime(time) * 15 + longitude) * RAD;
  const eps = tilt.tobl * RAD;
  const asc = Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(eps) + Math.tan(latitude * RAD) * Math.sin(eps)));
  return norm360(asc / RAD - tilt.dpsi / 3600 - ayanamsa(time));
}
