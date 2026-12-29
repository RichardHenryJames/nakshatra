import { deviceTimeZone, sameClock } from '../astro/time';
import { largestCityIn, preloadPlaces } from '../data/places';
import type { Profile } from './model';
import { useStore } from './store';

export const newProfile = (details: Omit<Profile, 'id'>): Profile => ({ ...details, id: crypto.randomUUID() });

/** Saves the person's own birth details and, if they live elsewhere, picks their current city for daily timings. */
export function useAddOwnProfile() {
  const { data, dispatch } = useStore();
  return (details: Omit<Profile, 'id'>) => {
    dispatch({ type: 'addProfile', profile: newProfile(details), activate: true });
    if (data.settings.currentPlace) return;
    // Someone living abroad gets timings for where their phone is, not their birth city.
    const zone = deviceTimeZone();
    if (sameClock(zone, details.place.tz, Date.now())) return;
    void preloadPlaces().then((index) => {
      const city = largestCityIn(index, zone, Date.now());
      if (city) dispatch({ type: 'settings', patch: { currentPlace: city } });
    }).catch(() => {});
  };
}
