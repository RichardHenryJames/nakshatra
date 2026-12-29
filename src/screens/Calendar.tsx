import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { addDays, zonedDate } from '../astro/time';
import { OccasionButton } from '../components/OccasionButton';
import { Page } from '../components/Page';
import { Segmented } from '../components/Segmented';
import { describeEvent, isFestival } from '../content/festivals';
import { formatMonthName, formatTime, formatWeekday, placeName } from '../i18n/format';
import { vratReminder } from '../platform/occasions';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n } from '../state/store';
import { useCalendar } from '../state/useCalendar';
import { useNow } from '../state/useNow';

type Filter = 'all' | 'festivals' | 'vrats';

const shiftMonth = (first: string, by: number) => {
  const [year, month] = first.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + by, 1)).toISOString().slice(0, 10);
};

export function Calendar({ profile }: { profile: Profile }) {
  const { t, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const now = useNow();
  const today = zonedDate(now, place.tz);
  const thisMonth = `${today.slice(0, 7)}-01`;
  const [picked, setPicked] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  // This month opens at today; what has passed is one tap away.
  const [showPast, setShowPast] = useState(false);
  const first = picked ?? thisMonth;
  const events = useCalendar(place, first, addDays(shiftMonth(first, 1), -1));
  const matching = events?.filter((e) => filter === 'all' || isFestival(e) === (filter === 'festivals'));
  const past = !picked && !showPast ? matching?.filter((e) => e.date < today).length ?? 0 : 0;
  const shown = matching?.slice(past);
  const go = (by: number) => {
    const next = shiftMonth(first, by);
    setPicked(next === thisMonth ? null : next);
  };

  return (
    <Page title={t.calendar.title} subtitle={<><MapPin aria-hidden />{placeName(place, lang)} · <Link to="/settings">{t.common.change}</Link></>}>
      <div className="date-nav card">
        <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t.calendar.prev}><ChevronLeft aria-hidden /></button>
        <h2 className="month-title" aria-live="polite">{formatMonthName(first, lang)}</h2>
        <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t.calendar.next}><ChevronRight aria-hidden /></button>
        {picked && <button type="button" className="btn btn-ghost" onClick={() => setPicked(null)}>{t.calendar.thisMonth}</button>}
      </div>
      <Segmented label={t.calendar.show} value={filter} onChange={setFilter}
        options={(['all', 'festivals', 'vrats'] as const).map((value) => ({ value, label: t.calendar.filters[value] }))} />

      <section className="card" aria-busy={events === null}>
        {!shown && <p className="loading-row"><span className="loader" aria-hidden />{t.calendar.loading}</p>}
        {past > 0 && <button type="button" className="link-btn" onClick={() => setShowPast(true)}>{t.calendar.earlier(past)}</button>}
        {shown?.length === 0 && <p>{t.calendar.none}</p>}
        {shown && shown.length > 0 && (
          <ul className="observances">
            {shown.map((event) => {
              const { name, about } = describeEvent(event, lang);
              return (
                <li key={`${event.date}${event.id}`} className={`${event.date < today ? 'past' : ''}${isFestival(event) ? ' festival' : ''}`}
                  aria-current={event.date === today ? 'date' : undefined}>
                  <time dateTime={event.date}><strong>{Number(event.date.slice(8))}</strong><small>{formatWeekday(event.date, lang)}</small></time>
                  <div className="grow">
                    <strong>{name}</strong>
                    <small>{about}</small>
                    {event.moonrise && <small className="when">{t.calendar.moonrise(formatTime(event.moonrise, lang, place.tz))}</small>}
                    {event.window && (
                      <small className="when">{t.calendar.puja(`${formatTime(event.window.start, lang, place.tz)} – ${formatTime(event.window.end, lang, place.tz)}`)}</small>
                    )}
                  </div>
                  {event.date === today && <span className="badge">{t.sky.today}</span>}
                  <OccasionButton item={vratReminder(event, place, lang)} now={now} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="muted small">{t.calendar.note}</p>
    </Page>
  );
}
