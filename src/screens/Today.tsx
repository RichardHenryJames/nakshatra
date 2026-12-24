import { ChevronDown, ChevronRight, Share2, Sparkles } from 'lucide-react';
import { startTransition, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { currentDasha, vimshottari } from '../astro/dasha';
import { siderealLongitude, toAstroTime } from '../astro/ephemeris';
import { CHOGHADIYA_QUALITY, rahuKaal } from '../astro/panchang';
import { moonPhase } from '../astro/sky';
import { addDays, deviceTimeZone, sameClock, weekday, zonedDate, zonedToUtc } from '../astro/time';
import { timingsAt } from '../astro/timing';
import { forecast, saturnPhase, type AreaKey, type ColorKey } from '../astro/transits';
import { Art, PlanetArt } from '../components/Art';
import { Horizon } from '../components/Horizon';
import { MoonIcon } from '../components/MoonIcon';
import { ObservanceCard } from '../components/ObservanceCard';
import { Page } from '../components/Page';
import { ReminderPrompt } from '../components/ReminderPrompt';
import { ScoreRing, scoreTone } from '../components/ScoreRing';
import { useToast } from '../components/Toast';
import { formatCalendarDate, formatDate, formatTime, formatWeekday, placeName } from '../i18n/format';
import { describeFactor, taraNote } from '../oracle/factors';
import { shareOrigin } from '../platform/native';
import type { Profile } from '../state/model';
import { kundliOf, useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

const AREAS: AreaKey[] = ['love', 'career', 'money', 'health'];
const SWATCH: Record<ColorKey, string> = {
  orange: '#ff8a1f', white: '#f8f5ee', red: '#e23b3b', green: '#2fa36b', yellow: '#f4c531', pink: '#f27ab0', blue: '#2b3a8c',
};

export function Today({ profile }: { profile: Profile }) {
  const { t, names, content, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const toast = useToast();
  const kundli = kundliOf(profile);
  const now = useNow();
  const today = zonedDate(now, place.tz);
  // Null means "today", so the screen follows midnight and city changes unless the user picks a day.
  const [picked, setPicked] = useState<string | null>(null);
  // Everything below the first screenful renders just after it, so the app opens without a stall.
  const [rest, setRest] = useState(false);
  useEffect(() => startTransition(() => setRest(true)), []);

  const week = useMemo(
    () => Array.from({ length: rest ? 7 : 1 }, (_, i) => forecast(kundli, addDays(today, i), place)),
    [kundli, today, place, rest],
  );
  const day = week.find((f) => f.date === picked) ?? week[0];
  const headline = content.dayMoon[day.chandraHouse - 1];
  const rahu = rahuKaal(day.date, place);
  // Anchored to local noon so these only recompute when the day changes.
  const noon = zonedToUtc(today, '12:00', place.tz);
  const dasha = useMemo(() => currentDasha(vimshottari(kundli.planets.moon.longitude, kundli.utc), noon), [kundli, noon]);
  const saturn = saturnPhase(kundli.planets.moon.sign, noon);
  const timings = useMemo(() => timingsAt(now, place), [now, place]);
  const moonAt = day.date === today ? now : zonedToUtc(day.date, '12:00', place.tz);
  const phase = moonPhase(moonAt);
  const moonSign = Math.floor(siderealLongitude('moon', toAstroTime(moonAt)) / 30);
  const time = (utc: number) => formatTime(utc, lang, place.tz);
  const quality = CHOGHADIYA_QUALITY[timings.choghadiya.name];

  const share = async () => {
    try {
      const { shareDayCard } = await import('../platform/shareCard');
      const host = new URL(shareOrigin()).host;
      const outcome = await shareDayCard({
        file: `nakshatra-${day.date}.jpg`,
        brand: t.appName,
        heading: profile.name,
        date: formatCalendarDate(day.date, lang),
        score: day.overall,
        scoreLabel: t.today.overall,
        title: headline.title,
        text: headline.text,
        facts: [
          [t.today.color, content.colors[day.luckyColor]],
          [t.today.number, String(day.luckyNumber)],
          ...(day.luckyTime ? [[t.today.goodTime, `${time(day.luckyTime.start)} – ${time(day.luckyTime.end)}`] as [string, string]] : []),
        ],
        // The address goes on the picture once the site has its own short domain.
        footer: /localhost|azurestaticapps\.net/.test(host) ? t.today.cardFooter : `${t.today.cardFooter} · ${host}`,
        message: `${t.today.shareText(profile.name, day.overall, headline.title)}\n${shareOrigin()}/`,
      });
      if (outcome === 'saved') toast(t.today.cardSaved);
      else if (outcome === 'failed') toast(t.today.cardFailed);
    } catch {
      toast(t.today.cardFailed);
    }
  };

  const tiles = [
    ['/sky', 'planets/saturn', t.nav.sky, t.today.tiles.sky],
    ['/tarot', 'tarot/back', t.nav.tarot, t.today.tiles.tarot],
    ['/numerology', 'tarot/numbers', t.nav.numerology, t.today.tiles.numerology],
    ['/match', 'planets/venus', t.nav.match, t.today.tiles.match],
    ['/panchang', 'planets/moon', t.nav.panchang, t.today.tiles.panchang],
    ['/muhurat', 'planets/sun', t.nav.muhurat, t.today.tiles.muhurat],
  ];

  return (
    <Page title={t.today.greeting(profile.name.split(' ')[0])} subtitle={formatCalendarDate(day.date, lang)}
      action={<button type="button" className="icon-btn" onClick={share} aria-label={t.today.shareCard}><Share2 aria-hidden /></button>}>
      {!sameClock(deviceTimeZone(), place.tz, noon) && (
        <p className="notice">{t.today.awayNotice(placeName(place, lang))} <Link to="/settings">{t.common.change}</Link></p>
      )}
      <div className="grid">
        <ReminderPrompt />

        <section className="card hero hero-cosmic span-2" aria-live="polite">
          <Horizon className="hero-horizon" wide eager />
          <div className="orbit">
            <span className="orbit-ring" aria-hidden />
            <span className="orbit-ring" aria-hidden />
            <ScoreRing value={day.overall} label={t.today.overall} size={150} />
          </div>
          <div className="grow">
            <span className="moon-chip">
              <MoonIcon angle={phase.angle} />
              {t.today.moonIn(t.sky.phases[phase.key], names.signs[moonSign])}
            </span>
            <p className="eyebrow">{t.today.overall}</p>
            <h2>{headline.title}</h2>
            <p>{headline.text}</p>
            <p className="muted">{taraNote(day, content)}</p>
            <details className="why">
              <summary><ChevronDown aria-hidden />{t.today.why}</summary>
              <ul>{day.factors.map((f, i) => <li key={i}>{describeFactor(f, names, content, lang, weekday(day.date))}</li>)}</ul>
            </details>
          </div>
        </section>

        {rest && <ObservanceCard place={place} date={today} />}

        <section className="card span-2">
          <h2>{t.today.now}</h2>
          <ul className="now-grid">
            <li>
              <small>{t.today.choghadiya}</small>
              <strong><span className={`dot ${quality}`} aria-hidden />{names.choghadiya[timings.choghadiya.name]}</strong>
              <span>{quality === 'good' ? t.panchang.good : quality === 'mid' ? t.panchang.neutral : t.panchang.avoid} · {t.today.until(time(timings.choghadiya.end))}</span>
            </li>
            <li>
              <small>{t.today.hora}</small>
              <strong><PlanetArt planet={timings.hora.lord} className="dot-art" />{names.planets[timings.hora.lord]}</strong>
              <span>{t.today.horaFor[timings.hora.lord]} · {t.today.until(time(timings.hora.end))}</span>
            </li>
            <li>
              <small>{t.today.rahu}</small>
              <strong><span className={`dot ${timings.rahuActive ? 'low' : 'good'}`} aria-hidden />{timings.rahuActive ? t.today.active : t.today.notActive}</strong>
              <span>{timings.rahu ? `${time(timings.rahu.start)} – ${time(timings.rahu.end)}` : t.panchang.none}</span>
            </li>
          </ul>
          {!timings.observed && <p className="muted small">{t.panchang.polar}</p>}
        </section>

        <nav className="explore span-2" aria-label={t.today.explore}>
          {tiles.map(([to, art, title, hint]) => (
            <Link key={to} to={to} className="tile">
              <Art name={art} className="" />
              <strong>{title}</strong>
              <small>{hint}</small>
            </Link>
          ))}
        </nav>

        {rest && (
          <>
            <section className="card span-2">
              <h2>{t.today.week}</h2>
              <ul className="week">
                {week.map((f) => (
                  <li key={f.date}>
                    <button type="button" aria-pressed={f.date === day.date} onClick={() => setPicked(f.date)}
                      aria-label={`${formatCalendarDate(f.date, lang, 'short')}: ${f.overall}`}>
                      <span className="week-score">{f.overall}</span>
                      <span className="week-bar"><span className={`fill ${scoreTone(f.overall)}`} style={{ height: `${f.overall}%` }} /></span>
                      <span className="week-day">{formatWeekday(f.date, lang)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h2>{t.today.areasTitle}</h2>
              <ul className="areas">
                {AREAS.map((area) => {
                  const score = day.areas[area];
                  const tone = scoreTone(score);
                  const tips = content.areaTips[area];
                  return (
                    <li key={area}>
                      <div className="area-head"><span>{t.today.areas[area]}</span><strong>{score}</strong></div>
                      <div className="meter" role="meter" aria-label={t.today.areas[area]} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
                        <span className={`fill ${tone}`} style={{ width: `${score}%` }} />
                      </div>
                      <p className="muted small">{tone === 'good' ? tips.high : tone === 'mid' ? tips.mid : tips.low}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="card">
              <h2>{t.today.lucky}</h2>
              <dl className="facts">
                <div><dt>{t.today.color}</dt><dd><span className="swatch" style={{ background: SWATCH[day.luckyColor] }} aria-hidden />{content.colors[day.luckyColor]}</dd></div>
                <div><dt>{t.today.number}</dt><dd>{day.luckyNumber}</dd></div>
                {day.luckyTime && <div><dt>{t.today.goodTime}</dt><dd>{time(day.luckyTime.start)} – {time(day.luckyTime.end)}</dd></div>}
                {rahu && <div><dt>{t.today.rahu}<small>{t.today.rahuHint}</small></dt><dd>{time(rahu.start)} – {time(rahu.end)}</dd></div>}
              </dl>
            </section>

            {dasha && (
              <section className="card">
                <h2>{t.today.dasha}</h2>
                <div className="duo">
                  <span className="stack" aria-hidden><PlanetArt planet={dasha.maha.lord} className="" /><PlanetArt planet={dasha.antar.lord} className="" /></span>
                  <div>
                    <p className="big">{names.planets[dasha.maha.lord]} – {names.planets[dasha.antar.lord]}</p>
                    <p className="muted small">
                      {t.today.dashaUntil(formatDate(dasha.antar.end, lang, place.tz))}
                      {kundli.useMoonChart && ` · ${t.today.estimate}`}
                    </p>
                  </div>
                </div>
                <p>{content.dashaTheme[dasha.antar.lord]}</p>
                <Link to="/kundli?tab=dasha" className="link-btn">{t.today.viewKundli}<ChevronRight aria-hidden /></Link>
              </section>
            )}

            {saturn && (
              <section className="card">
                <div className="card-head"><h2>{t.today.saturn}</h2><PlanetArt planet="saturn" className="thumb thumb-lg" /></div>
                <p>{content.saturn[saturn]}</p>
              </section>
            )}

            <section className="card ask-card span-2">
              <div>
                <h2><Sparkles aria-hidden />{t.today.askTitle}</h2>
                <p className="muted">{t.today.askHint}</p>
              </div>
              <div className="chips">
                {t.today.suggested.map((q) => <Link key={q} to="/ask" state={{ question: q }} className="chip">{q}</Link>)}
              </div>
            </section>
          </>
        )}
      </div>
    </Page>
  );
}
