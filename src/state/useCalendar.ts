import { useEffect, useState } from 'react';
import { inBackground } from '../astro/background';
import type { Place } from '../astro/chart';
import type { CalendarEvent } from '../astro/festivals';

/** Festivals and fasts between two dates, worked out off the main thread; null while that runs. */
export function useCalendar(place: Place, from: string, to: string): CalendarEvent[] | null {
  const key = `${from}|${to}|${place.lat},${place.lon}|${place.tz}`;
  const [result, setResult] = useState<{ key: string; events: CalendarEvent[] } | null>(null);
  useEffect(() => {
    let cancelled = false;
    void inBackground({ type: 'calendar', place, from, to }).then((events) => !cancelled && setResult({ key, events }));
    return () => {
      cancelled = true;
    };
  }, [key, place, from, to]);
  return result?.key === key ? result.events : null;
}
