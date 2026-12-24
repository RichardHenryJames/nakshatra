/** Long astronomy searches, run off the main thread so scrolling and taps never stall. */
import type { Kundli, Place } from './chart';
import { hinduCalendar, type CalendarEvent } from './festivals';
import { findMuhurats, type Activity, type MuhuratDay } from './muhurat';
import { skyEvents, type SkyEvent } from './sky';

export type Job =
  | { type: 'sky'; from: number; days: number }
  | { type: 'muhurat'; activity: Activity; place: Place; from: string; days: number; kundli?: Kundli }
  | { type: 'calendar'; place: Place; from: string; to: string };

export type JobResult<J extends Job> = J extends { type: 'sky' } ? SkyEvent[] : J extends { type: 'calendar' } ? CalendarEvent[] : MuhuratDay[];

export function runJob(job: Job): SkyEvent[] | MuhuratDay[] | CalendarEvent[] {
  switch (job.type) {
    case 'sky': return skyEvents(job.from, job.days);
    case 'calendar': return hinduCalendar(job.from, job.to, job.place);
    default: return findMuhurats(job.activity, job.place, job.from, job.days, job.kundli);
  }
}
