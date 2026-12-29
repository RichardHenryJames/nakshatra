import type { Browser, Page } from '@playwright/test';
import sharp from 'sharp';
import { expect, fillBirthForm, test } from './helpers';

// axe cannot judge text drawn over pictures, so this measures the real pixels behind every piece of text.

const place = { name: 'Patna', region: 'Bihar', country: 'India', lat: 25.594, lon: 85.136, tz: 'Asia/Kolkata' };
const data = (theme: string) => ({
  version: 1,
  settings: { lang: 'en', theme, chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, cloudAi: false, opening: 'off', introSeen: true },
  activeProfileId: 'a',
  profiles: [
    { id: 'a', name: 'Asha', relation: 'self', date: '1996-04-09', time: '14:20', timeAccuracy: 'exact', place },
    { id: 'b', name: 'Rahul', relation: 'partner', date: '1993-11-23', time: '06:10', timeAccuracy: 'exact', place },
  ],
  chats: {},
});
const ROUTES = ['', 'kundli', 'kundli?tab=planets', 'kundli?tab=insights', 'ask', 'match', 'rashifal', 'sky', 'tarot', 'numerology',
  'panchang', 'calendar', 'muhurat', 'profiles', 'settings', 'about', 'welcome'];

interface Sample { text: string; rect: { x: number; y: number; w: number; h: number }; colors: number[][]; large: boolean }

/** Visible text on screen, with its colours and whether it counts as large. */
const textOnScreen = (page: Page) => page.evaluate(() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const rgba = (css: string) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const found: Sample[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent!.trim();
    const element = node.parentElement!;
    if (!text || element.closest('.sr-only, .skip-link, :disabled, option, title, .toast')) continue;
    const style = getComputedStyle(element);
    let opacity = 1;
    for (let e: Element | null = element; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
    if (style.visibility === 'hidden' || opacity < 0.05) continue;
    const svg = element instanceof SVGElement;
    let colors = [rgba(svg ? style.fill : style.color)];
    if (style.backgroundClip === 'text') {
      // Gradient-filled text: check every colour stop.
      element.setAttribute('data-clipped', '');
      colors = (style.backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).map(rgba);
    }
    for (const color of colors) color[3] *= opacity;
    const size = parseFloat(style.fontSize);
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      const x = Math.max(0, r.left), y = Math.max(0, r.top);
      const w = Math.min(innerWidth, r.right) - x, h = Math.min(innerHeight, r.bottom) - y;
      if (w < 3 || h < r.height * 0.6) continue;
      // Skip text hidden behind the tab bar, a flipped card face and the like.
      const top = document.elementFromPoint(x + w / 2, y + h / 2);
      if (!top || !(element.contains(top) || top.contains(element))) continue;
      // Text scrolled partly under a bar (or its raised button) is read after scrolling on.
      const bars = '.topbar, .tabbar';
      const underBar = [0.15, 0.85].some((down) => [0.1, 0.3, 0.5, 0.7, 0.9].some((across) => document.elementFromPoint(x + w * across, y + h * down)?.closest(bars)));
      if (!element.closest(bars) && underBar) continue;
      const large = svg ? r.height >= 30 : size >= 24 || (Number(style.fontWeight) >= 700 && size >= 18.66);
      found.push({ text: text.slice(0, 40), rect: { x, y, w, h }, colors, large });
    }
  }
  return found;
});

const HIDE_TEXT = `*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important;
  text-shadow: none !important; caret-color: transparent !important; text-decoration-color: transparent !important; }
  svg text { fill: transparent !important; } [data-clipped] { background: none !important; }`;

const channel = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: number[]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

/** WCAG contrast of each text against the least favourable tenth of what is behind it. */
async function unreadable(page: Page): Promise<string[]> {
  const samples = await textOnScreen(page);
  const hide = await page.addStyleTag({ content: HIDE_TEXT });
  const shot = await page.screenshot();
  await hide.evaluate((node) => (node as Element).remove());
  const { data: pixels, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const problems: string[] = [];
  for (const { text, rect, colors, large } of samples) {
    const behind: number[][] = [];
    for (let y = Math.floor(rect.y); y < Math.min(info.height, rect.y + rect.h); y++) {
      for (let x = Math.floor(rect.x); x < Math.min(info.width, rect.x + rect.w); x++) {
        const i = (y * info.width + x) * 3;
        behind.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
      }
    }
    behind.sort((a, b) => luminance(a) - luminance(b));
    const ratio = Math.min(...colors.map((color) => {
      const light = luminance(color) > luminance(behind[behind.length >> 1]);
      const worst = behind[Math.floor((behind.length - 1) * (light ? 0.9 : 0.1))];
      const alpha = color[3] / 255;
      const shown = [0, 1, 2].map((c) => color[c] * alpha + worst[c] * (1 - alpha));
      const [hi, lo] = [luminance(shown), luminance(worst)].sort((a, b) => b - a);
      return (hi + 0.05) / (lo + 0.05);
    }));
    if (ratio < (large ? 3 : 4.5) - 0.05) problems.push(`"${text}" ${ratio.toFixed(1)}:1`);
  }
  return problems;
}

/** Checks every screenful of the page. */
async function scan(page: Page, name: string): Promise<string[]> {
  const height = page.viewportSize()!.height;
  const report: string[] = [];
  for (let y = 0; ; y += Math.floor(height * 0.8)) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
    report.push(...(await unreadable(page)).map((p) => `${name} @${y}: ${p}`));
    const end = await page.evaluate(() => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
    if (end) break;
  }
  return report;
}

const open = (browser: Browser, width: number, height: number) => browser.newContext({
  viewport: { width, height }, hasTouch: width < 900, isMobile: width < 900, locale: 'en-IN',
  timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce', serviceWorkers: 'block', baseURL: 'http://localhost:4173',
});

for (const [width, height] of [[1366, 650], [1920, 950], [390, 844], [320, 640]]) {
  test(`all text is readable at ${width}×${height}`, async ({ browser }) => {
    test.setTimeout(150_000);
    const report: string[] = [];

    for (const theme of ['dark', 'light']) {
      const context = await open(browser, width, height);
      await context.addInitScript((value) => localStorage.setItem('nakshatra.data', value), JSON.stringify(data(theme)));
      const page = await context.newPage();
      for (const route of theme === 'dark' ? ROUTES : ['', 'welcome']) {
        await page.goto(`/#/${route}`);
        await expect(page.locator('.loading-row .loader')).toHaveCount(0);
        if (route === 'ask') {
          await page.getByRole('textbox', { name: /Ask about/ }).fill('How is my career this year?');
          await page.keyboard.press('Enter');
          await expect(page.getByRole('log').getByRole('heading', { name: /^Career:/ })).toBeVisible();
        }
        report.push(...(await scan(page, `${theme} ${route || 'today'}`)));
      }
      await context.close();
    }

    // First visits to the website and Android, plus the birth form and Android start menu.
    const web = await open(browser, width, height);
    const visitor = await web.newPage();
    await visitor.goto('/');
    report.push(...(await scan(visitor, 'landing')));
    await visitor.evaluate(() => window.scrollTo(0, 0));
    await visitor.getByRole('button', { name: 'Get started' }).click();
    report.push(...(await scan(visitor, 'details')));
    await fillBirthForm(visitor, 'Asha', '1996-04-09', '14:20');
    await web.close();
    const app = await open(browser, width, height);
    // Capacitor takes this as running inside the Android app.
    await app.addInitScript(() => Object.assign(window, { CapacitorCustomPlatform: { name: 'android' } }));
    const installed = await app.newPage();
    await installed.goto('/');
    await expect(installed.getByRole('heading', { name: 'Aaj Ka Rashifal' })).toBeVisible();
    report.push(...(await scan(installed, 'app rashifal')));
    await installed.getByRole('button', { name: 'Start menu' }).click();
    await expect(installed.getByRole('button', { name: 'Get started' })).toBeVisible();
    await expect(installed.locator('.landing-cta')).toHaveCount(0);
    report.push(...(await scan(installed, 'app welcome')));
    await app.close();

    expect(report).toEqual([]);
  });
}
