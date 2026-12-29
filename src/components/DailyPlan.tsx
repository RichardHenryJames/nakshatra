import { ChevronRight, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import type { Place } from '../astro/chart';
import { dailyChange, dailyTimings, isVrat } from '../astro/daily';
import { addDays, daysBetween, weekday } from '../astro/time';
import { forecastFor, type DayForecast } from '../astro/transits';
import { describeEvent } from '../content/festivals';
import { formatCalendarDate, formatTime, placeName } from '../i18n/format';
import { describeFactor } from '../oracle/factors';
import { timingReminder, vratReminder } from '../platform/occasions';
import { useI18n } from '../state/store';
import { useCalendar } from '../state/useCalendar';
import { useNow } from '../state/useNow';
import { OccasionButton } from './OccasionButton';

export function ReadingChange({ reading, sign, nakshatra, place }: {
  reading: DayForecast; sign: number; nakshatra: number | null; place: Place;
}) {
  const { t, names, content, lang } = useI18n();
  const change = useMemo(() => dailyChange(
    forecastFor({ sign, nakshatra }, addDays(reading.date, -1), place), reading,
  ), [reading, sign, nakshatra, place]);
  const text = change === null ? t.daily.sameDay : 'factor' in change
    ? describeFactor(change.factor, names, content, lang, weekday(reading.date))
    : t.daily.moonChanged(names.rashis[change.moonFrom], names.rashis[change.moonTo]);
  return <p className="reading-change"><strong>{t.daily.dayChanged}</strong> {text}</p>;
}

export function DailyPlan({ place, date, calendarLink, onCity }: {
  place: Place; date: string; calendarLink?: boolean; onCity?: () => void;
}) {
  const { t, names, lang } = useI18n();
  const now = useNow();
  const { tithi, rahu } = useMemo(() => dailyTimings(date, place), [date, place]);
  const events = useCalendar(place, date, addDays(date, 30));
  const first = calendarLink ? events?.[0] : events?.find(isVrat);
  const days = first ? daysBetween(date, first.date) : 0;
  const sameDate = first ? (calendarLink ? events?.filter((event) => event.date === first.date) ?? [] : [first]) : [];
  const eventName = sameDate.map((event) => describeEvent(event, lang).name).join(' · ');
  const relative = days ? t.calendar.comingUp(days) : t.calendar.today;
  const range = rahu ? `${formatTime(rahu.start, lang, place.tz)}–${formatTime(rahu.end, lang, place.tz)}` : t.daily.noTiming;
  return (
    <div className="daily-plan">
      <div className="daily-city">
        <span><MapPin size={14} aria-hidden />{placeName(place, lang)}</span>
        {onCity && <button type="button" className="link-btn" onClick={onCity}>{t.common.change}</button>}
      </div>
      <dl className="daily-timings">
        <div><dt>{t.panchang.tithi}</dt><dd>{tithi === null ? t.daily.noTiming : names.tithis[tithi]}</dd></div>
        <div>
          <dt>{t.today.rahu}</dt>
          <dd className="daily-value">{range}{rahu && <OccasionButton item={timingReminder(date, rahu, place, lang)} now={now} />}</dd>
        </div>
        {first && (
          <div className="daily-event">
            <dt>{calendarLink ? relative : t.daily.nextVrat}</dt>
            <dd className="daily-value">
              {calendarLink ? <Link to="/calendar" aria-label={`${relative} · ${eventName}`}>{eventName}<ChevronRight size={16} aria-hidden /></Link>
                : <>{eventName} · {formatCalendarDate(first.date, lang, 'short')}</>}
              {sameDate.length === 1 && <OccasionButton item={vratReminder(first, place, lang)} now={now} />}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
