/** Where and how often the Android app may show ads. Pure, so every rule can be tested without a phone. */

/** Reading screens carry the banner. Never the chat, and never a screen with a form or a keyboard. */
const BANNER_SCREENS = new Set([
  '/', '/rashifal', '/panchang', '/calendar', '/muhurat', '/tarot', '/numerology', '/sky', '/kundli', '/more',
]);

export const bannerScreen = (pathname: string): boolean => BANNER_SCREENS.has(pathname);

export const LIMITS = {
  /** No full-screen ad until the app has been open this long. */
  firstAfterMs: 2 * 60_000,
  /** Reading screens opened between two full-screen ads. */
  everyViews: 5,
  gapMs: 3 * 60_000,
  perDay: 4,
} as const;

export interface AdHistory {
  /** Local calendar day the count belongs to. */
  day: string;
  shownToday: number;
  /** 0 when no full-screen ad has been shown yet. */
  lastShownAt: number;
}

export const dayKey = (now: number): string => {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** The history as it stands today: yesterday's count does not carry over. */
export function historyFor(saved: Partial<AdHistory> | null, now: number): AdHistory {
  const day = dayKey(now);
  const fresh = saved?.day === day;
  return {
    day,
    shownToday: fresh ? Math.max(0, Number(saved?.shownToday) || 0) : 0,
    lastShownAt: Number(saved?.lastShownAt) || 0,
  };
}

export interface InterstitialInput {
  now: number;
  openedAt: number;
  /** Reading screens opened since the app started, and the count when the last full-screen ad was shown. */
  views: number;
  viewsAtLastShow: number;
  history: AdHistory;
  /** A dialog is open, the app is in the background, or another ad is already on screen. */
  busy: boolean;
}

export function interstitialDue({ now, openedAt, views, viewsAtLastShow, history, busy }: InterstitialInput): boolean {
  if (busy) return false;
  if (history.shownToday >= LIMITS.perDay) return false;
  if (now - openedAt < LIMITS.firstAfterMs) return false;
  if (history.lastShownAt && now - history.lastShownAt < LIMITS.gapMs) return false;
  return views - viewsAtLastShow >= LIMITS.everyViews;
}
