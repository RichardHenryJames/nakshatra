import { describe, expect, it } from 'vitest';
import { LIMITS, bannerScreen, dayKey, historyFor, interstitialDue, type InterstitialInput } from '../../src/platform/adPolicy';

const NOON = new Date(2026, 11, 28, 12, 0).getTime();
const base = (over: Partial<InterstitialInput> = {}): InterstitialInput => ({
  now: NOON,
  openedAt: NOON - LIMITS.firstAfterMs,
  views: LIMITS.everyViews,
  viewsAtLastShow: 0,
  history: historyFor(null, NOON),
  busy: false,
  ...over,
});

describe('banner screens', () => {
  it('carry the banner on reading screens only', () => {
    for (const path of ['/', '/rashifal', '/panchang', '/kundli', '/more']) expect(bannerScreen(path)).toBe(true);
    for (const path of ['/ask', '/match', '/profiles', '/settings', '/about', '/welcome']) expect(bannerScreen(path)).toBe(false);
  });
});

describe('full-screen ads', () => {
  it('wait for the app to have been open a while', () => {
    expect(interstitialDue(base())).toBe(true);
    expect(interstitialDue(base({ openedAt: NOON - LIMITS.firstAfterMs + 1 }))).toBe(false);
  });

  it('wait for enough screens since the last one', () => {
    expect(interstitialDue(base({ views: LIMITS.everyViews - 1 }))).toBe(false);
    expect(interstitialDue(base({ views: 12, viewsAtLastShow: 12 - LIMITS.everyViews + 1 }))).toBe(false);
    expect(interstitialDue(base({ views: 12, viewsAtLastShow: 12 - LIMITS.everyViews }))).toBe(true);
  });

  it('keep a gap between two ads', () => {
    const recent = { ...historyFor(null, NOON), lastShownAt: NOON - LIMITS.gapMs + 1, shownToday: 1 };
    expect(interstitialDue(base({ history: recent }))).toBe(false);
    expect(interstitialDue(base({ history: { ...recent, lastShownAt: NOON - LIMITS.gapMs } }))).toBe(true);
  });

  it('stop at the daily limit, and start again the next day', () => {
    const full = { day: dayKey(NOON), shownToday: LIMITS.perDay, lastShownAt: NOON - 10 * LIMITS.gapMs };
    expect(interstitialDue(base({ history: full }))).toBe(false);
    const tomorrow = NOON + 24 * 3_600_000;
    expect(historyFor(full, tomorrow).shownToday).toBe(0);
    expect(interstitialDue(base({ now: tomorrow, openedAt: tomorrow - LIMITS.firstAfterMs, history: historyFor(full, tomorrow) }))).toBe(true);
  });

  it('never interrupt a dialog or a running ad', () => {
    expect(interstitialDue(base({ busy: true }))).toBe(false);
  });

  it('survive damaged saved history', () => {
    expect(historyFor({ day: dayKey(NOON), shownToday: Number.NaN, lastShownAt: undefined }, NOON)).toEqual({
      day: dayKey(NOON), shownToday: 0, lastShownAt: 0,
    });
  });
});
