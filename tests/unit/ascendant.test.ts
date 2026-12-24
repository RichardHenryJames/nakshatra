import { describe, expect, it } from 'vitest';
import {
  EquatorFromVector, Horizon, Observer, RotateVector, Rotation_ECT_EQD, Spherical, VectorFromSphere, e_tilt,
} from 'astronomy-engine';
import { ayanamsa, norm360, siderealAscendant, toAstroTime } from '../../src/astro/ephemeris';

const PLACES = [
  { name: 'Delhi', lat: 28.6139, lon: 77.209 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { name: 'London', lat: 51.5072, lon: -0.1276 },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
  { name: 'Anchorage', lat: 61.2181, lon: -149.9003 },
];

describe('ascendant', () => {
  it('is the ecliptic point rising on the eastern horizon', () => {
    for (const place of PLACES) {
      for (let hour = 0; hour < 24; hour += 3) {
        const time = toAstroTime(Date.UTC(1993, 4, 17, hour, 20));
        const tropical = norm360(siderealAscendant(time, place.lat, place.lon) + ayanamsa(time) + e_tilt(time).dpsi / 3600);
        const ecliptic = VectorFromSphere(new Spherical(0, tropical, 1), time);
        const equator = EquatorFromVector(RotateVector(Rotation_ECT_EQD(time), ecliptic));
        const horizon = Horizon(time.date, new Observer(place.lat, place.lon, 0), equator.ra, equator.dec);
        expect(Math.abs(horizon.altitude), `${place.name} ${hour}h altitude`).toBeLessThan(0.05);
        expect(horizon.azimuth, `${place.name} ${hour}h azimuth`).toBeGreaterThan(0);
        expect(horizon.azimuth, `${place.name} ${hour}h azimuth`).toBeLessThan(180);
      }
    }
  });
});
