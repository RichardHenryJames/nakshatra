import { ArrowLeft, ChevronDown, Link2, MapPin, Share2, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { deviceReadingPlace } from '../astro/daily';
import { addDays, zonedDate } from '../astro/time';
import { forecastFor, type AreaKey } from '../astro/transits';
import { DailyPlan, ReadingChange } from '../components/DailyPlan';
import { Dialog } from '../components/Dialog';
import { OccasionList } from '../components/OccasionButton';
import { Page } from '../components/Page';
import { PlaceSearch } from '../components/PlaceSearch';
import { ScoreRing, scoreTone } from '../components/ScoreRing';
import { Segmented } from '../components/Segmented';
import { SWATCH } from '../components/swatches';
import { useToast } from '../components/Toast';
import { formatCalendarDate } from '../i18n/format';
import { moonReading } from '../oracle/factors';
import { isNative, shareFooter, shareOrigin } from '../platform/native';
import { upcomingOccasions } from '../platform/occasions';
import { rashifalLink, readRashifalLink } from '../platform/rashifalLink';
import type { Profile } from '../state/model';
import { currentPlaceOf, kundliOf, useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

type When = 'today' | 'tomorrow';

const SIGNS = Array.from({ length: 12 }, (_, sign) => sign);
const AREAS: AreaKey[] = ['love', 'career', 'money', 'health'];
const subscribeHash = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};
const readHash = () => window.location.hash;

interface Props {
  profile?: Profile;
  /** Set when it opens from the welcome screen, before there is a profile. */
  onBack?: () => void;
  onFindRashi?: () => void;
  onAsk?: () => void;
}

/** Today's and tomorrow's reading for all twelve Moon signs, the user's own one first. */
export function Rashifal(props: Props) {
  const hash = useSyncExternalStore(subscribeHash, readHash);
  return <Reading key={hash} link={readRashifalLink(hash)} {...props} />;
}

function Reading({ profile, onBack, onFindRashi, onAsk, link }: Props & { link: ReturnType<typeof readRashifalLink> }) {
  const { t, names, content, lang } = useI18n();
  const { data, dispatch } = useStore();
  const toast = useToast();
  const [devicePlace] = useState(deviceReadingPlace);
  const city = profile ? currentPlaceOf(data, profile) : data.settings.currentPlace;
  const place = city ?? devicePlace;
  const own = profile ? kundliOf(profile).planets.moon.sign : data.settings.savedRashi ?? null;
  const [when, setWhen] = useState<When | null>(link ? null : 'today');
  const [picked, setPicked] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(!link && own === null);
  const [choosingCity, setChoosingCity] = useState(false);
  const [managingReminders, setManagingReminders] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const sign = picked ?? link?.sign ?? own ?? 0;
  const now = useNow();
  const today = zonedDate(now, place.tz);
  const occasions = upcomingOccasions(data.settings.occasions, now);
  const date = when === 'tomorrow' ? addDays(today, 1) : when === null && link ? link.date : today;
  const reading = useMemo(() => forecastFor({ sign, nakshatra: null }, date, place), [sign, date, place]);
  const allReadings = useMemo(() => expanded
    ? SIGNS.map((rashi) => forecastFor({ sign: rashi, nakshatra: null }, date, place)) : null, [expanded, date, place]);
  const headline = moonReading(content, reading);
  const title = t.rashifal.title[when ?? 'shared'];
  const rashi = t.rashifal.name(names.rashis[sign]);
  const url = () => rashifalLink(shareOrigin(), sign, date);

  const choose = (next: number) => {
    setPicked(next);
    if (!profile) dispatch({ type: 'settings', patch: { savedRashi: next } });
    setExpanded(false);
    toggle.current?.focus({ preventScroll: true });
  };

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
        message: `${t.rashifal.message(rashi, title, reading.overall, headline.title)}\n${url()}`,
      });
      if (outcome === 'saved') toast(t.today.cardSaved);
      else if (outcome === 'failed') toast(t.today.cardFailed);
    } catch {
      toast(t.today.cardFailed);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      toast(t.common.copied);
    } catch {
      toast(t.common.error);
    }
  };

  const screen = (
    <Page title={title} subtitle={formatCalendarDate(date, lang)}>
      <Segmented label={t.rashifal.when} hideLabel slide value={when} onChange={setWhen}
        options={[{ value: 'today', label: t.rashifal.today }, { value: 'tomorrow', label: t.rashifal.tomorrow }]} />
      <article className="card rashi-card">
        <div className="rashi-head" aria-live="polite" key={`${sign}|${date}`}>
          <div>
            <p className="eyebrow">{lang === 'en' ? `${rashi} · ${names.signs[sign]}` : rashi}</p>
            <h2>{headline.title}</h2>
            <p>{headline.text}</p>
          </div>
          <ScoreRing value={reading.overall} label={title} size={60} />
        </div>
        <ReadingChange reading={reading} sign={sign} nakshatra={null} place={place} />
        {city ? <DailyPlan place={city} date={date} onCity={() => setChoosingCity(true)} />
          : <button type="button" className="link-btn daily-city-button" onClick={() => setChoosingCity(true)}>
            <MapPin size={16} aria-hidden />{t.daily.chooseCity}
          </button>}
        <div className="rashi-actions">
          <button ref={toggle} type="button" className="btn btn-ghost" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {t.daily.otherSigns}<ChevronDown size={16} aria-hidden />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => void share()} aria-label={t.rashifal.share}><Share2 aria-hidden /></button>
          <button type="button" className="btn btn-ghost" onClick={() => void copy()} aria-label={t.daily.copyLink}><Link2 aria-hidden /></button>
        </div>
      </article>

      {allReadings && (
        <div className="card">
          {!profile && <p className="muted small">{t.daily.choose}</p>}
          <div className="rashi-grid" role="group" aria-label={t.rashifal.pick}>
            {SIGNS.map((s) => (
              <button key={s} type="button" className="rashi-tile" aria-pressed={s === sign} onClick={() => choose(s)}>
                <strong>{names.rashis[s]}</strong>
                {lang === 'en' && <small>{names.signs[s]}</small>}
                <span><span className={`dot ${scoreTone(allReadings[s].overall)}`} aria-hidden />{allReadings[s].overall}</span>
                {s === own && <em>{t.rashifal.yours}</em>}
              </button>
            ))}
          </div>
        </div>
      )}
      {onFindRashi && <div className="rashi-actions">
        <button type="button" className="btn btn-primary" onClick={onFindRashi}>{own === null ? t.rashifal.find : t.daily.makeKundli}</button>
        {onAsk && <button type="button" className="btn btn-ghost" onClick={onAsk}><Sparkles aria-hidden />{t.firstChat.open}</button>}
      </div>}
      <section className="card">
        <h2>{t.today.areasTitle}</h2>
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
      </section>
      <p className="muted small">{t.rashifal.basis}</p>
      {isNative && !profile && (occasions.length > 0 || managingReminders) && (
        <>
          <button type="button" className="link-btn" onClick={() => setManagingReminders(true)}>{t.daily.alerts}</button>
          <Dialog open={managingReminders} onClose={() => setManagingReminders(false)} title={t.daily.alerts}>
            <OccasionList items={occasions} now={now} />
          </Dialog>
        </>
      )}
      <Dialog open={choosingCity} onClose={() => setChoosingCity(false)} title={t.daily.timingCity}>
        <PlaceSearch label={t.daily.timingCity} value={city} onChange={(next) => {
          if (!next) return;
          dispatch({ type: 'settings', patch: { currentPlace: next } });
          setChoosingCity(false);
        }} />
      </Dialog>
    </Page>
  );

  if (!onBack) return screen;
  return (
    <main className="main standalone">
      <div className="guest-nav">
        <button type="button" className="link-btn" onClick={onBack}><ArrowLeft aria-hidden />{t.daily.welcome}</button>
        <button type="button" className="link-btn" lang={lang === 'en' ? 'hi' : 'en'}
          onClick={() => dispatch({ type: 'settings', patch: { lang: lang === 'en' ? 'hi' : 'en' } })}>
          {lang === 'en' ? 'हिन्दी' : 'English'}
        </button>
      </div>
      {screen}
    </main>
  );
}
