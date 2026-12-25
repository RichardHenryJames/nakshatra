// Renders every icon and graphic from one vector design: web, PWA, Android and Play Store.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const DEFS = `<defs>
  <radialGradient id="bg" cx="0.32" cy="0.26" r="0.95"><stop offset="0" stop-color="#1c1747"/><stop offset="0.55" stop-color="#08081a"/><stop offset="1" stop-color="#020207"/></radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a6"/><stop offset="1" stop-color="#e29c2c"/></linearGradient>
</defs>`;

// Eight-pointed nakshatra with a crescent at its heart, drawn on a 512 grid.
const STAR = 'M256 76L283 190L386 126L322 229L436 256L322 283L386 386L283 322L256 436L229 322L126 386L190 283L76 256L190 229L126 126L229 190Z';
const emblem = (fill, core) => `
  <circle cx="256" cy="256" r="184" fill="none" stroke="${fill}" stroke-width="9" opacity="0.45"/>
  <path d="${STAR}" fill="${fill}"/>
  <circle cx="256" cy="256" r="54" fill="${core}"/>
  <path d="M270 213a44 44 0 1 0 28 70a36 36 0 1 1-28-70z" fill="${fill}"/>`;

const svg = (body, size = 512) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">${DEFS}${body}</svg>`;
const scaled = (body, factor) => `<g transform="translate(${256 * (1 - factor)} ${256 * (1 - factor)}) scale(${factor})">${body}</g>`;

const rounded = svg(`<rect width="512" height="512" rx="112" fill="url(#bg)"/>${scaled(emblem('url(#gold)', '#0b0a20'), 0.92)}`);
const fullBleed = svg(`<rect width="512" height="512" fill="url(#bg)"/>${scaled(emblem('url(#gold)', '#0b0a20'), 0.8)}`);
const circle = svg(`<circle cx="256" cy="256" r="256" fill="url(#bg)"/>${scaled(emblem('url(#gold)', '#0b0a20'), 0.84)}`);
// Adaptive foregrounds keep the emblem inside the 66/108 safe zone.
const foreground = svg(scaled(emblem('url(#gold)', '#0b0a20'), 0.6));
const monochrome = svg(scaled(`<path d="${STAR}" fill="#fff"/>`, 0.6));
const notification = svg(`<path d="${STAR}" fill="#fff"/>`);

async function png(source, size, path) {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  await sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toFile(file);
}

mkdirSync(join(root, 'public/icons'), { recursive: true });
writeFileSync(join(root, 'public/icons/logo.svg'), rounded);
await png(rounded, 192, 'public/icons/icon-192.png');
await png(rounded, 512, 'public/icons/icon-512.png');
await png(fullBleed, 512, 'public/icons/maskable-512.png');
await png(fullBleed, 180, 'public/icons/apple-touch-icon.png');
await png(fullBleed, 512, 'store/graphics/play-icon-512.png');

const res = 'android/app/src/main/res';
for (const [density, scale] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  await png(rounded, 48 * scale, `${res}/mipmap-${density}/ic_launcher.png`);
  await png(circle, 48 * scale, `${res}/mipmap-${density}/ic_launcher_round.png`);
  await png(foreground, 108 * scale, `${res}/mipmap-${density}/ic_launcher_foreground.png`);
  await png(monochrome, 108 * scale, `${res}/mipmap-${density}/ic_launcher_monochrome.png`);
  await png(notification, 24 * scale, `${res}/drawable-${density}/ic_stat_nakshatra.png`);
}
await png(foreground, 640, `${res}/drawable-nodpi/splash_icon.png`);

// The feature graphic sits on the app's own Earth horizon.
mkdirSync(join(root, 'store/graphics'), { recursive: true });
const earth = await sharp(join(root, 'public/visuals/horizon-wide-1920.webp')).resize(1024, 576).extract({ left: 0, top: 76, width: 1024, height: 500 }).png().toBuffer();
const feature = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">${DEFS}
  <g transform="translate(84 62) scale(0.52)">${emblem('url(#gold)', '#0b0a20')}</g>
  <text x="360" y="150" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="300" letter-spacing="14" fill="#fff">NAKSHATRA</text>
  <text x="364" y="206" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#cfd3f5">Aaj Ka Rashifal · Kundli · Matching · Live sky</text>
  <text x="364" y="250" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#f5c65a">Private. Offline. Shows you why.</text>
</svg>`;
// Play refuses transparency here. sharp flattens before it composites, so flattening takes a second pass.
const composed = await sharp(earth).composite([{ input: Buffer.from(feature) }]).png().toBuffer();
await sharp(composed).flatten({ background: '#020207' }).png().toFile(join(root, 'store/graphics/feature-graphic-1024x500.png'));

// Preview card shown when a link is shared on WhatsApp and other apps.
const sky = await sharp(join(root, 'public/visuals/horizon-wide-1920.webp')).resize(1200, 675)
  .extract({ left: 0, top: 40, width: 1200, height: 630 }).png().toBuffer();
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
    <text x="600" y="150" font-size="92" font-weight="300" letter-spacing="22" fill="#fff">NAKSHATRA</text>
    <text x="600" y="228" font-size="38" fill="#f5c65a">Free Kundli · Rashifal · Panchang · Matching</text>
    <text x="600" y="292" font-size="34" fill="#cfd3f5" font-family="Nirmala UI, Segoe UI">फ्री कुंडली · राशिफल · पंचांग · कुंडली मिलान</text>
  </g>
</svg>`;
await sharp(sky).composite([{ input: Buffer.from(card) }]).jpeg({ quality: 86, mozjpeg: true }).toFile(join(root, 'public/og.jpg'));

console.log('Assets generated.');
