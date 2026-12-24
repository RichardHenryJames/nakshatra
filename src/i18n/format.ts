const locale = (lang: 'en' | 'hi') => (lang === 'hi' ? 'hi-IN' : 'en-IN');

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

export const formatTime = (utc: number, lang: 'en' | 'hi', timeZone: string) =>
  formatter(lang, timeZone, { hour: 'numeric', minute: '2-digit', hour12: true }).format(utc);

export const formatDate = (utc: number, lang: 'en' | 'hi', timeZone: string) =>
  formatter(lang, timeZone, { day: 'numeric', month: 'short', year: 'numeric' }).format(utc);

export const formatMonth = (utc: number, lang: 'en' | 'hi', timeZone: string) =>
  formatter(lang, timeZone, { month: 'short', year: 'numeric' }).format(utc);

export const formatDegree = (degree: number) => {
  const whole = Math.floor(degree);
  return `${whole}°${String(Math.floor((degree - whole) * 60)).padStart(2, '0')}′`;
};

export function formatWeekday(date: string, lang: 'en' | 'hi'): string {
  const [y, m, d] = date.split('-').map(Number);
  return formatter(lang, 'UTC', { weekday: 'short' }).format(Date.UTC(y, m - 1, d, 12));
}

/** Formats a calendar date (YYYY-MM-DD) without any time-zone shifting. */
export function formatCalendarDate(date: string, lang: 'en' | 'hi', style: 'long' | 'short' = 'long'): string {
  const [y, m, d] = date.split('-').map(Number);
  return formatter(lang, 'UTC', style === 'long'
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'short' }).format(Date.UTC(y, m - 1, d, 12));
}
