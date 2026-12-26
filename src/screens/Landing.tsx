import { Check, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { PLANETS } from '../astro/constants';
import { skyAt } from '../astro/sky';
import { Art, PlanetArt } from '../components/Art';
import { Horizon } from '../components/Horizon';
import { Logo } from '../components/Logo';
import { PlayBadge } from '../components/PlayBadge';
import { Segmented } from '../components/Segmented';
import { SkyWheel } from '../components/SkyWheel';
import { formatDegree } from '../i18n/format';
import { deviceReducesMotion } from '../platform/motion';
import { isNative } from '../platform/native';
import { PLAY_TRADEMARK, SEO_PAGES, pagePath, type PageLang } from '../seo/links';
import { useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

interface Props {
  startLabel: string;
  onStart: () => void;
  onAsk: () => void;
  onRestore?: () => void;
  onPrivacy: () => void;
}

/** Links to the website's own pages; the installed apps have no use for them. */
function PageLinks({ lang, label, className, linkClass, featured }: {
  lang: PageLang; label: string; className: string; linkClass?: string; featured?: boolean;
}) {
  if (isNative) return null;
  return (
    <nav className={className} aria-label={label}>
      {SEO_PAGES.filter((p) => !featured || p.featured).map((p) => (
        <a key={p.slug} className={linkClass} href={`${import.meta.env.BASE_URL}${pagePath(p.slug, lang)}`}>{p.label[lang]}</a>
      ))}
    </nav>
  );
}

export function Landing({ startLabel, onStart, onAsk, onRestore, onPrivacy }: Props) {
  const { data, dispatch } = useStore();
  const { t, names, lang } = useI18n();
  const now = useNow();
  const bodies = useMemo(() => skyAt(now), [now]);
  const summary = bodies.map((b) => t.sky.inSign(names.planets[b.planet], names.signs[b.sign])).join(', ');

  return (
    <div className="welcome">
      <header className="landing-nav">
        <div className="brand"><Logo size={32} /><span>{t.appName}</span></div>
        <PageLinks lang={lang} label={t.landing.popular} className="landing-links" featured />
        <div className="landing-tools">
          {onRestore && <button type="button" className="link-btn nav-restore" onClick={onRestore}>{t.landing.restore}</button>}
          <Segmented label="Language / भाषा" hideLabel value={lang} onChange={(next) => dispatch({ type: 'settings', patch: { lang: next } })}
            options={[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }]} />
        </div>
      </header>
      <main>
        <section className="landing-hero">
          <p className="eyebrow">{t.onboarding.tagline}</p>
          <h1 className="display">{t.landing.title} <span className="gradient-text">{t.landing.accent}</span></h1>
          <p className="lead">{t.landing.lead}</p>
          <div className="landing-cta">
            <button type="button" className="btn btn-primary" onClick={onStart}>{startLabel}</button>
            <button type="button" className="btn btn-ghost" onClick={onAsk}><Sparkles aria-hidden />{t.firstChat.open}</button>
          </div>
          <p className="muted small">{t.landing.platforms}</p>
          <PlayBadge />
          {(data.settings.motion ?? 'auto') === 'auto' && deviceReducesMotion() && (
            <p className="muted small">
              {t.landing.motionOff}{' '}
              <button type="button" className="link-btn" onClick={() => dispatch({ type: 'settings', patch: { motion: 'on' } })}>{t.landing.motionOn}</button>
            </p>
          )}
          {onRestore && <button type="button" className="link-btn hero-restore" onClick={onRestore}>{t.backup.have}</button>}
          <PageLinks lang={lang} label={t.landing.popular} className="chips chips-scroll landing-chips" linkClass="chip" featured />
          <Horizon className="hero-earth" eager />
        </section>

        <section id="explore" className="landing-section">
          <p className="eyebrow">{t.landing.skyEyebrow}</p>
          <h2>{t.landing.skyTitle}</h2>
          <p>{t.landing.skyText}</p>
          <div className="landing-split">
            <div className="card wheel-card reveal">
              <SkyWheel bodies={bodies} label={t.sky.wheel(summary)} />
            </div>
            <ul className="list card reveal">
              {PLANETS.map((planet) => {
                const body = bodies.find((b) => b.planet === planet)!;
                return (
                  <li key={planet} className="list-item">
                    <PlanetArt planet={planet} />
                    <span className="grow">{names.planets[planet]}</span>
                    <span className="muted small">{names.signs[body.sign]} {formatDegree(body.degree)}{body.retrograde ? ' ℞' : ''}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="landing-section">
          <h2>{t.landing.featuresTitle}</h2>
          <ul className="feature-grid">
            {t.landing.features.map((f) => (
              <li key={f.title} className="reveal">
                <Art name={f.art} className="" />
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-section">
          <p className="eyebrow">{t.landing.honestEyebrow}</p>
          <h2>{t.landing.honestTitle}</h2>
          <ul className="features reveal">
            {t.landing.honest.map((line) => <li key={line}><Check aria-hidden />{line}</li>)}
          </ul>
          <div className="landing-cta" style={{ justifyContent: 'flex-start', marginTop: 28 }}>
            <button type="button" className="btn btn-primary" onClick={onStart}>{t.landing.create}</button>
            <PlayBadge />
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <PageLinks lang={lang} label={t.landing.popular} className="footer-links" />
        <p>{t.landing.footer}</p>
        <p className="small">
          {t.landing.earthCredit} · <button type="button" className="link-btn" onClick={onPrivacy}>{t.onboarding.privacyLink}</button>
        </p>
        {!isNative && <p className="small play-mark">{PLAY_TRADEMARK[lang]}</p>}
      </footer>
    </div>
  );
}
