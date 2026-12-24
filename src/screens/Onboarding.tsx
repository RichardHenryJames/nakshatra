import { Check } from 'lucide-react';
import { useState } from 'react';
import { deviceTimeZone, sameClock } from '../astro/time';
import { backupAvailable } from '../cloud/backup';
import { BirthForm } from '../components/BirthForm';
import { Dialog } from '../components/Dialog';
import { Horizon } from '../components/Horizon';
import { Logo } from '../components/Logo';
import { PrivacySummary } from '../components/PrivacySummary';
import { RestoreDialog } from '../components/RestoreDialog';
import { Segmented } from '../components/Segmented';
import { largestCityIn, preloadPlaces } from '../data/places';
import { intent } from '../platform/intent';
import { inviteInHash } from '../platform/invite';
import { isElectron, isNative } from '../platform/native';
import type { Profile } from '../state/model';
import { useI18n, useStore } from '../state/store';
import { Landing } from './Landing';

export const newProfile = (details: Omit<Profile, 'id'>): Profile => ({ ...details, id: crypto.randomUUID() });

export function Onboarding() {
  const { dispatch } = useStore();
  const { t, lang } = useI18n();
  const invite = inviteInHash(window.location.hash);
  // Visitors from a search page or an invite go straight to the form and keep their destination.
  const direct = intent.fromSearch || !!invite;
  const [step, setStep] = useState<'welcome' | 'details'>(direct ? 'details' : 'welcome');
  const [privacy, setPrivacy] = useState(false);
  const [restore, setRestore] = useState(false);
  // The website introduces itself first; installed apps go straight to the welcome card.
  const isWeb = !isNative && !isElectron;

  const finish = (details: Omit<Profile, 'id'>) => {
    // Start on Today even if data was deleted from another screen.
    if (!direct) window.location.hash = '#/';
    intent.fromSearch = false;
    dispatch({ type: 'addProfile', profile: newProfile(details), activate: true });
    // Someone living abroad gets daily timings for where their phone is, not their birth city.
    const zone = deviceTimeZone();
    if (sameClock(zone, details.place.tz, Date.now())) return;
    void preloadPlaces().then((index) => {
      const city = largestCityIn(index, zone, Date.now());
      if (city) dispatch({ type: 'settings', patch: { currentPlace: city } });
    }).catch(() => {});
  };

  const start = () => {
    window.scrollTo(0, 0);
    setStep('details');
  };

  const dialogs = (
    <>
      <Dialog open={privacy} onClose={() => setPrivacy(false)} title={t.about.privacyTitle}>
        <PrivacySummary />
      </Dialog>
      <RestoreDialog open={restore} onClose={() => setRestore(false)} />
    </>
  );

  if (step === 'welcome' && isWeb) {
    return (
      <>
        <Landing startLabel={t.onboarding.getStarted} onStart={start} onPrivacy={() => setPrivacy(true)}
          onRestore={backupAvailable ? () => setRestore(true) : undefined} />
        {dialogs}
      </>
    );
  }

  return (
    <main className="welcome onboarding">
      <div className={`onboarding-card ${step === 'details' ? 'panel' : 'onboarding-welcome'}`} key={step}>
        {step === 'welcome' ? (
          <>
            <Logo size={84} />
            <h1 className="wordmark">{t.appName}</h1>
            <p className="lead">{t.onboarding.tagline}</p>
            <ul className="features">
              {t.onboarding.features.map((f) => <li key={f}><Check aria-hidden />{f}</li>)}
            </ul>
            <Segmented label="Language / भाषा" value={lang} onChange={(next) => dispatch({ type: 'settings', patch: { lang: next } })}
              options={[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }]} />
            <button type="button" className="btn btn-primary btn-block" onClick={start}>{t.onboarding.getStarted}</button>
            {backupAvailable && <button type="button" className="link-btn" style={{ alignSelf: 'center' }} onClick={() => setRestore(true)}>{t.backup.have}</button>}
          </>
        ) : (
          <>
            <h1>{t.onboarding.detailsTitle}</h1>
            {invite && <p className="notice">{t.onboarding.invited(invite.name)}</p>}
            <p className="muted">{t.onboarding.detailsHint}</p>
            <BirthForm submitLabel={t.common.continue} onCancel={() => setStep('welcome')} onSubmit={finish} />
          </>
        )}
        <p className="consent">
          {t.onboarding.consent}{' '}
          <button type="button" className="link-btn" onClick={() => setPrivacy(true)}>{t.onboarding.privacyLink}</button>{t.onboarding.consentEnd}
        </p>
      </div>
      <Horizon className="hero-earth" eager />
      {dialogs}
    </main>
  );
}
