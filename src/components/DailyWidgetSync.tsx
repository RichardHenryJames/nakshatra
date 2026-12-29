import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useMemo, useState } from 'react';
import { inBackground } from '../astro/background';
import { deviceReadingPlace } from '../astro/daily';
import { deviceTimeZone, zonedDate } from '../astro/time';
import { describeEvent } from '../content/festivals';
import { formatCalendarDate, formatTime } from '../i18n/format';
import { moonReading } from '../oracle/factors';
import { currentPlaceOf, kundliOf, useActiveProfile, useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

interface WidgetDay { heading: string; headline: string; timings: string; next: string }
interface WidgetSnapshot {
  key: string;
  zone: string;
  label: string;
  fallback: string;
  days: Record<string, WidgetDay>;
}

const widgetUrl = 'nakshatra://daily-widget';
const widget = registerPlugin<{
  status(): Promise<{ installed: boolean; key?: string }>;
  save(args: { snapshot: WidgetSnapshot }): Promise<void>;
}>('DailyWidget');

export function DailyWidgetSync() {
  return Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DailyWidget') ? <Sync /> : null;
}

function Sync() {
  const { data } = useStore();
  const profile = useActiveProfile();
  const { t, content, names, lang } = useI18n();
  const [wake, setWake] = useState(0);
  const zone = deviceTimeZone();
  const clock = useMemo(() => deviceReadingPlace(zone), [zone]);
  const place = (profile ? currentPlaceOf(data, profile) : data.settings.currentPlace) ?? clock;
  const moon = profile && kundliOf(profile).planets.moon;
  const sign = moon?.sign ?? data.settings.savedRashi;
  const nakshatra = moon?.nakshatra ?? null;
  const date = zonedDate(useNow(), place.tz);
  const label = t.rashifal.title.today;
  const fallback = sign === undefined ? t.daily.widgetChoose : t.daily.widgetRefresh;

  useEffect(() => {
    const open = ({ url }: { url: string }) => {
      if (url === widgetUrl) location.hash = '#/rashifal';
    };
    const urlListener = CapacitorApp.addListener('appUrlOpen', open);
    const activeListener = CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) setWake((value) => value + 1);
    });
    void CapacitorApp.getLaunchUrl().then((launch) => launch && open(launch)).catch((error: unknown) =>
      console.warn('Could not read the widget launch URL', error));
    return () => {
      void urlListener.then((listener) => listener.remove());
      void activeListener.then((listener) => listener.remove());
    };
  }, []);

  useEffect(() => {
    let active = true;
    const key = JSON.stringify([__APP_VERSION__, date, lang, sign, nakshatra, place.tz, place.lat, place.lon]);
    const update = async () => {
      const state = await widget.status();
      if (!active || !state.installed || state.key === key) return;
      const days: Record<string, WidgetDay> = {};
      if (sign !== undefined) {
        const entries = await inBackground({ type: 'daily-widget', from: date, place, natal: { sign, nakshatra } });
        if (!active) return;
        const time = (utc: number) => formatTime(utc, lang, place.tz);
        for (const entry of entries) {
          const { timings, nextVrat } = entry;
          days[entry.date] = {
            heading: `${t.rashifal.name(names.rashis[sign])} · ${formatCalendarDate(entry.date, lang, 'short')}`,
            headline: moonReading(content, entry.reading).title,
            timings: [timings?.tithi == null ? '' : names.tithis[timings.tithi],
              timings?.rahu ? `${t.today.rahu} ${time(timings.rahu.start)}–${time(timings.rahu.end)}` : ''].filter(Boolean).join(' · '),
            next: nextVrat ? `${formatCalendarDate(nextVrat.date, lang, 'short')} · ${describeEvent(nextVrat, lang).name}` : '',
          };
        }
      }
      if (active) await widget.save({ snapshot: { key, zone: place.tz, label, fallback, days } });
    };
    void update().catch((error: unknown) => console.warn('Could not refresh the daily widget', error));
    return () => { active = false; };
  }, [date, lang, sign, nakshatra, place, label, fallback, content, names, t, wake]);
  return null;
}
