import { describe, expect, it } from 'vitest';
import { runJob } from '../../src/astro/jobs';
import { addDays } from '../../src/astro/time';
import { upcomingOccasions, vratReminder } from '../../src/platform/occasions';
import { rashifalLink, readRashifalLink } from '../../src/platform/rashifalLink';
import { defaultData, parseData } from '../../src/state/model';

const PATNA = { name: 'Patna', country: 'IN', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };

describe('rashi links and settings', () => {
  it('shares only the picked sign and exact date, including leap day', () => {
    const url = new URL(rashifalLink('https://example.test', 0, '2028-02-29'));
    expect(url.hash).toBe('#/rashifal?sign=0&date=2028-02-29');
    expect(readRashifalLink(url.hash)).toEqual({ sign: 0, date: '2028-02-29' });
  });

  it.each(['sign=12&date=2028-02-29', 'sign=0&date=2027-02-29', 'date=2027-01-01'])('ignores a malformed link: %s', (query) => {
    expect(readRashifalLink(`#/rashifal?${query}`)).toBeNull();
  });

  it('restores a guest’s saved rashi without a profile and rejects out-of-range values', () => {
    const guest = defaultData('en');
    expect(parseData(JSON.stringify({ ...guest, settings: { ...guest.settings, savedRashi: 0 } }), 'en').settings.savedRashi).toBe(0);
    expect(parseData(JSON.stringify({ ...guest, settings: { ...guest.settings, savedRashi: -1 } }), 'en').settings.savedRashi).toBeUndefined();
  });
});

describe('daily widgets and individual reminders', () => {
  it('keeps offline widget dates in local calendar order and includes the upcoming vrat', () => {
    const entries = runJob({ type: 'daily-widget', from: '2026-12-29', place: PATNA, natal: { sign: 8, nakshatra: null } });
    expect(entries.every((entry, index) => entry.date === addDays('2026-12-29', index))).toBe(true);
    expect(entries.find((entry) => entry.date === '2027-01-01')).toMatchObject({
      reading: { date: '2027-01-01' }, timings: { rahu: { start: expect.any(Number) } }, nextVrat: { date: expect.any(String) },
    });
  });

  it('schedules a chosen vrat at 8 am in its city and does not reschedule an expired alert', () => {
    const first = vratReminder({ date: '2027-01-03', id: 'ekadashi', shukla: false, month: 9, adhik: false }, PATNA, 'en');
    const next = { ...first, key: 'next', at: first.at + 86_400_000 };
    expect(new Date(first.at).toISOString()).toBe('2027-01-03T02:30:00.000Z');
    expect(upcomingOccasions([next, first], first.at)).toEqual([next]);
  });
});
