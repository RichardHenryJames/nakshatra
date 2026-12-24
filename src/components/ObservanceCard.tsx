import { CalendarHeart, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Place } from '../astro/chart';
import { addDays, daysBetween } from '../astro/time';
import { describeEvent } from '../content/festivals';
import { useI18n } from '../state/store';
import { useCalendar } from '../state/useCalendar';

interface Props {
  place: Place;
  date: string;
  /** Only that date's fasts and festivals, or nothing; otherwise the next ones from it. */
  onDate?: boolean;
}

/** A link to the calendar naming a day's fasts and festivals. */
export function ObservanceCard({ place, date, onDate = false }: Props) {
  const { t, lang } = useI18n();
  const events = useCalendar(place, date, onDate ? date : addDays(date, 40));
  const first = events?.[0];
  if (onDate && !first) return null;
  const days = first ? daysBetween(date, first.date) : 0;
  const label = onDate || !first ? t.calendar.title : days === 0 ? t.calendar.today : t.calendar.comingUp(days);

  return (
    <Link to="/calendar" className="card observance-card span-2" aria-busy={events === null}>
      <span className="list-icon" aria-hidden><CalendarHeart /></span>
      <span className="grow">
        <small>{label}</small>
        <strong>{first ? events.filter((e) => e.date === first.date).map((e) => describeEvent(e, lang).name).join(' · ') : t.calendar.loading}</strong>
      </span>
      <ChevronRight aria-hidden />
    </Link>
  );
}
