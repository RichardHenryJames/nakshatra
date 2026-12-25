import type { Page } from '@playwright/test';
import { expect, test } from './helpers';

const place = (name: string, lat: number, lon: number) => ({ name, region: name, country: 'India', lat, lon, tz: 'Asia/Kolkata' });
// A very long name and an unknown birth time stress every layout.
const data = (lang: string) => ({
  version: 1,
  settings: { lang, theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, cloudAi: false, opening: 'off', introSeen: true },
  activeProfileId: 'a',
  profiles: [
    { id: 'a', name: 'Venkatanarasimharajuvaripeta Aishwarya', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place: place('Patna', 25.594, 85.136) },
    { id: 'b', name: 'Rahul', relation: 'partner', date: '1993-11-23', time: '', timeAccuracy: 'unknown', place: place('Delhi', 28.652, 77.231) },
  ],
  chats: {},
});

const ROUTES = ['', 'kundli', 'kundli?tab=planets', 'kundli?tab=dasha', 'kundli?tab=insights', 'ask', 'match', 'rashifal', 'sky',
  'tarot', 'numerology', 'panchang', 'calendar', 'muhurat', 'profiles', 'settings', 'about', 'more', 'welcome'];
const VIEWPORTS = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }];

/** Finds sideways scrolling, content off screen and controls too small to tap. */
const problems = (page: Page) => page.evaluate(() => {
  const found: string[] = [];
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1) found.push(`page scrolls sideways (${document.documentElement.scrollWidth}px)`);
  const clippedAway = (el: Element) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true;
    }
    return false;
  };
  for (const el of document.querySelectorAll<HTMLElement>('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest('.sr-only, .skip-link, .starfield, dialog, .toast')) continue;
    const name = `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
    if ((r.right > width + 1 || r.left < -1) && !clippedAway(el)) found.push(`off screen: ${name}`);
    // Links inside a sentence are exempt from target-size rules (WCAG 2.5.8).
    if (el.matches('button, a[href], input, select, summary') && !el.matches('p a, p > .link-btn, .segmented input') && !el.closest('svg')) {
      const hit = el.closest('label')?.getBoundingClientRect() ?? r;
      // At least 32px each way and as much area as a 40px square (WCAG asks for 24px).
      if (Math.min(hit.width, hit.height) < 32 || hit.width * hit.height < 1600) {
        found.push(`small target ${Math.round(hit.width)}×${Math.round(hit.height)}: ${name}`);
      }
    }
  }
  return [...new Set(found)];
});

for (const viewport of VIEWPORTS) {
  for (const lang of ['en', 'hi']) {
    test(`every screen fits ${viewport.width}px in ${lang}`, async ({ browser }) => {
      test.setTimeout(90_000);
      const open = async () => browser.newContext({
        viewport, hasTouch: viewport.width < 900, isMobile: viewport.width < 900, locale: lang === 'hi' ? 'hi-IN' : 'en-IN',
        timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce', serviceWorkers: 'block', baseURL: 'http://localhost:4173',
      });
      const errors: string[] = [];
      const watch = (page: Page) => {
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
        return page;
      };
      const report: string[] = [];

      const context = await open();
      await context.addInitScript((value) => {
        if (!localStorage.getItem('nakshatra.data')) localStorage.setItem('nakshatra.data', value);
      }, JSON.stringify(data(lang)));
      const page = watch(await context.newPage());
      await page.goto('/');
      for (const route of ROUTES) {
        await page.goto(`/#/${route}`);
        await expect(page.locator('.loading-row .loader')).toHaveCount(0);
        await page.waitForTimeout(150);
        report.push(...(await problems(page)).map((p) => `${route || 'today'}: ${p}`));
      }
      await context.close();

      // A first-time visitor: the landing page, then the birth details form.
      const fresh = await open();
      const visitor = watch(await fresh.newPage());
      await visitor.goto('/');
      report.push(...(await problems(visitor)).map((p) => `landing: ${p}`));
      await visitor.getByRole('button', { name: lang === 'hi' ? 'शुरू करें' : 'Get started' }).click();
      report.push(...(await problems(visitor)).map((p) => `details: ${p}`));
      await fresh.close();

      expect(report).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
