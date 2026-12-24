import { useEffect, useMemo, useState } from 'react';
import { inBackground } from '../astro/background';
import { houseFrom } from '../astro/chart';
import { PLANETS, type Planet } from '../astro/constants';
import { moonPhase, skyAt, type SkyEvent } from '../astro/sky';
import { addDays, zonedDate, zonedParts, zonedToUtc } from '../astro/time';
import { PlanetArt } from '../components/Art';
import { MoonIcon } from '../components/MoonIcon';
import { Page } from '../components/Page';
import { SkyWheel } from '../components/SkyWheel';
import { formatDate, formatDegree } from '../i18n/format';
import type { Profile } from '../state/model';
import { kundliOf, useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

export function Sky({ profile }: { profile: Profile }) {
  const { t, names, content, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const now = useNow();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<Planet>('moon');
  const [events, setEvents] = useState<{ key: string; list: SkyEvent[] } | null>(null);
  const kundli = kundliOf(profile);
  const reference = kundli.useMoonChart ? kundli.planets.moon.sign : kundli.ascendant.sign;
  const today = zonedDate(now, place.tz);
  // Travel by calendar days at the same clock time, so clock changes never skip or repeat a date.
  const { hour, minute } = zonedParts(now, place.tz);
  const clock = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const at = offset === 0 ? now : zonedToUtc(addDays(today, offset), clock, place.tz);
  const bodies = useMemo(() => skyAt(at), [at]);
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
  const phase = moonPhase(at);
  const date = formatDate(at, lang, place.tz);
  const summary = bodies.map((b) => t.sky.inSign(names.planets[b.planet], names.signs[b.sign])).join(', ');

  return (
    <Page title={t.sky.title} subtitle={t.sky.subtitle(date)}>
      <div className="grid">
        <section className="card wheel-card span-2">
          <SkyWheel bodies={bodies} mySign={reference} selected={selected} onSelect={setSelected} label={t.sky.wheel(summary)} />
          <div className="travel">
            <div className="travel-head">
              <label htmlFor="time-travel">{t.sky.travel}</label>
              <strong aria-live="polite">{offset === 0 ? t.sky.today : t.sky.offset(offset)}</strong>
              <button type="button" className="btn btn-ghost" disabled={offset === 0} onClick={() => setOffset(0)}>{t.sky.now}</button>
            </div>
            <input id="time-travel" type="range" min={-365} max={365} value={offset} aria-valuetext={date}
              onChange={(e) => setOffset(Number(e.target.value))} />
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
