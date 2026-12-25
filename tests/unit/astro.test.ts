import { describe, expect, it } from 'vitest';
import { computeKundli, describePoint, type BirthDetails } from '../../src/astro/chart';
import { YEAR_MS, currentDasha, vimshottari } from '../../src/astro/dasha';
import { matchMoons } from '../../src/astro/match';
import { findMuhurats } from '../../src/astro/muhurat';
import { computePanchang, rahuKaal, tithiAt } from '../../src/astro/panchang';
import { localTimeKind, zonedToUtc } from '../../src/astro/time';
import { forecast, saturnStatus } from '../../src/astro/transits';
import { manglik } from '../../src/astro/yogas';

export const DELHI = { name: 'Delhi', country: 'India', lat: 28.652, lon: 77.231, tz: 'Asia/Kolkata' };
const NEW_YORK = { name: 'New York', country: 'United States', lat: 40.714, lon: -74.006, tz: 'America/New_York' };

describe('time zones', () => {
  it('uses IST, wartime India time and US daylight saving', () => {
    expect(zonedToUtc('2000-01-01', '12:00', DELHI.tz)).toBe(Date.parse('2000-01-01T06:30:00Z'));
    expect(zonedToUtc('1943-06-01', '12:00', DELHI.tz)).toBe(Date.parse('1943-06-01T05:30:00Z'));
    expect(zonedToUtc('2024-07-01', '12:00', NEW_YORK.tz)).toBe(Date.parse('2024-07-01T16:00:00Z'));
  });

  it('handles clock times skipped or repeated by daylight saving', () => {
    expect(localTimeKind('2024-03-10', '02:30', NEW_YORK.tz)).toBe('skipped');
    expect(zonedToUtc('2024-03-10', '02:30', NEW_YORK.tz)).toBe(Date.parse('2024-03-10T07:30:00Z'));
    expect(localTimeKind('1995-10-29', '01:10', NEW_YORK.tz)).toBe('repeated');
    expect(zonedToUtc('1995-10-29', '01:10', NEW_YORK.tz)).toBe(Date.parse('1995-10-29T05:10:00Z'));
    expect(localTimeKind('1996-04-09', '14:20', DELHI.tz)).toBe('normal');
  });
});

describe('chart points', () => {
  it('computes sign, nakshatra, pada and navamsa at boundaries', () => {
    expect(describePoint(0)).toMatchObject({ sign: 0, nakshatra: 0, pada: 1, navamsaSign: 0 });
    expect(describePoint(30)).toMatchObject({ sign: 1, nakshatra: 2, pada: 2, navamsaSign: 9 });
    expect(describePoint(359.999)).toMatchObject({ sign: 11, nakshatra: 26, pada: 4, navamsaSign: 11 });
  });

  it('switches to the Moon chart when the birth time is unknown', () => {
    const birth: BirthDetails = { date: '1992-03-14', time: '', timeAccuracy: 'unknown', place: DELHI };
    const kundli = computeKundli(birth);
    expect(kundli.useMoonChart).toBe(true);
    expect(kundli.houseSign).toBe(kundli.planets.moon.sign);
    expect(kundli.planets.moon.house).toBe(1);
  });

  it('does not rule out Manglik when the lagna cannot be checked', () => {
    const result = manglik(computeKundli({ date: '1995-08-20', time: '', timeAccuracy: 'unknown', place: DELHI }));
    expect(result.fromLagna).toBeNull();
    expect(result.level).toBe('unknown');
  });
});

describe('vimshottari dasha', () => {
  const birth = Date.parse('1990-01-01T00:00:00Z');

  it('starts with the full Ketu period at 0° Aries', () => {
    const [first] = vimshottari(0, birth);
    expect(first.lord).toBe('ketu');
    expect(first.end - birth).toBeCloseTo(7 * YEAR_MS, -3);
  });

  it('keeps the balance of a period when born mid-nakshatra', () => {
    const [first, second] = vimshottari((360 / 27) * 1.5, birth);
    expect(first.lord).toBe('venus');
    expect((first.end - birth) / YEAR_MS).toBeCloseTo(10, 6);
    expect(second.lord).toBe('sun');
  });

  it('splits each period into antardashas that fill it exactly', () => {
    for (const maha of vimshottari(123.4, birth)) {
      expect(maha.antardashas[0].start).toBe(maha.start);
      expect(maha.antardashas.at(-1)!.end).toBeCloseTo(maha.end, -2);
    }
    expect(currentDasha(vimshottari(123.4, birth), birth + 20 * YEAR_MS)).not.toBeNull();
  });
});

describe('guna milan', () => {
  const moon = (longitude: number) => {
    const p = describePoint(longitude);
    return { moonLongitude: longitude, nakshatra: p.nakshatra, sign: p.sign };
  };

  it('scores identical Moons 28 with nadi dosha', () => {
    const result = matchMoons(moon(5), moon(5));
    expect(result.total).toBe(28);
    expect(result.nadiDosha).toBe(true);
    expect(result.kootas.map((k) => k.max).reduce((a, b) => a + b, 0)).toBe(36);
  });

  it('matches a hand-computed low score (Ashwini bride, Hasta groom)', () => {
    const result = matchMoons(moon(5), moon(165));
    expect(Object.fromEntries(result.kootas.map((k) => [k.key, k.score]))).toEqual({
      varna: 0, vashya: 1, tara: 1.5, yoni: 0, maitri: 0.5, gana: 6, bhakoot: 0, nadi: 0,
    });
    expect(result.total).toBe(9);
    expect(result.verdict).toBe('challenging');
    expect(result.bhakootDosha).toBe(true);
  });
});

describe('panchang', () => {
  it('finds Amavasya at sunrise on 21 October 2025 (Diwali)', () => {
    expect(computePanchang('2025-10-21', DELHI).tithi.index).toBe(29);
  });

  it('finds Purnima at sunrise on 3 March 2026 (Holika Dahan)', () => {
    expect(computePanchang('2026-03-03', DELHI).tithi.index).toBe(14);
  });

  it('moves the Sun into Capricorn at Makar Sankranti 2026', () => {
    expect(computePanchang('2026-01-14', DELHI).sunSign).toBe(8);
    expect(computePanchang('2026-01-15', DELHI).sunSign).toBe(9);
  });

  it('gives Delhi sunrise and Monday Rahu Kaal correctly', () => {
    const p = computePanchang('2026-12-21', DELHI);
    const ist = (utc: number) => new Date(utc + 5.5 * 3_600_000).toISOString().slice(11, 16);
    expect(ist(p.sunrise) >= '07:05' && ist(p.sunrise) <= '07:15').toBe(true);
    const slot = (p.sunset - p.sunrise) / 8;
    expect(p.rahuKaal.start).toBeCloseTo(p.sunrise + slot, -3);
    expect(p.tithi.endsAt).toBeGreaterThan(p.sunrise);
  });
});

describe('transits', () => {
  const kundli = computeKundli({ date: '1995-08-20', time: '06:45', timeAccuracy: 'exact', place: DELHI });

  it('produces bounded, deterministic daily scores with reasons', () => {
    const first = forecast(kundli, '2026-12-23', DELHI);
    expect(forecast(kundli, '2026-12-23', DELHI)).toEqual(first);
    for (const score of [first.overall, ...Object.values(first.areas)]) {
      expect(score).toBeGreaterThanOrEqual(20);
      expect(score).toBeLessThanOrEqual(96);
    }
    expect(first.factors.length).toBeGreaterThanOrEqual(5);
  });

  it('reports Sade Sati for a Pisces Moon while Saturn is in Pisces', () => {
    const status = saturnStatus(11, Date.parse('2026-12-23T00:00:00Z'));
    expect(status.phase).toBe('peak');
    expect(status.active).toBe(true);
    expect(status.sadeSati!.end - status.sadeSati!.start).toBeGreaterThan(6 * YEAR_MS);
  });

  it('lists muhurats on preferred weekdays, clear of Rahu Kaal and favourable throughout', () => {
    const days = findMuhurats('business', DELHI, '2027-01-01', 120, kundli);
    expect(days.some((d) => new Date(`${d.date}T12:00:00Z`).getUTCDay() === 5)).toBe(true);
    for (const day of days) {
      expect([1, 3, 4, 5]).toContain(new Date(`${day.date}T12:00:00Z`).getUTCDay());
      const rahu = rahuKaal(day.date, DELHI)!;
      expect(day.window.end <= rahu.start || day.window.start >= rahu.end, day.date).toBe(true);
      for (const at of [day.window.start, day.window.end]) {
        expect([3, 8, 13, 18, 23, 28, 29], day.date).not.toContain(tithiAt(at));
      }
    }
  });

  it('offers no muhurat where the Sun never rises', () => {
    const tromso = { name: 'Tromsø', country: 'Norway', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo' };
    expect(findMuhurats('business', tromso, '2026-12-01', 40)).toEqual([]);
    expect(rahuKaal('2026-12-25', tromso)).toBeNull();
  });

  it('keeps Saturn’s retrograde steps inside one seven-and-a-half-year Sade Sati, for every Moon sign', () => {
    for (let sign = 0; sign < 12; sign++) {
      const { sadeSati } = saturnStatus(sign, Date.parse('2026-12-25T00:00:00Z'));
      const years = (sadeSati!.end - sadeSati!.start) / YEAR_MS;
      expect(years, `Moon sign ${sign}`).toBeGreaterThan(6.5);
      expect(years, `Moon sign ${sign}`).toBeLessThan(9.5);
    }
  });

  it('keeps Sade Sati status in step with its phase at a sign change', () => {
    const status = saturnStatus(1, Date.parse('2027-06-05T00:00:00Z'));
    expect(status.phase).toBe('rising');
    expect(status.active).toBe(true);
    expect(status.sadeSati!.start).toBeLessThanOrEqual(Date.parse('2027-06-05T00:00:00Z'));
  });
});
