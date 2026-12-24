const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let dtf = formatters.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    formatters.set(timeZone, dtf);
  }
  return dtf;
}

interface ZonedParts { year: number; month: number; day: number; hour: number; minute: number; second: number }

export function zonedParts(utc: number, timeZone: string): ZonedParts {
  const parts: Record<string, number> = {};
  for (const p of formatter(timeZone).formatToParts(utc)) {
    if (p.type !== 'literal') parts[p.type] = Number(p.value);
  }
  return parts as unknown as ZonedParts;
}

/** Offset of the zone from UTC at the given instant, including historical (LMT) offsets. */
export function zoneOffsetMs(utc: number, timeZone: string): number {
  const p = zonedParts(utc, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(utc / 1000) * 1000;
}

/** True when two zones keep the same clock all year, so aliases like Asia/Calcutta match Asia/Kolkata. */
export function sameClock(a: string, b: string, at: number): boolean {
  return [at, at + 182 * 86_400_000].every((t) => zoneOffsetMs(t, a) === zoneOffsetMs(t, b));
}

export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Converts a wall-clock date (YYYY-MM-DD) and time (HH:MM) in a zone to a UTC timestamp. */
export function zonedToUtc(date: string, time: string, timeZone: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const local = Date.UTC(y, m - 1, d, hh, mm);
  const first = local - zoneOffsetMs(local, timeZone);
  const second = local - zoneOffsetMs(first, timeZone);
  const shown = zonedParts(second, timeZone);
  // A time skipped by daylight saving moves forward past the gap.
  return shown.hour === hh && shown.minute === mm ? second : Math.max(first, second);
}

/** Whether a wall-clock time was skipped or happened twice because of a clock change. */
export function localTimeKind(date: string, time: string, timeZone: string): 'normal' | 'repeated' | 'skipped' {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const local = Date.UTC(y, m - 1, d, hh, mm);
  const offsets = new Set([local - 86_400_000, local + 86_400_000].map((t) => zoneOffsetMs(t, timeZone)));
  const matches = [...offsets].filter((offset) => {
    const shown = zonedParts(local - offset, timeZone);
    return shown.day === d && shown.hour === hh && shown.minute === mm;
  });
  return matches.length === 0 ? 'skipped' : matches.length > 1 ? 'repeated' : 'normal';
}

const pad = (n: number) => String(n).padStart(2, '0');

export function zonedDate(utc: number, timeZone: string): string {
  const p = zonedParts(utc, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export function weekday(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
