/** Long astronomy searches, run off the main thread so scrolling and taps never stall. */
import type { Kundli, Place } from './chart';
import { dailyTimings, isVrat } from './daily';
import { hinduCalendar, type CalendarEvent } from './festivals';
import { findMuhurats, type Activity, type MuhuratDay } from './muhurat';
import { skyEvents, type SkyEvent } from './sky';
import { addDays } from './time';
import { forecastFor, type DayForecast } from './transits';

export const WIDGET_DAYS = 30;

interface WidgetDay {
  date: string;
  reading: DayForecast;
  timings: ReturnType<typeof dailyTimings> | null;
  nextVrat?: CalendarEvent;
}

interface WidgetJob {
  type: 'daily-widget';
  from: string;
  natal: { sign: number; nakshatra: number | null };
  place: Place;
}

export type Job =
  | { type: 'sky'; from: number; days: number }
  | { type: 'muhurat'; activity: Activity; place: Place; from: string; days: number; kundli?: Kundli }
  | { type: 'calendar'; place: Place; from: string; to: string }
  | WidgetJob;

export type JobResult<J extends Job> = J extends WidgetJob ? WidgetDay[]
  : J extends { type: 'sky' } ? SkyEvent[] : J extends { type: 'calendar' } ? CalendarEvent[] : MuhuratDay[];

function widgetDays({ from, place, natal }: WidgetJob): WidgetDay[] {
  const vrats = place.name ? hinduCalendar(from, addDays(from, WIDGET_DAYS + 30), place).filter(isVrat) : [];
  return Array.from({ length: WIDGET_DAYS }, (_, index) => {
    const date = addDays(from, index);
    return {
      date,
      reading: forecastFor(natal, date, place),
      timings: place.name ? dailyTimings(date, place) : null,
      nextVrat: vrats.find((event) => event.date >= date),
    };
  });
}

export function runJob<J extends Job>(job: J): JobResult<J>;
export function runJob(job: Job): SkyEvent[] | MuhuratDay[] | CalendarEvent[] | WidgetDay[] {
  switch (job.type) {
    case 'sky': return skyEvents(job.from, job.days);
    case 'calendar': return hinduCalendar(job.from, job.to, job.place);
    case 'daily-widget': return widgetDays(job);
    default: return findMuhurats(job.activity, job.place, job.from, job.days, job.kundli);
  }
}
