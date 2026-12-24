import { zonedParts } from '../astro/time';

const locale = (lang: 'en' | 'hi') => (lang === 'hi' ? 'hi-IN' : 'en-IN');

/** Hindi short months carry a '॰' that reads like a typo, so they are written in full. */
const shortMonth = (lang: 'en' | 'hi') => (lang === 'hi' ? 'long' : 'short');

/** "सुबह 7:11", "दोपहर 1:38": Hindi names the part of the day instead of am/pm. */
export function hindiClock(hour: number, minute: number): string {
  const part = hour < 4 || hour >= 20 ? 'रात' : hour < 12 ? 'सुबह' : hour < 16 ? 'दोपहर' : 'शाम';
  // A no-break space keeps "दोपहर 2:27" on one line.
  return `${part}\u00a0${hour % 12 || 12}:${String(minute).padStart(2, '0')}`;
}

const cache = new Map<string, Intl.DateTimeFormat>();

function formatter(lang: 'en' | 'hi', timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${lang}|${timeZone}|${JSON.stringify(options)}`;
  let dtf = cache.get(key);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat(locale(lang), { ...options, timeZone });
    cache.set(key, dtf);
  }
  return dtf;
}

export const placeName = (place: { name: string; hindiName?: string }, lang: 'en' | 'hi') =>
  (lang === 'hi' && place.hindiName) || place.name;

/** A stored "HH:MM" for display: "दोपहर 2:20" in Hindi, unchanged in English. */
export function formatClock(time: string, lang: 'en' | 'hi'): string {
  if (lang === 'en') return time;
  const [hour, minute] = time.split(':').map(Number);
  return hindiClock(hour, minute);
}

export function formatTime(utc: number, lang: 'en' | 'hi', timeZone: string): string {
  if (lang === 'en') return formatter(lang, timeZone, { hour: 'numeric', minute: '2-digit', hour12: true }).format(utc);
  const { hour, minute } = zonedParts(utc, timeZone);
  return hindiClock(hour, minute);
}

export const formatDate = (utc: number, lang: 'en' | 'hi', timeZone: string) =>
  formatter(lang, timeZone, { day: 'numeric', month: shortMonth(lang), year: 'numeric' }).format(utc);

export const formatMonth = (utc: number, lang: 'en' | 'hi', timeZone: string) =>
  formatter(lang, timeZone, { month: shortMonth(lang), year: 'numeric' }).format(utc);

export const formatDegree = (degree: number) => {
  const whole = Math.floor(degree);
  return `${whole}°${String(Math.floor((degree - whole) * 60)).padStart(2, '0')}′`;
};

/** A calendar month as its own heading: "December 2026". */
export function formatMonthName(date: string, lang: 'en' | 'hi'): string {
  const [y, m] = date.split('-').map(Number);
  return formatter(lang, 'UTC', { month: 'long', year: 'numeric' }).format(Date.UTC(y, m - 1, 15));
}

export function formatWeekday(date: string, lang: 'en' | 'hi'): string {
  const [y, m, d] = date.split('-').map(Number);
  return formatter(lang, 'UTC', { weekday: 'short' }).format(Date.UTC(y, m - 1, d, 12));
}

/** Formats a calendar date (YYYY-MM-DD) without any time-zone shifting. */
export function formatCalendarDate(date: string, lang: 'en' | 'hi', style: 'long' | 'short' = 'long'): string {
  const [y, m, d] = date.split('-').map(Number);
  return formatter(lang, 'UTC', style === 'long'
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: shortMonth(lang) }).format(Date.UTC(y, m - 1, d, 12));
}
