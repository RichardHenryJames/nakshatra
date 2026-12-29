import { isRashi } from '../astro/daily';

export function isReadingDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > '2100-12-31') return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readRashifalLink(hash: string): { sign: number; date: string } | null {
  const [route, search] = hash.split('?');
  if (route !== '#/rashifal') return null;
  const params = new URLSearchParams(search);
  const sign = params.get('sign');
  const date = params.get('date');
  if (sign === null || !/^(?:[0-9]|1[01])$/.test(sign) || !isRashi(Number(sign)) || !date || !isReadingDate(date)) return null;
  return { sign: Number(sign), date };
}

export const rashifalLink = (origin: string, sign: number, date: string): string =>
  `${origin}/#/rashifal?${new URLSearchParams({ sign: String(sign), date })}`;
