import type { Place } from '../astro/chart';
import type { CalendarEvent } from '../astro/festivals';
import type { Interval } from '../astro/panchang';
import { zonedToUtc } from '../astro/time';
import { describeEvent } from '../content/festivals';
import { uiEn } from '../i18n/en';
import { formatTime, placeName } from '../i18n/format';
import { uiHi } from '../i18n/hi';
import type { Lang } from '../oracle/engine';
import { MAX_OCCASION_REMINDERS, type OccasionReminder } from '../state/model';
import { OCCASION_ID, replaceReminders } from './native';

const cityKey = ({ lat, lon, tz }: Place) => `${lat},${lon},${tz}`;

export function vratReminder(event: CalendarEvent, place: Place, lang: Lang): OccasionReminder {
  const { name } = describeEvent(event, lang);
  const { daily } = lang === 'hi' ? uiHi : uiEn;
  return {
    key: `${event.date}|${event.id}|${cityKey(place)}`,
    at: zonedToUtc(event.date, '08:00', place.tz),
    title: name,
    body: daily.vratAlert(name, placeName(place, lang)),
  };
}

export function timingReminder(date: string, rahu: Interval, place: Place, lang: Lang): OccasionReminder {
  const t = lang === 'hi' ? uiHi : uiEn;
  return {
    key: `${date}|rahu|${cityKey(place)}`,
    at: rahu.start,
    title: t.today.rahu,
    body: t.daily.timingAlert(placeName(place, lang),
      `${formatTime(rahu.start, lang, place.tz)}–${formatTime(rahu.end, lang, place.tz)}`),
  };
}

export function upcomingOccasions(items: readonly OccasionReminder[] | undefined, now: number): OccasionReminder[] {
  return (items ?? []).filter((item) => item.at > now).sort((a, b) => a.at - b.at).slice(0, MAX_OCCASION_REMINDERS);
}

let queue: Promise<void> = Promise.resolve();

export function syncOccasions(items: readonly OccasionReminder[] | undefined, label: string): Promise<void> {
  const sync = () => replaceReminders(upcomingOccasions(items, Date.now()).map((item, index) => ({
    id: OCCASION_ID + index,
    at: new Date(item.at),
    title: item.title,
    body: item.body,
  })), label, 'occasion');
  const next = queue.then(sync, sync);
  queue = next;
  return next;
}
