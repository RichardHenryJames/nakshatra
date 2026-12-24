// Captures Play Store screenshots (and desktop previews) from the production build. Run `npm run build` first.
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4175, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4175/';
mkdirSync(new URL('../store/screenshots/', import.meta.url), { recursive: true });
const out = (name) => `store/screenshots/${name}.png`;

const place = (name, region, lat, lon) => ({ name, region, country: 'India', lat, lon, tz: 'Asia/Kolkata' });
const data = (overrides) => ({
  version: 1,
  settings: { lang: 'en', theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, cloudAi: false, ...overrides },
  activeProfileId: 'a',
  profiles: [
    { id: 'a', name: 'Aisha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place: place('Patna', 'Bihar', 25.594, 85.136) },
    { id: 'b', name: 'Rahul', relation: 'partner', date: '1993-11-23', time: '06:10', timeAccuracy: 'exact', place: place('Delhi', 'Delhi', 28.652, 77.231) },
  ],
  chats: {},
});

const browser = await chromium.launch();

async function session({ name, viewport, scale, settings, mobile }) {
  const context = await browser.newContext({
    viewport, deviceScaleFactor: scale, isMobile: mobile, hasTouch: mobile, locale: 'en-IN', timezoneId: 'Asia/Kolkata',
    serviceWorkers: 'block',
  });
  await context.addInitScript((value) => {
    if (!localStorage.getItem('nakshatra.data')) localStorage.setItem('nakshatra.data', value);
  }, JSON.stringify(data(settings)));
  const page = await context.newPage();
  const shot = async (suffix) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: out(`${name}-${suffix}`) });
  };
  await page.goto(url);
  return { page, shot, context };
}

{
  const { page, shot, context } = await session({ name: 'phone', viewport: { width: 360, height: 640 }, scale: 3, mobile: true, settings: {} });
  await shot('1-today');
  await page.goto(`${url}#/ask`);
  await page.getByRole('button', { name: 'When will I get married?' }).click();
  await page.getByRole('log').getByRole('heading', { name: /^Marriage/ }).waitFor();
  await shot('2-ask');
  await page.goto(`${url}#/kundli`);
  await shot('3-kundli');
  await page.goto(`${url}#/match`);
  await shot('4-match');
  await page.goto(`${url}#/panchang`);
  await shot('5-panchang');
  await context.close();
}
{
  const { page, shot, context } = await session({ name: 'phone-hindi', viewport: { width: 360, height: 640 }, scale: 3, mobile: true, settings: { lang: 'hi', theme: 'light' } });
  await shot('6-today');
  await page.goto(`${url}#/kundli?tab=insights`);
  await shot('7-kundli');
  await context.close();
}
{
  const { page, shot, context } = await session({ name: 'desktop', viewport: { width: 1366, height: 854 }, scale: 1, mobile: false, settings: { theme: 'light' } });
  await shot('today');
  await page.goto(`${url}#/kundli`);
  await shot('kundli');
  await context.close();
}

await browser.close();
await new Promise((resolve) => server.httpServer.close(resolve));
console.log('Screenshots saved to store/screenshots');
