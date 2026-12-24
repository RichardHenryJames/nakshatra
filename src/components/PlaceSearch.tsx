import { MapPin } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Place } from '../astro/chart';
import { preloadPlaces, searchPlaces } from '../data/places';
import { placeName } from '../i18n/format';
import { useI18n } from '../state/store';

interface Props {
  label: string;
  value?: Place;
  onChange: (place?: Place) => void;
  error?: string;
}

export const placeLabel = (place: Place, lang: 'en' | 'hi') =>
  [placeName(place, lang), place.region, place.country].filter(Boolean).join(', ');

/** Accessible combobox over the offline place database. */
export function PlaceSearch({ label, value, onChange, error }: Props) {
  const { t, lang } = useI18n();
  const id = useId();
  const [query, setQuery] = useState(value ? placeLabel(value, lang) : '');
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const request = useRef(0);

  useEffect(() => () => { request.current++; }, []);

  const search = async (text: string) => {
    const current = ++request.current;
    if (text.trim().length < 2) {
      setResults([]);
      setState('idle');
      return;
    }
    setState('loading');
    try {
      const found = await searchPlaces(text);
      if (current !== request.current) return;
      setResults(found);
      setActive(0);
      setState('idle');
    } catch {
      if (current === request.current) setState('error');
    }
  };

  const choose = (result: Place) => {
    onChange(result);
    setQuery(placeLabel(result, lang));
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || !results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(results[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
  };

  const showList = open && query.trim().length >= 2;

  return (
    <div className="field place-search">
      <label htmlFor={id}>{label}</label>
      <div className="input-icon">
        <MapPin aria-hidden />
        <input
          id={id} type="text" value={query} placeholder={t.form.placePlaceholder} autoComplete="off" spellCheck={false}
          role="combobox" aria-expanded={showList} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `${id}-${active}` : undefined}
          aria-invalid={!!error} aria-describedby={`${id}-hint`}
          onFocus={() => { setOpen(true); void preloadPlaces().catch(() => setState('error')); }}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (value) onChange(undefined);
            void search(e.target.value);
          }}
        />
      </div>
      {showList && (
        <ul id={`${id}-list`} role="listbox" className="suggestions" aria-label={label}>
          {results.map((result, i) => (
            <li key={`${result.name}-${result.lat}-${result.lon}`} id={`${id}-${i}`} role="option" aria-selected={i === active}
              // Keep focus in the input so blur does not close the list before the click lands.
              onPointerDown={(e) => e.preventDefault()} onClick={() => choose(result)}>
              {placeLabel(result, lang)}
            </li>
          ))}
          {!results.length && <li className="muted" aria-live="polite">{state === 'loading' ? t.form.searching : state === 'error' ? t.form.placeError : t.form.noPlace}</li>}
        </ul>
      )}
      <p id={`${id}-hint`} className={error ? 'field-error' : 'field-hint'} role={error ? 'alert' : undefined}>
        {error ?? (state === 'error' ? t.form.placeError : t.form.placeHint)}
      </p>
    </div>
  );
}
