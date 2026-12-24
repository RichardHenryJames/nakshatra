import type { Page } from '@playwright/test';
import { expect, test } from './helpers';

const place = { name: 'Patna', region: 'Bihar', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const data = {
  version: 1,
  settings: { lang: 'en', theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, cloudAi: false, opening: 'off', introSeen: true },
  activeProfileId: 'a',
  profiles: [{ id: 'a', name: 'Asha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place }],
  chats: {},
};
const ROUTES = ['', 'kundli?tab=planets', 'kundli?tab=dasha', 'ask', 'sky', 'tarot', 'numerology', 'profiles', 'about', 'welcome'];
const SCREENS = [
  { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, hasTouch: false, isMobile: false, label: '4K desktop', nebula: 'nebula-wide-3840' },
  { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, label: '3x phone', nebula: 'nebula-tall-1440' },
];

/** Every visible picture must have enough real pixels for the device pixels it covers. */
const blurry = (page: Page) => page.evaluate(async () => {
  const images = [...document.querySelectorAll<HTMLImageElement | SVGImageElement>('img, svg image')];
  for (const img of images) if (img instanceof HTMLImageElement) img.loading = 'eager';
  const found: string[] = [];
  for (const el of images) {
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    const src = el instanceof HTMLImageElement ? await el.decode().then(() => el.currentSrc) : el.href.baseVal;
    if (src.endsWith('.svg')) continue;
    // Measure the file itself: naturalWidth of a srcset image is density-corrected.
    const file = new Image();
    file.src = src;
    await file.decode();
    const fit = el instanceof HTMLImageElement ? getComputedStyle(el).objectFit : 'contain';
    const [x, y] = [box.width / file.width, box.height / file.height];
    const stretch = (fit === 'cover' ? Math.max(x, y) : fit === 'contain' ? Math.min(x, y) : x) * devicePixelRatio;
    if (stretch > 1.15) found.push(`${src.split('/').pop()} (${file.width}px) stretched ${stretch.toFixed(2)}x in ${Math.round(box.width)}×${Math.round(box.height)}`);
  }
  return [...new Set(found)];
});

for (const { label, nebula, ...device } of SCREENS) {
  test(`images are sharp on a ${label}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ ...device, locale: 'en-IN', timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce', serviceWorkers: 'block', baseURL: 'http://localhost:4173' });
    await context.addInitScript((value) => {
      if (!localStorage.getItem('nakshatra.data')) localStorage.setItem('nakshatra.data', value);
    }, JSON.stringify(data));
    const page = await context.newPage();
    const report: string[] = [];
    for (const route of ROUTES) {
      await page.goto(`/#/${route}`);
      await expect(page.locator('.loading-row .loader')).toHaveCount(0);
      if (route === 'tarot') await page.getByRole('button', { name: 'Draw three cards' }).click();
      report.push(...(await blurry(page)).map((p) => `${route || 'today'}: ${p}`));
    }
    await page.goto('/#/');
    const stars = await page.locator('.starfield canvas').evaluate((c: HTMLCanvasElement) => c.width / c.clientWidth);
    expect(stars).toBeGreaterThanOrEqual(Math.min(device.deviceScaleFactor, 3) * 0.99);
    const fetched = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name));
    expect(fetched.some((url) => url.includes(nebula))).toBe(true);
    expect(report).toEqual([]);
    await context.close();
  });
}
