import { ArrowLeft, Share2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Place } from '../astro/chart';
import { addDays, deviceTimeZone, zonedDate } from '../astro/time';
import { forecastFor, type AreaKey } from '../astro/transits';
import { Page } from '../components/Page';
import { ScoreRing, scoreTone } from '../components/ScoreRing';
import { Segmented } from '../components/Segmented';
import { SWATCH } from '../components/swatches';
import { useToast } from '../components/Toast';
import { formatCalendarDate } from '../i18n/format';
import { moonReading } from '../oracle/factors';
import { shareFooter, shareOrigin } from '../platform/native';
import type { Profile } from '../state/model';
import { currentPlaceOf, kundliOf, useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

type When = 'today' | 'tomorrow';

const SIGNS = Array.from({ length: 12 }, (_, sign) => sign);
const AREAS: AreaKey[] = ['love', 'career', 'money', 'health'];
// Without a profile only the time zone matters: a rashifal shows no clock times.
const ANYWHERE: Place = { name: 'New Delhi', country: 'IN', lat: 28.61, lon: 77.21, tz: deviceTimeZone() };

interface Props {
  profile?: Profile;
  /** Set when it opens from the welcome screen, before there is a profile. */
  onBack?: () => void;
  onFindRashi?: () => void;
}

/** Today's and tomorrow's reading for all twelve Moon signs, the user's own one first. */
export function Rashifal({ profile, onBack, onFindRashi }: Props) {
  const { t, names, content, lang } = useI18n();
  const { data } = useStore();
  const toast = useToast();
  const place = profile ? currentPlaceOf(data, profile) : ANYWHERE;
  const own = profile ? kundliOf(profile).planets.moon.sign : null;
  const [when, setWhen] = useState<When>('today');
  const [picked, setPicked] = useState<number | null>(null);
  const sign = picked ?? own ?? 0;
  const today = zonedDate(useNow(), place.tz);
  const date = when === 'today' ? today : addDays(today, 1);
  const readings = useMemo(() => SIGNS.map((s) => forecastFor({ sign: s, nakshatra: null }, date, place)), [date, place]);
  const reading = readings[sign];
  const headline = moonReading(content, reading);
  const title = t.rashifal.title[when];
  const rashi = t.rashifal.name(names.rashis[sign]);

  const share = async () => {
    try {
      const { shareDayCard } = await import('../platform/shareCard');
      const outcome = await shareDayCard({
        file: `nakshatra-rashifal-${sign + 1}-${date}.jpg`,
        brand: t.appName,
        heading: `${rashi} · ${title}`,
        date: formatCalendarDate(date, lang),
        score: reading.overall,
        scoreLabel: t.today.outOf,
        title: headline.title,
        text: headline.text,
        facts: [[t.today.color, content.colors[reading.luckyColor]], [t.today.number, String(reading.luckyNumber)]],
        footer: shareFooter(t.today.cardFooter),
        message: `${t.rashifal.message(rashi, title, reading.overall, headline.title)}\n${shareOrigin()}/`,
      });
      if (outcome === 'saved') toast(t.today.cardSaved);
      else if (outcome === 'failed') toast(t.today.cardFailed);
    } catch {
      toast(t.today.cardFailed);
    }
  };

  const screen = (
    <Page title={title} subtitle={formatCalendarDate(date, lang)}>
      <Segmented label={t.rashifal.when} hideLabel value={when} onChange={setWhen}
        options={[{ value: 'today', label: t.rashifal.today }, { value: 'tomorrow', label: t.rashifal.tomorrow }]} />

      <div className="rashi-grid" role="group" aria-label={t.rashifal.pick}>
        {SIGNS.map((s) => (
          <button key={s} type="button" className="rashi-tile" aria-pressed={s === sign} onClick={() => setPicked(s)}>
            <strong>{names.rashis[s]}</strong>
            {lang === 'en' && <small>{names.signs[s]}</small>}
            <span><span className={`dot ${scoreTone(readings[s].overall)}`} aria-hidden />{readings[s].overall}</span>
            {s === own && <em>{t.rashifal.yours}</em>}
          </button>
        ))}
      </div>

      <article className="card rashi-card" aria-live="polite">
        <div className="rashi-head">
          <ScoreRing value={reading.overall} label={title} size={104} />
          <div>
            <p className="eyebrow">{lang === 'en' ? `${rashi} · ${names.signs[sign]}` : rashi}</p>
            <h2>{headline.title}</h2>
          </div>
        </div>
        <p>{headline.text}</p>
        <ul className="areas">
          {AREAS.map((area) => (
            <li key={area}>
              <div className="area-head"><span>{t.today.areas[area]}</span><strong>{reading.areas[area]}</strong></div>
              <div className="meter" role="meter" aria-label={t.today.areas[area]} aria-valuenow={reading.areas[area]}
                aria-valuemin={0} aria-valuemax={100}>
                <span className={`fill ${scoreTone(reading.areas[area])}`} style={{ width: `${reading.areas[area]}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <dl className="facts">
          <div><dt>{t.today.color}</dt><dd><span className="swatch" style={{ background: SWATCH[reading.luckyColor] }} aria-hidden />{content.colors[reading.luckyColor]}</dd></div>
          <div><dt>{t.today.number}</dt><dd>{reading.luckyNumber}</dd></div>
        </dl>
        <button type="button" className="btn btn-ghost btn-block" onClick={share}><Share2 aria-hidden />{t.rashifal.share}</button>
      </article>

      {onFindRashi ? (
        <p className="notice">
          {t.rashifal.unknown}{' '}
          <button type="button" className="link-btn" onClick={onFindRashi}>{t.rashifal.find}</button>
        </p>
      ) : <p className="muted small">{t.rashifal.basis}</p>}
    </Page>
  );

  if (!onBack) return screen;
  return (
    <main className="main standalone">
      <button type="button" className="link-btn" onClick={onBack}><ArrowLeft aria-hidden />{t.common.back}</button>
      {screen}
    </main>
  );
}
