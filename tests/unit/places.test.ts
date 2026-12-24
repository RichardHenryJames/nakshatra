import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sameClock } from '../../src/astro/time';
import { buildIndex, largestCityIn, searchIndex } from '../../src/data/places';

const index = buildIndex(JSON.parse(readFileSync(new URL('../../public/data/places.json', import.meta.url), 'utf8')));
const first = (query: string) => searchIndex(index, query)[0];

describe('place search', () => {
  it('finds cities by prefix, ranked by population', () => {
    expect(first('mumb').name).toBe('Mumbai');
    expect(first('lond').country).toBe('United Kingdom');
  });

  it('finds old names and Hindi names', () => {
    expect(first('Bombay').name).toBe('Mumbai');
    expect(first('allahabad').name).toBe('Prayagraj');
    expect(first('दिल्ली').name).toBe('Delhi');
  });

  it('filters by region after a comma', () => {
    const result = first('Aurangabad, Bihar');
    expect(result.region).toBe('Bihar');
  });

  it('returns time zones and nothing for very short queries', () => {
    expect(first('Patna').tz).toBe('Asia/Kolkata');
    expect(searchIndex(index, 'a')).toEqual([]);
  });

  it('picks a current city for the phone’s time zone, including legacy zone names', () => {
    const now = Date.parse('2026-12-23T12:00:00Z');
    expect(sameClock('Asia/Calcutta', 'Asia/Kolkata', now)).toBe(true);
    expect(sameClock('Europe/London', 'Africa/Abidjan', now)).toBe(false);
    expect(largestCityIn(index, 'America/Los_Angeles', now)?.name).toBe('Los Angeles');
    expect(largestCityIn(index, 'Asia/Calcutta', now)?.tz).toBe('Asia/Kolkata');
  });
});
