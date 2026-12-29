// Captures the localized Play screenshots from a production build with a sample on-device Ask answer.
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';

const SITE = 'https://yellow-tree-02f89cc0f.6.azurestaticapps.net';
process.env.VITE_SITE_URL ||= SITE;
process.env.VITE_AI_ENDPOINT = '';
await build({ build: { outDir: 'dist-shots' }, logLevel: 'error' });
const server = await preview({ build: { outDir: 'dist-shots' }, preview: { port: 4175, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4175/';
const folder = new URL('../store/screenshots/', import.meta.url);
mkdirSync(folder, { recursive: true });
const old = new Set(readdirSync(folder).filter((file) =>
  /^(phone|tablet7|tablet10)-(en|hi)-[1-6]-(today|rashifal|ask|kundli|match|festivals)\.(png|jpg)$/.test(file)));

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
    cloudAi: false, aiChoice: true, opening: 'off', introSeen: true,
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
  const shot = async (name) => {
    await page.waitForTimeout(1500);
    const file = `${device.name}-${lang}-${name}.${device.ext}`;
    const path = `store/screenshots/${file}`;
    await page.screenshot({ path, ...(device.ext === 'jpg' && { quality: 90 }) });
    old.delete(file);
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
  await shot('1-rashifal');
  await open('kundli');
  // Tablets have room for the tabs above the chart.
  await scrollTo(device.name === 'phone' ? '.card:has(figure.chart)' : '.page .segmented');
  await shot('2-kundli');
  await open('');
  await page.getByRole('link', { name: WORDS[lang].question }).click();
  await page.locator('.answer').waitFor();
  // The question, then the start of the reading.
  await page.locator('.bubble.user').evaluate((bubble) => {
    bubble.parentElement.scrollTop = bubble.offsetTop - bubble.parentElement.offsetTop - 8;
  });
  await shot('3-ask');
  await open('');
  await page.locator('.hero-digest .daily-event').waitFor();
  await shot('4-today');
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
for (const file of old) rmSync(new URL(file, folder));
rmSync(new URL('../dist-shots', import.meta.url), { recursive: true, force: true });
console.log('Screenshots saved to store/screenshots');
