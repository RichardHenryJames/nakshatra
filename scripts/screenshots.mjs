// Captures the Google Play screenshots (phone, 7-inch and 10-inch tablet) in English and Hindi, from a production
// build with AI answers on. The Ask screen shows a real answer from the live server.
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';

const SITE = 'https://yellow-tree-02f89cc0f.6.azurestaticapps.net';
process.env.VITE_SITE_URL ||= SITE;
process.env.VITE_AI_ENDPOINT = '/api';
await build({ build: { outDir: 'dist-shots' }, logLevel: 'error' });
const server = await preview({ build: { outDir: 'dist-shots' }, preview: { port: 4175, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4175/';
const folder = new URL('../store/screenshots/', import.meta.url);
mkdirSync(folder, { recursive: true });
for (const file of readdirSync(folder)) if (/\.(png|jpg)$/.test(file)) rmSync(new URL(file, folder));

// Play wants 9:16 or 16:9. The 10-inch set is landscape, the way most people hold a big tablet.
const DEVICES = [
  { name: 'phone', viewport: { width: 360, height: 640 }, scale: 3, ext: 'png' },
  { name: 'tablet7', viewport: { width: 630, height: 1120 }, scale: 2, ext: 'jpg' },
  { name: 'tablet10', viewport: { width: 1280, height: 720 }, scale: 2, ext: 'jpg' },
];

const place = (name, hindiName, lat, lon) => ({ name, hindiName, region: '', country: 'India', lat, lon, tz: 'Asia/Kolkata' });
const data = (lang) => ({
  version: 1,
  settings: {
    lang, theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, reminderPrompted: true,
    cloudAi: true, aiChoice: true, opening: 'off', introSeen: true,
  },
  activeProfileId: 'a',
  profiles: [
    { id: 'a', name: lang === 'hi' ? 'आशा' : 'Aisha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place: place('Patna', 'पटना', 25.594, 85.136) },
    { id: 'b', name: lang === 'hi' ? 'राहुल' : 'Rahul', relation: 'partner', date: '1993-07-03', time: '06:10', timeAccuracy: 'exact', place: place('Delhi', 'दिल्ली', 28.652, 77.231) },
  ],
  chats: {},
});
const WORDS = {
  en: { question: 'When will I get married?', nextMonth: 'Next month' },
  hi: { question: 'मेरी शादी कब होगी?', nextMonth: 'अगला महीना' },
};
// One live answer per language, shown on every device.
const replies = new Map();

const browser = await chromium.launch();

for (const device of DEVICES) for (const lang of ['en', 'hi']) {
  const context = await browser.newContext({
    viewport: device.viewport, deviceScaleFactor: device.scale, isMobile: true, hasTouch: true, locale: `${lang}-IN`,
    timezoneId: 'Asia/Kolkata', serviceWorkers: 'block',
  });
  // With a saved profile, these screens look exactly as they do in the Android app.
  await context.addInitScript((value) => {
    if (!localStorage.getItem('nakshatra.data')) localStorage.setItem('nakshatra.data', value);
  }, JSON.stringify(data(lang)));
  const page = await context.newPage();
  await page.route('**/api/ask', async (route) => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ json: { ready: true } });
    if (!replies.has(lang)) {
      const response = await route.fetch({
        url: `${SITE}/api/ask`, headers: { 'content-type': request.headers()['content-type'], origin: 'https://localhost' }, timeout: 40_000,
      });
      const body = await response.json();
      if (!body.answer) throw new Error(`No AI answer for the screenshot (${response.status()})`);
      replies.set(lang, body);
    }
    return route.fulfill({ json: replies.get(lang) });
  });
  const shot = async (name) => {
    await page.waitForTimeout(1500);
    const path = `store/screenshots/${device.name}-${lang}-${name}.${device.ext}`;
    await page.screenshot({ path, ...(device.ext === 'jpg' && { quality: 90 }) });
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
  await open('');
  await shot('1-today');
  await open('rashifal');
  await shot('2-rashifal');
  await open('');
  await page.getByRole('link', { name: WORDS[lang].question }).click();
  await page.locator('.answer-ai').waitFor();
  // The question, then the start of the reading.
  await page.locator('.bubble.user').evaluate((bubble) => {
    bubble.parentElement.scrollTop = bubble.offsetTop - bubble.parentElement.offsetTop - 8;
  });
  await shot('3-ask');
  await open('kundli');
  // Tablets have room for the tabs above the chart.
  await scrollTo(device.name === 'phone' ? '.card:has(figure.chart)' : '.page .segmented');
  await shot('4-kundli');
  await open('match');
  await scrollTo('.card:has(.score-ring)');
  await shot('5-match');
  await open('calendar');
  // The next month, so the list is full rather than the tail end of this one.
  await page.getByRole('button', { name: WORDS[lang].nextMonth }).click();
  await page.locator('.observances li').nth(3).waitFor();
  await scrollTo('.date-nav');
  await shot('6-festivals');
  await context.close();
}

await browser.close();
await new Promise((resolve) => server.httpServer.close(resolve));
rmSync(new URL('../dist-shots', import.meta.url), { recursive: true, force: true });
console.log('Screenshots saved to store/screenshots');
