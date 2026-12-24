/** Long astronomy searches, run off the main thread so scrolling and taps never stall. */
import type { Kundli, Place } from './chart';
import { findMuhurats, type Activity, type MuhuratDay } from './muhurat';
import { skyEvents, type SkyEvent } from './sky';

export type Job =
  | { type: 'sky'; from: number; days: number }
  | { type: 'muhurat'; activity: Activity; place: Place; from: string; days: number; kundli?: Kundli };

export type JobResult<J extends Job> = J extends { type: 'sky' } ? SkyEvent[] : MuhuratDay[];

export function runJob(job: Job): SkyEvent[] | MuhuratDay[] {
  return job.type === 'sky'
    ? skyEvents(job.from, job.days)
    : findMuhurats(job.activity, job.place, job.from, job.days, job.kundli);
}
