import { describe, expect, it } from 'vitest';
import fixtures from '../fixtures/horizons.json';
import { ayanamsa, siderealLongitude, toAstroTime, tropicalLongitude } from '../../src/astro/ephemeris';

const diff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe('planetary positions vs NASA JPL Horizons', () => {
  for (const epoch of fixtures) {
    it(`matches within 1 arcminute at ${epoch.date}`, () => {
      const time = toAstroTime(Date.parse(epoch.date));
      for (const [planet, expected] of Object.entries(epoch.longitudes)) {
        const actual = tropicalLongitude(planet as 'sun', time);
        expect(diff(actual, expected), `${planet}: ${actual} vs ${expected}`).toBeLessThan(1 / 60);
      }
    });
  }
});

describe('Lahiri ayanamsa', () => {
  it('matches the Swiss Ephemeris value for 1 January 2026', () => {
    expect(ayanamsa(toAstroTime(Date.parse('2026-01-01T00:00:00Z')))).toBeCloseTo(24.220304, 4);
  });

  it('places Rahu and Ketu exactly opposite', () => {
    const time = toAstroTime(Date.parse('2026-12-23T12:00:00Z'));
    expect(diff(siderealLongitude('rahu', time), siderealLongitude('ketu', time))).toBeCloseTo(180, 6);
  });
});
