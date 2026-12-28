import { bannerScreen, historyFor, interstitialDue, type AdHistory } from './adPolicy';
import { isNative } from './native';

/** Google AdMob, Android only. The website has no ads. */
const load = () => import('@capacitor-community/admob');

// Test builds use Google's sample units, so nobody taps a live ad while testing.
const TEST = import.meta.env.VITE_ADS_TEST === '1';
const UNITS = TEST
  ? { banner: 'ca-app-pub-3940256099942544/9214589741', interstitial: 'ca-app-pub-3940256099942544/1033173712' }
  : { banner: 'ca-app-pub-2225161543339119/4263394500', interstitial: 'ca-app-pub-2225161543339119/6115532222' };

const HISTORY_KEY = 'nakshatra.ads';
const RETRIES = 3;
const RETRY_MS = 90_000;

const openedAt = Date.now();
let started = false;
let ready = false;
let route = '/';
let dialogOpen = false;
let banner: 'none' | 'shown' | 'hidden' = 'none';
let interstitial: 'idle' | 'loading' | 'ready' = 'idle';
let showing = false;
let views = 0;
let viewsAtLastShow = 0;
let queue: Promise<void> = Promise.resolve();

function readHistory(now: number): AdHistory {
  try {
    return historyFor(JSON.parse(localStorage.getItem(HISTORY_KEY) ?? 'null') as Partial<AdHistory> | null, now);
  } catch {
    return historyFor(null, now);
  }
}

function writeHistory(history: AdHistory) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch { /* storage blocked: the limits still hold for this session */ }
}

/** The tab bar and the page lift by the height of the banner, so nothing sits behind it. */
function setAdHeight(px: number) {
  document.documentElement.style.setProperty('--ad-h', `${Math.max(0, Math.round(px))}px`);
}

function syncBanner() {
  queue = queue
    .then(async () => {
      if (!ready) return;
      const { AdMob, BannerAdPosition, BannerAdSize } = await load();
      const want = bannerScreen(route) && !dialogOpen;
      if (want && banner === 'none') {
        banner = 'shown';
        await AdMob.showBanner({
          adId: UNITS.banner, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, isTesting: TEST,
        });
      } else if (want && banner === 'hidden') {
        banner = 'shown';
        await AdMob.resumeBanner();
      } else if (!want && banner === 'shown') {
        banner = 'hidden';
        await AdMob.hideBanner();
      }
    })
    .catch(() => {
      banner = 'none';
      setAdHeight(0);
    });
}

async function prepareInterstitial() {
  if (interstitial !== 'idle') return;
  interstitial = 'loading';
  try {
    const { AdMob } = await load();
    await AdMob.prepareInterstitial({ adId: UNITS.interstitial, isTesting: TEST });
    interstitial = 'ready';
  } catch {
    interstitial = 'idle';
  }
}

async function maybeShowInterstitial() {
  const now = Date.now();
  const history = readHistory(now);
  const busy = showing || dialogOpen || document.visibilityState !== 'visible';
  if (!interstitialDue({ now, openedAt, views, viewsAtLastShow, history, busy })) return;
  if (interstitial !== 'ready') {
    void prepareInterstitial();
    return;
  }
  interstitial = 'idle';
  showing = true;
  viewsAtLastShow = views;
  writeHistory({ ...history, shownToday: history.shownToday + 1, lastShownAt: now });
  try {
    const { AdMob } = await load();
    await AdMob.showInterstitial();
  } catch {
    showing = false;
  }
}

/** Called on every screen change. Does nothing until `startAds` has finished, and never on the web. */
export function adsScreen(pathname: string) {
  route = pathname;
  if (!ready) return;
  dialogOpen = !!document.querySelector('dialog[open]');
  syncBanner();
  if (bannerScreen(pathname)) {
    views += 1;
    void maybeShowInterstitial();
  }
}

/** Asks for consent where the law requires it, then starts the ads. Safe to call more than once. */
export async function startAds(attempt = 0): Promise<void> {
  if (!isNative || started) return;
  started = true;
  try {
    const plugin = await load();
    const { AdMob, AdmobConsentStatus, BannerAdPluginEvents, InterstitialAdPluginEvents, MaxAdContentRating } = plugin;
    let info = await AdMob.requestConsentInfo();
    if (info.status === AdmobConsentStatus.REQUIRED && info.isConsentFormAvailable) info = await AdMob.showConsentForm();
    if (!info.canRequestAds) return;

    await AdMob.initialize({
      initializeForTesting: TEST,
      maxAdContentRating: MaxAdContentRating.Teen,
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
    });
    const next = () => {
      showing = false;
      void prepareInterstitial();
    };
    await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => setAdHeight(height));
    await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, next);
    await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, next);

    // A dialog opening over the page must not sit behind the banner.
    new MutationObserver(() => {
      const open = !!document.querySelector('dialog[open]');
      if (open === dialogOpen) return;
      dialogOpen = open;
      syncBanner();
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

    ready = true;
    syncBanner();
    void prepareInterstitial();
  } catch {
    // The consent check fails offline, and for a while after AdMob registers a new app. Ads need it, so try again a
    // little later; the app works the same without them.
    started = false;
    if (attempt < RETRIES) setTimeout(() => void startAds(attempt + 1), RETRY_MS * (attempt + 1));
  }
}

/** Whether the person can reopen their ad choices (required in some regions). */
export async function adPrivacyRequired(): Promise<boolean> {
  if (!isNative) return false;
  try {
    const { AdMob } = await load();
    // The plugin does not export this enum, only the field that holds it.
    return String((await AdMob.requestConsentInfo()).privacyOptionsRequirementStatus) === 'REQUIRED';
  } catch {
    return false;
  }
}

export async function showAdPrivacyChoices(): Promise<void> {
  const { AdMob } = await load();
  await AdMob.showPrivacyOptionsForm();
}
