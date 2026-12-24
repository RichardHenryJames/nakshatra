import { intent, justUpdated } from '../platform/intent';
import type { AppData } from '../state/model';
import { currentPlaceOf } from '../state/store';
import type { Viewpoint } from './scene';

/** Dispatched by Settings to play the full opening again. */
export const REPLAY_EVENT = 'nakshatra:opening';

/** Which opening to play at launch, if any. */
export function openingMode(data: AppData): 'full' | 'short' | null {
  const { opening, openingChosen, introSeen } = data.settings;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  // A device with animations turned off is respected until the person asks for the flight in Settings.
  const reduced = !openingChosen && opening !== 'full' && prefersReducedMotion();
  if (opening === 'off' || saveData || reduced || justUpdated) return null;
  // Someone arriving from a search came for something specific, so keep the first flight short.
  return (!introSeen && !intent.fromSearch) || opening === 'full' ? 'full' : 'short';
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The camera lands on the user's city, or for newcomers on the middle of their time zone. */
export function openingHome(data: AppData): Viewpoint {
  const profile = data.profiles.find((p) => p.id === data.activeProfileId) ?? data.profiles[0];
  if (profile) {
    const { lat, lon } = currentPlaceOf(data, profile);
    return { lat, lon };
  }
  return { lat: 22, lon: -new Date().getTimezoneOffset() / 4 };
}
