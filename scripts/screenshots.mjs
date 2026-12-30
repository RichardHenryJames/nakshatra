// Makes the localized Play screenshots and feature graphics: real app screens from a production build (with a sample
// on-device Ask answer), laid over the store art in art/store with headlines by listing-art.mjs.
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { build, preview } from 'vite';
import { compose, featureGraphic, SLIDES } from './listing-art.mjs';

const SITE = 'https://yellow-tree-02f89cc0f.6.azurestaticapps.net';
process.env.VITE_SITE_URL ||= SITE;
process.env.VITE_AI_ENDPOINT = '';
await build({ build: { outDir: 'dist-shots' }, logLevel: 'error' });
const server = await preview({ build: { outDir: 'dist-shots' }, preview: { port: 4175, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4175/';
const folder = new URL('../store/screenshots/', import.meta.url);
mkdirSync(folder, { recursive: true });
const old = new Set(readdirSync(folder).filter((file) => /^(phone|tablet7|tablet10)-(en|hi)-.+\.(png|jpg)$/.test(file)));

// Play wants 9:16 or 16:9. The 10-inch set is landscape, the way most people hold a big tablet. `viewport` is the app
// screen inside the drawn device; `canvas` is the finished picture.
const DEVICES = [
  { name: 'phone', viewport: { width: 390, height: 740 }, scale: 3, canvas: { width: 1080, height: 1920 }, canvasScale: 1 },
  { name: 'tablet7', viewport: { width: 630, height: 1120 }, scale: 2, canvas: { width: 1080, height: 1920 }, canvasScale: 7 / 6 },
  { name: 'tablet10', viewport: { width: 1280, height: 720 }, scale: 2, canvas: { width: 1280, height: 720 }, canvasScale: 2 },
];

const place = (name, hindiName, lat, lon) => ({ name, hindiName, region: '', country: 'India', lat, lon, tz: 'Asia/Kolkata' });
const data = (lang) => ({
  version: 1,
  settings: {
    lang, theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, reminderPrompted: true,
    cloudAi: false, aiChoice: true, opening: 'off', introSeen: true,
  },
  activeProfileId: 'a',
  profiles: [
    { id: 'a', name: lang === 'hi' ? 'आशा' : 'Aisha', relation: 'self', date: '2000-03-08', time: '13:00', timeAccuracy: 'exact', place: place('Patna', 'पटना', 25.594, 85.136) },
    { id: 'b', name: lang === 'hi' ? 'राहुल' : 'Rahul', relation: 'partner', date: '1993-07-03', time: '06:10', timeAccuracy: 'exact', place: place('Delhi', 'दिल्ली', 28.652, 77.231) },
  ],
  chats: {},
});
const WORDS = {
  en: { question: 'When will I get married?', nextMonth: 'Next month' },
  hi: { question: 'मेरी शादी कब होगी?', nextMonth: 'अगला महीना' },
};
const browser = await chromium.launch();

/** The app screen behind each slide, by slide name. */
async function capture(device, lang) {
  const context = await browser.newContext({
    viewport: device.viewport, deviceScaleFactor: device.scale, isMobile: true, hasTouch: true, locale: `${lang}-IN`,
    timezoneId: 'Asia/Kolkata', serviceWorkers: 'block',
  });
  // With a saved profile, these screens look exactly as they do in the Android app.
  await context.addInitScript((value) => {
    if (!localStorage.getItem('nakshatra.data')) localStorage.setItem('nakshatra.data', value);
    // A solid top bar, so nothing scrolled under it shows through in a still picture.
    globalThis.document.addEventListener('DOMContentLoaded', () => {
      const style = globalThis.document.createElement('style');
      style.textContent = '.topbar { background: var(--bg) !important; }';
      globalThis.document.head.append(style);
    });
  }, JSON.stringify(data(lang)));
  const page = await context.newPage();
  const shots = {};
  const shot = async (name) => {
    await page.waitForTimeout(1500);
    shots[name] = `data:image/png;base64,${(await page.screenshot()).toString('base64')}`;
  };
  const open = async (route) => {
    await page.goto(`${url}#/${route}`);
    await page.locator('.loading-row .loader').waitFor({ state: 'detached' });
    await page.evaluate(() => globalThis.scrollTo(0, 0));
  };
  /** Brings a section just below the top bar, where there is one. */
  const scrollTo = async (selector) => {
    // Measured once the cards have slid into place, or the section ends up clipped.
    await page.waitForTimeout(1000);
    await page.locator(selector).first().evaluate((element) => {
      const bar = globalThis.document.querySelector('.topbar')?.getBoundingClientRect().height ?? 0;
      globalThis.scrollTo(0, element.getBoundingClientRect().top + globalThis.scrollY - bar - 12);
    });
  };
  await open('rashifal');
  await page.locator('.rashi-card .daily-event').waitFor();
  // Behind the pandit ji only the top of the phone shows, so bring the reading itself up.
  if (device.name !== 'tablet10') await scrollTo('.rashi-card');
  await shot('1-rashifal');
  await open('');
  await page.getByRole('link', { name: WORDS[lang].question }).click();
  await page.locator('.answer').waitFor();
  // The question, then the start of the reading.
  await page.locator('.bubble.user').evaluate((bubble) => {
    bubble.parentElement.scrollTop = bubble.offsetTop - bubble.parentElement.offsetTop - 8;
  });
  await shot('2-ask');
  await open('kundli');
  // Tablets have room for the tabs above the chart.
  await scrollTo(device.name === 'phone' ? '.card:has(figure.chart)' : '.page .segmented');
  await shot('3-kundli');
  await open('match');
  await scrollTo('.card:has(.score-ring)');
  await shot('4-match');
  await open('');
  await page.locator('.hero-digest .daily-event').waitFor();
  await shot('5-today');
  await open('calendar');
  // The next month, so the list is full rather than the tail end of this one.
  await page.getByRole('button', { name: WORDS[lang].nextMonth }).click();
  await page.locator('.observances li').nth(3).waitFor();
  await scrollTo('.date-nav');
  await shot('6-festivals');
  await context.close();
  return shots;
}

/** Renders a composed page to a JPEG, which Play accepts and keeps the repository small. */
async function render(html, size, scale, file) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: scale });
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.evaluate(() => Promise.all([...globalThis.document.images].map((image) => image.decode())));
  const png = await page.screenshot();
  await context.close();
  const out = sharp(png).flatten({ background: '#000' });
  await (file.pathname.endsWith('.png') ? out.png() : out.jpeg({ quality: 92, mozjpeg: true })).toFile(fileURLToPath(file));
}

for (const device of DEVICES) for (const lang of ['en', 'hi']) {
  const shots = await capture(device, lang);
  for (const slide of SLIDES) {
    const file = `${device.name}-${lang}-${slide.name}.jpg`;
    await render(compose({ device: device.name, slide, lang, shot: shots[slide.name] }), device.canvas, device.canvasScale, new URL(file, folder));
    old.delete(file);
  }
}
await render(featureGraphic('en'), { width: 1024, height: 500 }, 1, new URL('../store/graphics/feature-graphic-1024x500.png', import.meta.url));
await render(featureGraphic('hi'), { width: 1024, height: 500 }, 1, new URL('../store/graphics/feature-graphic-hi-1024x500.png', import.meta.url));

await browser.close();
await new Promise((resolve) => server.httpServer.close(resolve));
for (const file of old) rmSync(new URL(file, folder));
rmSync(new URL('../dist-shots', import.meta.url), { recursive: true, force: true });
console.log('Screenshots saved to store/screenshots');
