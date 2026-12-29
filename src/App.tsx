import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { useAutoBackup } from './cloud/useAutoBackup';
import { DailyWidgetSync } from './components/DailyWidgetSync';
import { Dialog } from './components/Dialog';
import { Layout } from './components/Layout';
import { PrivacySummary } from './components/PrivacySummary';
import { Starfield } from './components/Starfield';
import { useToast } from './components/Toast';
import { Intro } from './intro/Intro';
import { openingHome, openingMode, REPLAY_EVENT } from './intro/opening';
import { startAds } from './platform/ads';
import { applyMotion } from './platform/motion';
import { isNative, initBackButton, onReminderOpened, setSystemBars } from './platform/native';
import { syncOccasions } from './platform/occasions';
import { enablePush, onPushOpened } from './platform/push';
import { syncReminders } from './platform/reminders';
import { screenChanged } from './platform/updates';
import { Landing } from './screens/Landing';
import { Onboarding } from './screens/Onboarding';
import { Today } from './screens/Today';
import { currentPlaceOf, useActiveProfile, useI18n, useStore } from './state/store';

// Everything past the first screen loads on demand, then is preloaded while the app is idle.
const load = {
  About: () => import('./screens/About'),
  Ask: () => import('./screens/Ask'),
  Calendar: () => import('./screens/Calendar'),
  Kundli: () => import('./screens/Kundli'),
  Match: () => import('./screens/Match'),
  More: () => import('./screens/More'),
  Muhurat: () => import('./screens/Muhurat'),
  Numerology: () => import('./screens/Numerology'),
  Panchang: () => import('./screens/Panchang'),
  Profiles: () => import('./screens/Profiles'),
  Rashifal: () => import('./screens/Rashifal'),
  Settings: () => import('./screens/Settings'),
  Sky: () => import('./screens/Sky'),
  Tarot: () => import('./screens/Tarot'),
};
const About = lazy(() => load.About().then((m) => ({ default: m.About })));
const Ask = lazy(() => load.Ask().then((m) => ({ default: m.Ask })));
const Calendar = lazy(() => load.Calendar().then((m) => ({ default: m.Calendar })));
const Kundli = lazy(() => load.Kundli().then((m) => ({ default: m.Kundli })));
const Match = lazy(() => load.Match().then((m) => ({ default: m.Match })));
const More = lazy(() => load.More().then((m) => ({ default: m.More })));
const Muhurat = lazy(() => load.Muhurat().then((m) => ({ default: m.Muhurat })));
const Numerology = lazy(() => load.Numerology().then((m) => ({ default: m.Numerology })));
const Panchang = lazy(() => load.Panchang().then((m) => ({ default: m.Panchang })));
const Profiles = lazy(() => load.Profiles().then((m) => ({ default: m.Profiles })));
const Rashifal = lazy(() => load.Rashifal().then((m) => ({ default: m.Rashifal })));
const Settings = lazy(() => load.Settings().then((m) => ({ default: m.Settings })));
const Sky = lazy(() => load.Sky().then((m) => ({ default: m.Sky })));
const Tarot = lazy(() => load.Tarot().then((m) => ({ default: m.Tarot })));

/** Loads one screen per idle moment, so navigation is instant without slowing startup. */
function usePreloadScreens() {
  useEffect(() => {
    const queue = Object.values(load);
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 500));
    let cancelled = false;
    const next = () => {
      const task = queue.shift();
      if (task && !cancelled) void task().catch(() => {}).finally(() => idle(next));
    };
    const timer = setTimeout(() => idle(next), 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);
}

function ScrollToTop() {
  const { pathname } = useLocation();
  const shown = useRef(pathname);
  // Braces matter: newer browsers return a Promise from scrollTo, which must not become the effect cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (shown.current !== pathname) screenChanged();
    shown.current = pathname;
  }, [pathname]);
  return null;
}

function useAppEffects() {
  const { data } = useStore();
  const { t } = useI18n();
  const toast = useToast();
  const { theme, lang, reminder, motion } = data.settings;
  const profile = useActiveProfile();
  const place = profile && currentPlaceOf(data, profile);
  useAutoBackup();

  useEffect(() => applyMotion(motion), [motion]);

  useEffect(() => {
    // Read before the first paint of the next load (see vite.config.ts).
    try {
      localStorage.setItem('nakshatra.theme', theme);
    } catch { /* storage blocked: the next load starts dark */ }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#020207' : '#f5f4fa');
      setSystemBars(dark);
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => initBackButton(), []);
  useEffect(() => onReminderOpened((route) => { window.location.hash = `#${route}`; }), []);
  useEffect(() => onPushOpened((route) => { window.location.hash = `#/${route}`; }), []);

  useEffect(() => {
    // Also refreshes the push token on every start.
    if (data.settings.announcements) void enablePush(t.notification.announcements).catch(() => {});
  }, [data.settings.announcements, t]);

  useEffect(() => {
    if (!isNative) return;
    void syncReminders(profile && place ? { profile, place } : null, { reminder, lang });
  }, [profile, reminder, lang, place]);

  const occasions = data.settings.occasions;
  useEffect(() => {
    if (!isNative) return;
    let active = true;
    void syncOccasions(occasions, t.daily.alerts).catch((error: unknown) => {
      console.warn('Could not schedule occasion reminders', error);
      if (active && occasions) toast(t.daily.alertError);
    });
    return () => { active = false; };
  }, [occasions, t.daily.alerts, t.daily.alertError, toast]);
}

/** The cinematic flight over the app while it gets ready underneath. */
function useOpening() {
  const { data, dispatch } = useStore();
  const latest = useRef(data);
  useEffect(() => {
    latest.current = data;
  }, [data]);
  const [opening, setOpening] = useState(() => {
    const mode = openingMode(data);
    return mode && { mode, home: openingHome(data), run: 0 };
  });
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const replay = () => {
      setArrived(false);
      setOpening({ mode: 'full', home: openingHome(latest.current), run: Date.now() });
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  const arrive = useCallback(() => setArrived(true), []);
  const done = useCallback(() => {
    setOpening(null);
    dispatch({ type: 'settings', patch: { introSeen: true } });
  }, [dispatch]);

  const shell = opening && !arrived ? 'shell shell-waiting' : arrived ? 'shell shell-arriving' : 'shell';
  return { opening, shell, arrive, done };
}

function Screens() {
  const profile = useActiveProfile()!;
  const { t } = useI18n();
  const fallback = <p className="loading-row"><span className="loader" aria-hidden />{t.common.loading}</p>;

  return (
    <Routes>
      <Route path="/welcome" element={<Tour />} />
      <Route element={<Layout><Suspense fallback={fallback}><Outlet /></Suspense></Layout>}>
        <Route path="/" element={<Today key={profile.id} profile={profile} />} />
        <Route path="/kundli" element={<Kundli key={profile.id} profile={profile} />} />
        <Route path="/ask" element={<Ask key={profile.id} profile={profile} />} />
        <Route path="/match" element={<Match />} />
        <Route path="/more" element={<More />} />
        <Route path="/rashifal" element={<Rashifal key={profile.id} profile={profile} />} />
        <Route path="/sky" element={<Sky key={profile.id} profile={profile} />} />
        <Route path="/tarot" element={<Tarot key={profile.id} profile={profile} />} />
        <Route path="/numerology" element={<Numerology key={profile.id} profile={profile} />} />
        <Route path="/panchang" element={<Panchang profile={profile} />} />
        <Route path="/calendar" element={<Calendar profile={profile} />} />
        <Route path="/muhurat" element={<Muhurat profile={profile} />} />
        <Route path="/profiles" element={<Profiles />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

/** The website's landing page, revisited from About. */
function Tour() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [privacy, setPrivacy] = useState(false);
  return (
    <>
      <Landing startLabel={t.landing.open} onStart={() => navigate('/')} onAsk={() => navigate('/ask')} onPrivacy={() => setPrivacy(true)} />
      <Dialog open={privacy} onClose={() => setPrivacy(false)} title={t.about.privacyTitle}>
        <PrivacySummary />
      </Dialog>
    </>
  );
}

export function App() {
  useAppEffects();
  usePreloadScreens();
  const profile = useActiveProfile();
  const { t } = useI18n();
  const { opening, shell, arrive, done } = useOpening();
  const adsAllowed = !!profile && !opening;

  // Ads wait for the opening to finish and the first screen to settle.
  useEffect(() => {
    if (!adsAllowed) return;
    const timer = setTimeout(() => void startAds(), 3000);
    return () => clearTimeout(timer);
  }, [adsAllowed]);

  return (
    <>
      <Starfield />
      <DailyWidgetSync />
      <div className={shell} inert={!!opening && shell === 'shell shell-waiting'}>
        {profile ? (
          <HashRouter>
            <ScrollToTop />
            <Screens />
          </HashRouter>
        ) : <Onboarding />}
      </div>
      {opening && (
        <Intro key={opening.run} mode={opening.mode} home={opening.home} tagline={t.intro.tagline} skipLabel={t.intro.skip}
          onArrive={arrive} onDone={done} />
      )}
    </>
  );
}
