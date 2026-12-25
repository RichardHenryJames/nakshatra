import { describe, expect, it } from 'vitest';
import { TOPIC_CONFIG } from '../../api/src/lib/topics.mjs';
import { computeKundli } from '../../src/astro/chart';
import { signChanges, timeline } from '../../src/astro/timeline';

const place = { name: 'Patna', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const NOW = Date.parse('2026-12-25T06:00:00Z');
const DAY = 86_400_000;

describe('timeline', () => {
  it('covers the year from today without gaps, with one strongest stretch', () => {
    for (const [date, time] of [['1996-04-09', '14:20'], ['2001-08-15', '06:45'], ['1985-11-02', '23:10']]) {
      for (const timeAccuracy of ['exact', 'unknown'] as const) {
        const kundli = computeKundli({ date, time, timeAccuracy, place });
        for (const focus of [TOPIC_CONFIG.career, TOPIC_CONFIG.marriage, null]) {
          const phases = timeline(kundli, focus, NOW);
          expect(phases[0].start).toBe(NOW);
          phases.slice(1, -1).forEach((p, i) => expect(p.start).toBe(phases[i].end));
          expect(phases.at(-1)!.end).toBeLessThanOrEqual(NOW + 366 * DAY);
          expect(phases.filter((p) => p.best)).toHaveLength(1);
          expect(phases.length).toBeLessThanOrEqual(8);
        }
      }
    }
  });

  it('finds when Jupiter next changes sign, including its step back while retrograde', () => {
    const jupiter = signChanges(NOW).filter((c) => c.planet === 'jupiter');
    // Jupiter leaves Leo back into Cancer in January 2027, returns in June and reaches Virgo in November.
    expect(jupiter.map((c) => [c.sign, new Date(c.at).toISOString().slice(0, 7)])).toEqual([[3, '2027-01'], [4, '2027-06'], [5, '2027-11']]);
  });
});
