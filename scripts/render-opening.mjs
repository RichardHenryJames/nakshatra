// Renders frames of the opening through the Vite dev server: previews, or the still fallback image.
// Usage: node scripts/render-opening.mjs preview <outDir>   |   node scripts/render-opening.mjs still
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { createServer } from 'vite';

const [mode = 'still', outDir = join(tmpdir(), 'nak-opening')] = process.argv.slice(2);
const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync(outDir, { recursive: true });

async function shoot(width, height, times, name, query = '', deviceScaleFactor = 1) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
  page.setDefaultTimeout(600_000);
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && console.log('page:', m.text()));
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto(`http://localhost:5199/art/render.html?t=0${query}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 600_000 });
  const files = [];
  for (const t of times) {
    await page.evaluate((value) => window.draw(value), t);
    const file = join(outDir, `${name}-${String(t).replace('.', '_')}.png`);
    await page.screenshot({ path: file, timeout: 600_000, omitBackground: query.includes('only=') });
    files.push(file);
  }
  await page.close();
  return files;
}

async function contactSheet(files, columns, w, h, out) {
  const rows = Math.ceil(files.length / columns);
  const tiles = await Promise.all(files.map(async (file, i) => ({
    input: await sharp(file).resize(w, h).png().toBuffer(), left: (i % columns) * (w + 6), top: Math.floor(i / columns) * (h + 6),
  })));
  await sharp({ create: { width: columns * (w + 6), height: rows * (h + 6), channels: 4, background: '#444' } })
    .composite(tiles).png().toFile(out);
}

if (mode === 'preview') {
  const times = [0.8, 1.6, 2.4, 3.0, 3.6, 4.2, 4.8, 5.4, 6.0, 6.6];
  const phone = await shoot(390, 844, times, 'phone');
  await contactSheet(phone, 5, 234, 506, join(outDir, 'phone-sheet.png'));
  const wide = await shoot(1280, 720, times, 'wide');
  await contactSheet(wide, 2, 640, 360, join(outDir, 'wide-sheet.png'));
  const night = await shoot(640, 360, [4.6, 6.6], 'night', '&now=2026-12-23T18:00:00Z');
  await contactSheet(night, 2, 640, 360, join(outDir, 'night-sheet.png'));
} else if (mode === 'sprites') {
  // Transparent Saturn and Earth for the animated opening on devices without a graphics card.
  const root = join(import.meta.dirname, '..', 'public', 'visuals', 'opening');
  mkdirSync(root, { recursive: true });
  for (const [name, time, width] of [['saturn', 2.2, 1600], ['earth', 4.6, 1400]]) {
    const [file] = await shoot(1200, 1200, [time], name, `&only=${name}&marker=off&tier=4k&now=2026-09-22T05:00:00Z`, 2);
    const image = await sharp(file, { limitInputPixels: false }).trim({ threshold: 2 }).resize({ width }).png().toBuffer();
    await sharp(image).avif({ quality: 55, effort: 6 }).toFile(join(root, `${name}.avif`));
    await sharp(image).webp({ quality: 76, alphaQuality: 85, effort: 6 }).toFile(join(root, `${name}.webp`));
    rmSync(file);
  }
} else {
  // A sunlit arrival over India for when WebGL or motion is off, supersampled 2x and saved in 4K and phone shapes.
  const root = join(import.meta.dirname, '..', 'public', 'visuals');
  const query = '&now=2026-09-22T05:00:00Z&marker=off&tier=8k';
  for (const [shape, width, height, sizes] of [['wide', 1920, 1080, [1920, 3840]], ['tall', 720, 1560, [720, 1440]]]) {
    const [file] = await shoot(width, height, [6.6], `still-${shape}`, query, 4);
    for (const size of sizes) {
      const image = await sharp(file, { limitInputPixels: false }).resize(size).png().toBuffer();
      await sharp(image).avif({ quality: 52, effort: 6 }).toFile(join(root, `horizon-${shape}-${size}.avif`));
      await sharp(image).webp({ quality: 74, effort: 6 }).toFile(join(root, `horizon-${shape}-${size}.webp`));
    }
    rmSync(file);
  }
}

await browser.close();
await server.close();
console.log('done', outDir);
