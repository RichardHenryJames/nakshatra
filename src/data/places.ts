import type { Place } from '../astro/chart';
import { sameClock } from '../astro/time';

type Row = [string, number, string, number, number, number, string?, string?];

interface PlacesFile {
  countries: Record<string, string>;
  regions: string[];
  zones: string[];
  cities: Row[];
}

interface Index {
  file: PlacesFile;
  keys: string[][];
}

let loading: Promise<Index> | null = null;

export const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

export function buildIndex(file: PlacesFile): Index {
  const keys = file.cities.map((row) => [row[0], ...(row[6] ? [row[6]] : []), ...(row[7]?.split(',') ?? [])]
    .map(normalize));
  return { file, keys };
}

async function load(): Promise<Index> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/places.json`);
  if (!response.ok) throw new Error(`Could not load places (${response.status})`);
  return buildIndex(await response.json() as PlacesFile);
}

export function preloadPlaces(): Promise<Index> {
  loading ??= load().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

function toPlace({ file }: Index, row: Row): Place {
  const [name, region, country, lat, lon, zone, hindiName] = row;
  return {
    name,
    region: file.regions[region] || undefined,
    country: file.countries[country] ?? country,
    lat,
    lon,
    tz: file.zones[zone],
    hindiName: hindiName || undefined,
  };
}

/**
 * Prefix search; cities are stored by population, so the first matches are the largest.
 * A query such as "Aurangabad Bihar" also filters by region or country.
 */
export function searchIndex(index: Index, query: string, limit = 8): Place[] {
  const [head, ...qualifiers] = query.split(',').map(normalize);
  if (!head || head.length < 2) return [];
  const exact: Place[] = [];
  const prefix: Place[] = [];
  const contains: Place[] = [];
  const matchesQualifier = (row: Row) => {
    const context = normalize(`${index.file.regions[row[1]]} ${index.file.countries[row[2]] ?? ''}`);
    return qualifiers.every((q) => !q || context.includes(q));
  };

  for (let i = 0; i < index.keys.length && exact.length + prefix.length < limit * 3; i++) {
    const row = index.file.cities[i];
    const keys = index.keys[i];
    if (keys.some((k) => k === head)) {
      if (matchesQualifier(row)) exact.push(toPlace(index, row));
    } else if (keys.some((k) => k.startsWith(head))) {
      if (matchesQualifier(row)) prefix.push(toPlace(index, row));
    } else if (contains.length < limit && head.length >= 4 && keys.some((k) => k.includes(` ${head}`))) {
      if (matchesQualifier(row)) contains.push(toPlace(index, row));
    }
  }
  return [...exact, ...prefix, ...contains].slice(0, limit);
}

/** The most populous city keeping the same clock as a time zone, preferring an exact zone match. */
export function largestCityIn(index: Index, timeZone: string, at: number): Place | undefined {
  const { zones, cities } = index.file;
  const exact = zones.indexOf(timeZone);
  const matching = exact >= 0 ? new Set([exact]) : new Set(zones.flatMap((z, i) => (sameClock(z, timeZone, at) ? [i] : [])));
  const row = cities.find((c) => matching.has(c[5]));
  return row && toPlace(index, row);
}

export async function searchPlaces(query: string, limit = 8): Promise<Place[]> {
  return searchIndex(await preloadPlaces(), query, limit);
}
