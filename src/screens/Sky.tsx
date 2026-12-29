import { useEffect, useMemo, useRef, useState } from 'react';
import { inBackground } from '../astro/background';
import { houseFrom } from '../astro/chart';
import { PLANETS, type Planet } from '../astro/constants';
import { moonPhase, nextFullMoon, skyAt, type SkyEvent } from '../astro/sky';
import { addDays, daysBetween, zonedDate, zonedParts, zonedToUtc } from '../astro/time';
import { PlanetArt } from '../components/Art';
import { MoonIcon } from '../components/MoonIcon';
import { Page } from '../components/Page';
import { SkyWheel } from '../components/SkyWheel';
import { useToast } from '../components/Toast';
import { formatCalendarDate, formatDate, formatDegree, formatTime, placeName } from '../i18n/format';
import type { Profile } from '../state/model';
import { kundliOf, useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

/** A chosen moment on the current city's clock. A null time follows the clock, as the slider does. */
interface Moment { date: string; time: string | null }

function SkyScrubber({ today, offset, dateText, canReset, onMove, onReset, onFullMoon }: {
  today: string; offset: number; dateText: string; canReset: boolean;
  onMove: (days: number) => void; onReset: () => void; onFullMoon: () => void;
}) {
  const { t, lang } = useI18n();
  const [preview, setPreview] = useState<number | null>(null);
  const pending = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const clear = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    pending.current = null;
    setPreview(null);
  };
  const flush = () => {
    const days = pending.current;
    clear();
    if (days !== null) onMove(days);
  };
  const move = (days: number) => {
    setPreview(days);
    pending.current = days;
    // The thumb and date stay responsive while the ephemeris and wheel update less frequently.
    timer.current ??= window.setTimeout(flush, 90);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const position = preview ?? offset;
  return (
    <>
      <div className="travel-head">
        <label htmlFor="time-travel">{t.sky.travel}</label>
        <strong aria-hidden>{position === 0 ? t.sky.today : Math.abs(position) <= 365 ? t.sky.offset(position) : dateText}</strong>
      </div>
      <input id="time-travel" type="range" min={-365} max={365} value={Math.max(-365, Math.min(365, position))}
        aria-valuetext={preview === null ? dateText : formatCalendarDate(addDays(today, preview), lang)}
        onChange={(e) => move(Number(e.target.value))} onPointerUp={flush} onPointerCancel={flush} onKeyUp={flush} onBlur={flush} />
      <div className="travel-shortcuts">
        <button type="button" className="btn btn-ghost" disabled={!canReset && preview === null}
          onClick={() => { clear(); onReset(); }}>{t.sky.now}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { clear(); onFullMoon(); }}>{t.sky.nextFullMoon}</button>
      </div>
    </>
  );
}

export function Sky({ profile }: { profile: Profile }) {
  const { t, names, content, lang } = useI18n();
  const toast = useToast();
  const place = useCurrentPlace(profile);
  const now = useNow();
  const [picked, setPicked] = useState<Moment | null>(null);
  // Half-typed values (a year still reading 0019) stay in the fields without moving the sky.
  const [draft, setDraft] = useState<{ date: string; time: string } | null>(null);
  const [selected, setSelected] = useState<Planet>('moon');
  const [events, setEvents] = useState<{ key: string; list: SkyEvent[] } | null>(null);
  const kundli = kundliOf(profile);
  const reference = kundli.useMoonChart ? kundli.planets.moon.sign : kundli.ascendant.sign;
  const today = zonedDate(now, place.tz);
  // Travel by calendar days at the same clock time, so clock changes never skip or repeat a date.
  const { hour, minute } = zonedParts(now, place.tz);
  const clock = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const shown = { date: picked?.date ?? today, time: picked?.time ?? clock };
  const at = picked ? zonedToUtc(shown.date, shown.time, place.tz) : now;
  const offset = daysBetween(today, shown.date);
  const move = (next: Moment) => {
    setDraft(null);
    setPicked(next.date === today && next.time === null ? null : next);
  };
  const enter = (next: { date: string; time: string }) => {
    if (/^\d{4}-/.test(next.date) && next.date >= '1900-01-01' && next.date <= '2100-12-31' && next.time) {
      move({ date: next.date, time: next.time === clock && !picked?.time ? null : next.time });
    } else setDraft(next);
  };
  const { bodies, phase } = useMemo(() => ({ bodies: skyAt(at), phase: moonPhase(at) }), [at]);
  const fullMoon = () => {
    const next = nextFullMoon(now);
    if (next === null) {
      toast(t.common.error);
      return;
    }
    const local = zonedParts(next, place.tz);
    move({ date: zonedDate(next, place.tz), time: `${String(local.hour).padStart(2, '0')}:${String(local.minute).padStart(2, '0')}` });
  };
  const eventsKey = `${today}|${place.tz}`;

  useEffect(() => {
    let cancelled = false;
    void inBackground({ type: 'sky', from: zonedToUtc(today, '00:00', place.tz), days: 365 })
      .then((list) => !cancelled && setEvents({ key: eventsKey, list }));
    return () => {
      cancelled = true;
    };
  }, [eventsKey, today, place.tz]);

  const body = bodies.find((b) => b.planet === selected)!;
  const house = houseFrom(body.sign, reference);
  const fromHouse = kundli.useMoonChart ? t.sky.fromMoon : t.sky.fromLagna;
  const dateText = formatDate(at, lang, place.tz);
  const summary = bodies.map((b) => t.sky.inSign(names.planets[b.planet], names.signs[b.sign])).join(', ');
  const fields = draft ?? shown;

  return (
    <Page title={t.sky.title} subtitle={t.sky.subtitle(picked ? `${dateText}, ${formatTime(at, lang, place.tz)}` : dateText)}>
      <div className="grid">
        <section className="card wheel-card span-2">
          <SkyWheel bodies={bodies} mySign={reference} selected={selected} onSelect={setSelected} label={t.sky.wheel(summary)} />
          <div className="travel">
            <SkyScrubber today={today} offset={offset} dateText={dateText} canReset={!!picked || !!draft}
              onMove={(days) => move({ date: addDays(today, days), time: picked?.time ?? null })}
              onReset={() => { setPicked(null); setDraft(null); }} onFullMoon={fullMoon} />
            <div className="field-row">
              <div className="field">
                <label htmlFor="sky-date">{t.sky.date}</label>
                <input id="sky-date" type="date" min="1900-01-01" max="2100-12-31" value={fields.date}
                  onChange={(e) => enter({ ...fields, date: e.target.value })} onBlur={() => setDraft(null)} />
              </div>
              <div className="field">
                <label htmlFor="sky-time">{t.sky.time}</label>
                <input id="sky-time" type="time" value={fields.time}
                  onChange={(e) => enter({ ...fields, time: e.target.value })} onBlur={() => setDraft(null)} />
              </div>
            </div>
            <p className="field-hint center">{t.sky.timeIn(placeName(place, lang))}</p>
          </div>
          <p className="muted small center">{t.sky.tapHint}</p>
        </section>

        <section className="card" aria-live="polite">
          <div className="focus-planet">
            {/* Keyed so the art animates in whenever the choice changes. */}
            <PlanetArt key={selected} planet={selected} className="thumb thumb-lg" />
            <div>
              <h2>{names.planets[selected]}</h2>
              <p className="muted">{names.signs[body.sign]} {formatDegree(body.degree)}</p>
            </div>
          </div>
          <p>
            {names.nakshatras[body.nakshatra]}, {t.kundli.pada} {body.pada}
            {body.retrograde && <span className="badge">{t.sky.retro}</span>}
          </p>
          <p><strong>{fromHouse(content.ordinals[house - 1])}:</strong> {content.houses[house - 1]}{lang === 'hi' ? '।' : '.'}</p>
          <p className="muted small">{names.planets[selected]}: {content.qualities[selected]}{lang === 'hi' ? '।' : '.'}</p>
        </section>

        <section className="card">
          <h2>{t.sky.moonTitle}</h2>
          <div className="moon-card">
            <MoonIcon angle={phase.angle} />
            <div>
              <p className="big">{t.sky.phases[phase.key]}</p>
              <p className="muted">{t.sky.lit(phase.illumination)}</p>
              <p className="muted small">{t.sky.inSign(names.planets.moon, names.signs[bodies[1].sign])}</p>
            </div>
          </div>
        </section>

        <section className="card span-2">
          <h2>{t.sky.planets}</h2>
          <ul className="planet-list">
            {PLANETS.map((planet) => {
              const b = bodies.find((x) => x.planet === planet)!;
              return (
                <li key={planet}>
                  <button type="button" aria-pressed={planet === selected} onClick={() => setSelected(planet)}>
                    <PlanetArt planet={planet} />
                    <span className="grow">
                      <strong>{names.planets[planet]}</strong>
                      <small>{names.signs[b.sign]} {formatDegree(b.degree)}{b.retrograde ? ` · ${t.sky.retro}` : ''}</small>
                    </span>
                    <span className="badge">{t.kundli.house(houseFrom(b.sign, reference))}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card span-2" aria-busy={events?.key !== eventsKey}>
          <h2>{t.sky.coming}</h2>
          {events?.key !== eventsKey ? (
            <p className="loading-row"><span className="loader" aria-hidden />{t.sky.loading}</p>
          ) : (
            <ul className="events">
              {events.list.map((e) => (
                <li key={`${e.planet}${e.type}${e.at}`}>
                  <PlanetArt planet={e.planet} />
                  <div className="grow">
                    <time dateTime={new Date(e.at).toISOString()}>{formatDate(e.at, lang, place.tz)}</time>
                    <strong>{t.sky[e.type](names.planets[e.planet], names.signs[e.sign])}</strong>
                    <small className="muted"> · {t.kundli.house(houseFrom(e.sign, reference))}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}
