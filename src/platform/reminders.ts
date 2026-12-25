import { inBackground } from '../astro/background';
import type { Place } from '../astro/chart';
import { rahuKaal } from '../astro/panchang';
import { addDays, zonedDate } from '../astro/time';
import { forecast } from '../astro/transits';
import { contentEn } from '../content/en';
import { describeEvent } from '../content/festivals';
import { contentHi } from '../content/hi';
import { uiEn } from '../i18n/en';
import { formatTime } from '../i18n/format';
import { uiHi } from '../i18n/hi';
import { moonReading, taraNote } from '../oracle/factors';
import type { Profile, Settings } from '../state/model';
import { kundliOf } from '../state/store';
import { replaceReminders, type Reminder } from './native';

export const REMINDER_DAYS = 60;

type ReminderSettings = Pick<Settings, 'reminder' | 'lang'>;

export async function buildReminders(profile: Profile, settings: ReminderSettings, place: Place, now: number): Promise<Reminder[]> {
  if (!settings.reminder.enabled) return [];
  const t = settings.lang === 'hi' ? uiHi : uiEn;
  const content = settings.lang === 'hi' ? contentHi : contentEn;
  const [hour, minute] = settings.reminder.time.split(':').map(Number);
  const kundli = kundliOf(profile);
  const reminders: Reminder[] = [];
  const today = zonedDate(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
  // Fasts and festivals lead the note on their day.
  const calendar = await inBackground({ type: 'calendar', place, from: today, to: addDays(today, REMINDER_DAYS) });

  for (let i = 0; reminders.length < REMINDER_DAYS && i <= REMINDER_DAYS; i++) {
    // Yield between batches so building two months of notes never freezes the screen.
    if (i % 10 === 9) await new Promise((resolve) => setTimeout(resolve));
    const date = addDays(today, i);
    const [y, m, d] = date.split('-').map(Number);
    // Notifications fire at the chosen time on the phone's own clock.
    const at = new Date(y, m - 1, d, hour, minute);
    if (at.getTime() <= now) continue;
    const day = forecast(kundli, date, place);
    const headline = moonReading(content, day);
    const rahu = rahuKaal(date, place);
    const rahuText = rahu
      ? `${t.notification.rahu}: ${formatTime(rahu.start, settings.lang, place.tz)}–${formatTime(rahu.end, settings.lang, place.tz)}`
      : '';
    const special = calendar.filter((e) => e.date === date).map((e) => describeEvent(e, settings.lang).name).join(' · ');
    reminders.push({
      id: 1000 + i,
      at,
      title: t.notification.title(day.overall),
      body: [special, headline.title, rahuText].filter(Boolean).join(' · '),
      details: [special, headline.text, rahuText, taraNote(day, content)].filter(Boolean).join('\n'),
    });
  }
  // Opening the app schedules the next two months, so the last note invites the user back.
  const last = reminders.at(-1);
  if (last) Object.assign(last, { body: t.notification.refresh, details: undefined });
  return reminders;
}

let latestRun = 0;
let queue: Promise<void> = Promise.resolve();

/** Replaces scheduled reminders; with no target (all data deleted) it only cancels them. */
export function syncReminders(target: { profile: Profile; place: Place } | null, settings: ReminderSettings): Promise<void> {
  const run = ++latestRun;
  const t = settings.lang === 'hi' ? uiHi : uiEn;
  // Runs are serialised and superseded ones skipped, so an older schedule can never override a newer choice.
  queue = queue.then(async () => {
    if (run !== latestRun) return;
    const reminders = target ? await buildReminders(target.profile, settings, target.place, Date.now()) : [];
    if (run === latestRun) await replaceReminders(reminders, t.notification.channel);
  }).catch((error: unknown) => console.warn(error));
  return queue;
}
