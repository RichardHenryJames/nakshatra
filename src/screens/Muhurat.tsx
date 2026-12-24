import { useEffect, useState } from 'react';
import { inBackground } from '../astro/background';
import { type Activity, type MuhuratDay } from '../astro/muhurat';
import { zonedDate } from '../astro/time';
import { Page } from '../components/Page';
import { Segmented } from '../components/Segmented';
import { formatCalendarDate, formatTime } from '../i18n/format';
import type { Profile } from '../state/model';
import { kundliOf, useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

const ACTIVITIES: Activity[] = ['business', 'vehicle', 'property', 'travel', 'marriage'];

export function Muhurat({ profile }: { profile: Profile }) {
  const { t, names, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const [activity, setActivity] = useState<Activity>('business');
  const [range, setRange] = useState<'30' | '90' | '180'>('90');
  const [personal, setPersonal] = useState(true);
  const [result, setResult] = useState<{ key: string; days: MuhuratDay[] } | null>(null);
  const today = zonedDate(useNow(), place.tz);
  const key = `${activity}|${range}|${personal}|${today}|${place.lat},${place.lon}|${profile.id}|${profile.date}|${profile.time}`;
  const days = result?.key === key ? result.days : null;

  useEffect(() => {
    let cancelled = false;
    void inBackground({ type: 'muhurat', activity, place, from: today, days: Number(range), kundli: personal ? kundliOf(profile) : undefined })
      .then((found) => !cancelled && setResult({ key, days: found }));
    return () => {
      cancelled = true;
    };
  }, [key, activity, range, personal, place, today, profile]);

  return (
    <Page title={t.muhurat.title} subtitle={t.muhurat.subtitle}>
      <section className="card form">
        <div className="field">
          <label htmlFor="activity">{t.muhurat.activity}</label>
          <select id="activity" value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>
            {ACTIVITIES.map((a) => <option key={a} value={a}>{t.muhurat.activities[a]}</option>)}
          </select>
        </div>
        <Segmented label={t.muhurat.range} value={range} onChange={setRange}
          options={(['30', '90', '180'] as const).map((value) => ({ value, label: t.muhurat.days(Number(value)) }))} />
        <label className="switch">
          <input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} />
          <span>{t.muhurat.personalise(profile.name)}</span>
        </label>
      </section>

      {activity === 'marriage' && <p className="notice">{t.muhurat.marriageNote}</p>}

      <section className="card" aria-live="polite" aria-busy={days === null}>
        {days === null && <p className="muted">{t.muhurat.finding}</p>}
        {days?.length === 0 && <p>{t.muhurat.none}</p>}
        {days && days.length > 0 && (
          <ul className="muhurats">
            {days.map((day) => (
              <li key={day.date}>
                <div>
                  <strong>{formatCalendarDate(day.date, lang)}</strong>
                  <small>
                    {names.nakshatras[day.nakshatra]} · {names.tithis[day.tithi]}
                    {` · ${t.muhurat.bestTime} ${formatTime(day.window.start, lang, place.tz)} – ${formatTime(day.window.end, lang, place.tz)}`}
                  </small>
                </div>
                <span className={`badge quality-${day.quality}`}>{t.muhurat.quality[day.quality]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="muted small">{t.muhurat.note}</p>
    </Page>
  );
}
