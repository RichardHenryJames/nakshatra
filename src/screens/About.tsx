import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '../components/Logo';
import { Page } from '../components/Page';
import { PlayBadge } from '../components/PlayBadge';
import { PrivacySummary } from '../components/PrivacySummary';
import { isNative } from '../platform/native';
import { useI18n } from '../state/store';

const CREDITS = [
  'Astronomy Engine by Don Cross (MIT)',
  'Earth imagery: NASA Earth Observatory (Blue Marble Next Generation, Black Marble)',
  'Planet, tarot and nebula art: generated with AI for Nakshatra',
  'Place data © GeoNames, CC BY 4.0',
  'Space Grotesk typeface (SIL OFL 1.1)',
  'Lucide icons (ISC)',
  'React, React Router, Capacitor (MIT)',
];

export function About() {
  const { t } = useI18n();
  return (
    <Page title={t.about.title}>
      <section className="card about-brand">
        <Logo size={64} />
        <div>
          <h2>{t.appName}</h2>
          <p className="muted">{t.about.version} {__APP_VERSION__}</p>
        </div>
        <p>{t.about.what}</p>
        {!isNative && (
          <>
            <p className="center"><PlayBadge /></p>
            <p><Link to="/welcome" className="link-btn">{t.landing.tour}<ChevronRight aria-hidden /></Link></p>
          </>
        )}
      </section>
      <section className="card">
        <h2>{t.about.privacyTitle}</h2>
        <PrivacySummary />
        {!isNative && (
          <p><a href={`${import.meta.env.BASE_URL}privacy.html`} target="_blank" rel="noopener">{t.about.policy}</a></p>
        )}
      </section>
      <section className="card">
        <h2>{t.about.credits}</h2>
        <ul className="bullets">{CREDITS.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>
    </Page>
  );
}
