import { useId, useState, type FormEvent } from 'react';
import type { Place, TimeAccuracy } from '../astro/chart';
import { localTimeKind } from '../astro/time';
import type { Profile, Relation } from '../state/model';
import { useI18n } from '../state/store';
import { PlaceSearch } from './PlaceSearch';
import { Segmented } from './Segmented';

interface Props {
  initial?: Profile;
  defaultRelation?: Relation;
  showRelation?: boolean;
  submitLabel: string;
  onSubmit: (profile: Omit<Profile, 'id'>) => void;
  onCancel?: () => void;
}

const RELATIONS: Relation[] = ['self', 'partner', 'family', 'friend'];
const MIN_DATE = '1900-01-01';

function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function BirthForm({ initial, defaultRelation = 'self', showRelation, submitLabel, onSubmit, onCancel }: Props) {
  const { t } = useI18n();
  const id = useId();
  const [name, setName] = useState(initial?.name ?? '');
  const [relation, setRelation] = useState<Relation>(initial?.relation ?? defaultRelation);
  const [date, setDate] = useState(initial?.date ?? '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [accuracy, setAccuracy] = useState<TimeAccuracy>(initial?.timeAccuracy ?? 'exact');
  const [place, setPlace] = useState<Place | undefined>(initial?.place);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'date' | 'time' | 'place', string>>>({});
  const today = localToday();
  const clock = accuracy !== 'unknown' && place && /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}/.test(time)
    ? localTimeKind(date, time.slice(0, 5), place.tz) : 'normal';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (!name.trim()) found.name = t.form.errorName;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < MIN_DATE || date > today) found.date = t.form.errorDate;
    if (accuracy !== 'unknown' && !/^\d{2}:\d{2}/.test(time)) found.time = t.form.errorTime;
    if (!place) found.place = t.form.errorPlace;
    setErrors(found);
    if (Object.keys(found).length || !place) return;
    onSubmit({
      name: name.trim().slice(0, 40), relation, date, time: accuracy === 'unknown' ? '' : time.slice(0, 5),
      timeAccuracy: accuracy, place,
    });
  };

  const error = (key: keyof typeof errors) => errors[key] && (
    <p id={`${id}-${key}-error`} className="field-error" role="alert">{errors[key]}</p>
  );
  const invalid = (key: keyof typeof errors) => ({
    'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined,
  });

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-name`}>{t.form.name}</label>
        <input id={`${id}-name`} type="text" value={name} maxLength={40} autoComplete="name" placeholder={t.form.namePlaceholder}
          onChange={(e) => setName(e.target.value)} {...invalid('name')} />
        {error('name')}
      </div>
      {showRelation && (
        <Segmented label={t.form.relation} value={relation} onChange={setRelation}
          options={RELATIONS.map((value) => ({ value, label: t.form.relations[value] }))} />
      )}
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-date`}>{t.form.dob}</label>
          <input id={`${id}-date`} type="date" value={date} min={MIN_DATE} max={today} autoComplete="bday"
            onChange={(e) => setDate(e.target.value)} {...invalid('date')} />
          {error('date')}
        </div>
        <div className="field">
          <label htmlFor={`${id}-time`}>{t.form.tob}</label>
          <input id={`${id}-time`} type="time" value={accuracy === 'unknown' ? '' : time} disabled={accuracy === 'unknown'}
            onChange={(e) => setTime(e.target.value)} {...invalid('time')} />
          {error('time')}
        </div>
      </div>
      <Segmented label={t.form.accuracy} value={accuracy} onChange={setAccuracy}
        options={(['exact', 'approx', 'unknown'] as const).map((value) => ({ value, label: t.form.accuracyOptions[value] }))} />
      {accuracy !== 'exact' && <p className="field-hint">{accuracy === 'approx' ? t.form.approxHint : t.form.unknownHint}</p>}
      <PlaceSearch label={t.form.place} value={place} onChange={setPlace} error={errors.place} />
      {clock !== 'normal' && <p className="notice">{clock === 'repeated' ? t.form.repeatedTime : t.form.skippedTime}</p>}
      <div className="actions">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>{t.common.cancel}</button>}
        <button type="submit" className="btn btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}
