import { describe, expect, it } from 'vitest';
import { nameNumber, numerology, reduceNumber } from '../../src/astro/numerology';
import { nightChoghadiya } from '../../src/astro/panchang';
import { moonPhase, nextFullMoon, skyEvents, type SkyEvent } from '../../src/astro/sky';
import { dailyCard, drawCards, MAJOR_ARCANA } from '../../src/astro/tarot';
import { zonedDate, zonedToUtc } from '../../src/astro/time';
import { horas, timingsAt } from '../../src/astro/timing';
import { renderScale, textureTier } from '../../src/intro/scene';

const PATNA = { name: 'Patna', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const HOUR = 3_600_000;

describe('sky events', () => {
  const events = skyEvents(Date.UTC(2025, 0, 1), 850);
  const first = (match: (e: SkyEvent) => boolean) => {
    const found = events.find(match);
    return found && zonedDate(found.at, 'Asia/Kolkata');
  };

  // Published Lahiri transit dates (IST); within a day, since almanacs differ by hours.
  it.each([
    ['Saturn into Pisces', 'saturn', 'ingress', 11, '2025-03-29'],
    ['Jupiter into Gemini', 'jupiter', 'ingress', 2, '2025-05-14'],
    ['Jupiter into Cancer', 'jupiter', 'ingress', 3, '2025-10-18'],
  ] as const)('%s', (_, planet, type, sign, date) => {
    const when = first((e) => e.planet === planet && e.type === type && e.sign === sign)!;
    expect(Math.abs(Date.parse(when) - Date.parse(date))).toBeLessThanOrEqual(24 * HOUR);
  });

  it('finds Mercury retrograde in February 2027', () => {
    const when = first((e) => e.planet === 'mercury' && e.type === 'retrograde' && e.at > Date.UTC(2027, 0, 1))!;
    expect(when.slice(0, 7)).toBe('2027-02');
  });

  it('lists events in time order', () => {
    expect(events.every((e, i) => i === 0 || events[i - 1].at <= e.at)).toBe(true);
    expect(events.some((e) => e.type === 'direct')).toBe(true);
  });
});

describe('moon phase', () => {
  it('knows the April 2024 eclipse new moon and the March 2025 eclipse full moon', () => {
    expect(moonPhase(Date.UTC(2024, 3, 8, 18, 20))).toMatchObject({ key: 'new', illumination: 0 });
    expect(moonPhase(Date.UTC(2025, 2, 14, 6, 55))).toMatchObject({ key: 'full', illumination: 100 });
  });

  it('jumps to the next full moon rather than the previous one', () => {
    const next = nextFullMoon(Date.UTC(2025, 2, 1));
    expect(next).not.toBeNull();
    expect(zonedDate(next!, 'Asia/Kolkata')).toBe('2025-03-14');
    expect(moonPhase(next!).angle).toBeCloseTo(180, 3);
  });
});

describe('timings', () => {
  it('runs the night choghadiya in its traditional order', () => {
    const names = (day: number) => nightChoghadiya(day, 0, 8).map((c) => c.name);
    expect(names(0)).toEqual(['shubh', 'amrit', 'char', 'rog', 'kaal', 'labh', 'udveg', 'shubh']);
    expect(names(4)[0]).toBe('amrit');
    expect(names(6)[0]).toBe('labh');
  });

  it('rules the hours in Chaldean order from the weekday lord', () => {
    const sunday = horas(0, 0, 12 * HOUR, 24 * HOUR);
    expect([sunday[0].lord, sunday[1].lord, sunday[12].lord]).toEqual(['sun', 'venus', 'jupiter']);
    // The 25th hour starts the next weekday, whose lord is the Moon.
    expect(horas(1, 0, 12 * HOUR, 24 * HOUR)[0].lord).toBe('moon');
  });

  it('treats the small hours as the previous Vedic day', () => {
    // 03:00 on Monday 21 December 2026 still belongs to Sunday night.
    const now = zonedToUtc('2026-12-21', '03:00', PATNA.tz);
    const t = timingsAt(now, PATNA);
    expect(t.hora.start).toBeLessThanOrEqual(now);
    expect(t.hora.end).toBeGreaterThan(now);
    expect(t.choghadiya.start).toBeLessThanOrEqual(now);
    // The Rahu Kaal shown is Monday's, which is still to come.
    expect(zonedDate(t.rahu!.start, PATNA.tz)).toBe('2026-12-21');
    expect(t.rahuActive).toBe(false);
  });

  it('does not claim a Rahu Kaal during polar night', () => {
    const alta = { name: 'Longyearbyen', country: 'Norway', lat: 78.22, lon: 15.65, tz: 'Arctic/Longyearbyen' };
    const t = timingsAt(zonedToUtc('2026-12-21', '12:00', alta.tz), alta);
    expect(t).toMatchObject({ rahu: null, rahuActive: false, observed: false });
  });
});

describe('numerology', () => {
  it('reduces digits but keeps master numbers', () => {
    expect([reduceNumber(38), reduceNumber(29), reduceNumber(33), reduceNumber(29, false)]).toEqual([11, 11, 33, 2]);
  });

  it('reads name and date', () => {
    expect(numerology('Asha', '1996-04-09', 2026)).toEqual({ lifePath: 2, birthday: 9, destiny: 11, personalYear: 5 });
    expect(nameNumber('Zoë Brontë')).toBe(nameNumber('Zoe Bronte'));
    expect(nameNumber('Søren Łukasz')).toBe(nameNumber('Soren Lukasz'));
    expect(nameNumber('आशा Sharma')).toBeNull();
    expect(nameNumber('Ʒed')).toBeNull();
  });
});

describe('screen resolution', () => {
  it('gives a 4K desktop the 8K maps and draws at its full resolution', () => {
    expect(textureTier({ pixels: 3840, memory: 8, desktop: true }, 16384)).toBe('8k');
    expect(renderScale(1920, 1080, 2)).toBeCloseTo(2, 1);
    expect(renderScale(3840, 2160, 1)).toBe(1);
  });

  it('keeps phones sharp without overloading them', () => {
    expect(textureTier({ pixels: 2532, memory: 8, desktop: false }, 8192)).toBe('4k');
    expect(renderScale(390, 844, 3)).toBe(2.5);
    expect(textureTier({ pixels: 1600, memory: 2, desktop: false }, 4096)).toBe('2k');
  });
});

describe('tarot', () => {
  it('keeps one card per person per day and draws without repeats', () => {
    const today = dailyCard('p1', '2026-12-23');
    expect(dailyCard('p1', '2026-12-23')).toBe(today);
    const week = new Set(Array.from({ length: 7 }, (_, i) => dailyCard('p1', `2026-12-${10 + i}`)));
    expect(week.size).toBeGreaterThan(3);
    for (let i = 0; i < 50; i++) {
      const cards = drawCards(3);
      expect(new Set(cards).size).toBe(3);
      expect(cards.every((c) => c >= 0 && c < MAJOR_ARCANA)).toBe(true);
    }
  });
});
