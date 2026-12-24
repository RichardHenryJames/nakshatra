import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CHOGHADIYA_QUALITY, computePanchang, type Interval, type Limb } from '../astro/panchang';
import { addDays, zonedDate } from '../astro/time';
import { ObservanceCard } from '../components/ObservanceCard';
import { Page } from '../components/Page';
import { Segmented } from '../components/Segmented';
import { formatCalendarDate, formatDate, formatTime, placeName } from '../i18n/format';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

export function Panchang({ profile }: { profile: Profile }) {
  const { t, names, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const now = useNow();
  const today = zonedDate(now, place.tz);
  const [picked, setPicked] = useState<string | null>(null);
  const [half, setHalf] = useState<'day' | 'night'>('day');
  const date = picked ?? today;
  const setDate = (next: string) => setPicked(next === today ? null : next);
  const p = useMemo(() => computePanchang(date, place), [date, place]);
  const time = (utc: number) => formatTime(utc, lang, place.tz);
  const range = (i: Interval) => `${time(i.start)} – ${time(i.end)}`;
  // Show the date too when a limb ends after midnight.
  const ends = (limb: Limb) => limb.endsAt && t.panchang.until(
    zonedDate(limb.endsAt, place.tz) === date ? time(limb.endsAt) : `${time(limb.endsAt)}, ${formatDate(limb.endsAt, lang, place.tz)}`);

  const paksha = p.tithi.index < 15 ? names.paksha.shukla : names.paksha.krishna;
  const limbs = [
    { label: t.panchang.tithi, value: names.tithis[p.tithi.index], detail: [paksha, ends(p.tithi)] },
    { label: t.panchang.nakshatra, value: names.nakshatras[p.nakshatra.index], detail: [ends(p.nakshatra)] },
    { label: t.panchang.yoga, value: names.yogaNames[p.yoga.index], detail: [ends(p.yoga)] },
    { label: t.panchang.karana, value: names.karanas[p.karana.name], detail: [ends(p.karana)] },
  ];

  return (
    <Page title={t.panchang.title} subtitle={<><MapPin aria-hidden />{placeName(place, lang)} · <Link to="/settings">{t.common.change}</Link></>}>
      <div className="date-nav card">
        <button type="button" className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label={t.panchang.prev}><ChevronLeft aria-hidden /></button>
        <label className="date-field">
          <span className="sr-only">{t.panchang.date}</span>
          <input type="date" value={date} min="1900-01-01" max="2100-12-31" onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
        <button type="button" className="icon-btn" onClick={() => setDate(addDays(date, 1))} aria-label={t.panchang.next}><ChevronRight aria-hidden /></button>
        {date !== today && <button type="button" className="btn btn-ghost" onClick={() => setDate(today)}>{t.panchang.todayButton}</button>}
      </div>
      <p className="eyebrow center" aria-live="polite">{formatCalendarDate(date, lang)}</p>
      {!p.observed && <p className="notice">{t.panchang.polar}</p>}

      <div className="grid">
        <ObservanceCard place={place} date={date} onDate />
        {limbs.map((limb) => (
          <section className="card limb" key={limb.label}>
            <h2>{limb.label}</h2>
            <p className="big">{limb.value}</p>
            <p className="muted small">{limb.detail.filter(Boolean).join(' · ')}</p>
          </section>
        ))}

        <section className="card">
          <dl className="facts">
            <div><dt>{t.panchang.sunrise}</dt><dd>{time(p.sunrise)}</dd></div>
            <div><dt>{t.panchang.sunset}</dt><dd>{time(p.sunset)}</dd></div>
            <div><dt>{t.panchang.moonSign}</dt><dd>{names.signs[p.moonSign]}</dd></div>
            <div><dt>{t.panchang.sunSign}</dt><dd>{names.signs[p.sunSign]}</dd></div>
          </dl>
        </section>
        <section className="card">
          <dl className="facts">
            <div><dt>{t.panchang.abhijit}</dt><dd>{p.abhijit ? range(p.abhijit) : t.panchang.none}</dd></div>
            <div className="bad"><dt>{t.panchang.rahu}</dt><dd>{range(p.rahuKaal)}</dd></div>
            <div className="bad"><dt>{t.panchang.yamaganda}</dt><dd>{range(p.yamaganda)}</dd></div>
            <div className="bad"><dt>{t.panchang.gulika}</dt><dd>{range(p.gulika)}</dd></div>
          </dl>
        </section>

        <section className="card span-2">
          <div className="card-head">
            <h2>{t.panchang.choghadiya}</h2>
          </div>
          <Segmented label={t.panchang.choghadiya} hideLabel value={half} onChange={setHalf}
            options={[{ value: 'day', label: t.panchang.day }, { value: 'night', label: t.panchang.night }]} />
          <ul className="choghadiya">
            {(half === 'day' ? p.choghadiya : p.nightChoghadiya).map((c) => {
              const quality = CHOGHADIYA_QUALITY[c.name];
              return (
                <li key={c.start} className={now >= c.start && now < c.end ? 'current' : undefined}>
                  <strong><span className={`dot ${quality}`} aria-hidden />{names.choghadiya[c.name]}</strong>
                  <span>{range(c)}</span>
                  <small>{quality === 'good' ? t.panchang.good : quality === 'mid' ? t.panchang.neutral : t.panchang.avoid}</small>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Page>
  );
}
