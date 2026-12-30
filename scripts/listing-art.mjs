// Lays the captured app screens over the store art with a headline and a device frame.
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const dataUrl = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`;

function fontFaces(pkg, weight) {
  const css = readFileSync(new URL(`node_modules/@fontsource/${pkg}/${weight}.css`, root), 'utf8');
  return css.replace(/src:[^;]+;/g, (src) => {
    const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(src)?.[1];
    return file ? `src: url(${dataUrl(`node_modules/@fontsource/${pkg}/files/${file}`, 'font/woff2')}) format('woff2');` : src;
  });
}

let fonts;
let art;
const assets = () => {
  fonts ??= fontFaces('rozha-one', 400) + fontFaces('mukta', 600) + fontFaces('mukta', 700);
  art ??= Object.fromEntries(['pandit', 'zodiac', 'couple', 'banner', 'sunrise']
    .map((name) => [name, dataUrl(`art/store/${name}.jpg`, 'image/jpeg')]));
  return { fonts, art };
};

export const SLIDES = [
  {
    name: '1-rashifal', art: 'pandit', hero: true,
    en: ['Aaj Ka Rashifal', 'Janam Kundli · Panchang · Kundli Milan'],
    hi: ['आज का राशिफल', 'जन्म कुंडली · पंचांग · कुंडली मिलान'],
  },
  {
    name: '2-ask', art: 'zodiac',
    en: ['Shaadi Kab Hogi?', 'Ask your AI Jyotish about marriage, job and money'],
    hi: ['शादी कब होगी?', 'AI ज्योतिषी से पूछें: शादी, नौकरी और धन'],
  },
  {
    name: '3-kundli', art: 'zodiac', tint: 'linear-gradient(160deg, rgb(120 10 60 / 55%), rgb(255 120 0 / 25%))',
    en: ['Your Janam Kundli', 'Made from your birth date, time and place'],
    hi: ['आपकी जन्म कुंडली', 'जन्म तारीख, समय और जगह से बनी'],
  },
  {
    name: '4-match', art: 'couple',
    en: ['Kundli Milan', 'All 36 gun for you and your partner'],
    hi: ['कुंडली मिलान', 'आप और आपके साथी के 36 गुण'],
  },
  {
    name: '5-today', art: 'sunrise',
    en: ['Your Day, Explained', 'Daily score, Rahu Kaal and tithi for your city'],
    hi: ['आज का दिन कैसा?', 'आपके शहर का राहुकाल, तिथि और भाग्य स्कोर'],
  },
  {
    name: '6-festivals', art: 'zodiac',
    en: ['Vrat & Tyohar 2027', 'Ekadashi, Purnima and festivals with reminders'],
    hi: ['व्रत-त्योहार 2027', 'एकादशी, पूर्णिमा और त्योहार, रिमाइंडर के साथ'],
  },
];

const base = (width, height, fontCss) => `<!doctype html><meta charset="utf-8"><style>${fontCss}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; background: #1a0d52; color: #fff; font-family: Mukta, sans-serif; }
  .abs { position: absolute; }
  h1 {
    font-family: 'Rozha One', serif; font-weight: 400; line-height: 1.22;
    background: linear-gradient(180deg, #fff6d8 20%, #ffd57a 55%, #f0a63c 100%); -webkit-background-clip: text; background-clip: text;
    color: transparent; filter: drop-shadow(0 4px 2px rgb(20 5 40 / 90%)) drop-shadow(0 8px 26px rgb(10 0 30 / 75%));
  }
  p { font-weight: 600; line-height: 1.35; text-shadow: 0 2px 4px rgb(10 0 30 / 90%), 0 4px 18px rgb(10 0 30 / 80%); text-wrap: balance; }
  .device {
    position: absolute; background: linear-gradient(150deg, #5a5270, #0c0a14 30%, #07060c 70%, #3c3452);
    box-shadow: 0 0 0 3px rgb(255 208 120 / 85%), 0 40px 90px rgb(5 0 20 / 70%), 0 0 90px rgb(255 180 70 / 35%);
  }
  .screen { position: relative; overflow: hidden; background: #020207; }
  .screen > img { display: block; width: 100%; }
  .status { display: flex; align-items: center; justify-content: space-between; color: #fff; font-family: system-ui, sans-serif; font-weight: 600; }
  .status svg { display: block; }
  .cam { position: absolute; left: 50%; border-radius: 50%; background: #111; box-shadow: inset 0 0 0 2px #222; transform: translateX(-50%); }
</style>`;

const statusBar = (height, size) => `<div class="status" style="height:${height}px;padding:0 ${size * 1.3}px;font-size:${size}px">
  <span>10:30</span>
  <svg width="${size * 2.6}" height="${size}" viewBox="0 0 78 30" fill="#fff"><path d="M2 26h4v-6H2zm8 0h4V14h-4zm8 0h4V8h-4zm8 0h4V2h-4z"/>
  <rect x="44" y="6" width="28" height="18" rx="4" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="48" y="10" width="18" height="10" rx="1.5"/><rect x="73" y="11" width="4" height="8" rx="1.5"/></svg>
</div>`;

/** A device whose screen is `screenWidth` wide, showing the captured image under a status bar. */
function device({ x, y, screenWidth, shot, bezel, radius, status }) {
  return `<div class="device" style="left:${x}px;top:${y}px;padding:${bezel}px;border-radius:${radius}px">
    <div class="screen" style="width:${screenWidth}px;border-radius:${radius - bezel}px">
      ${statusBar(status, status * 0.46)}
      <div class="cam" style="top:${status * 0.2}px;width:${status * 0.42}px;height:${status * 0.42}px"></div>
      <img src="${shot}">
    </div>
  </div>`;
}

const layer = (src, style) => `<img class="abs" src="${src}" style="${style}">`;
const fill = 'inset:0;width:100%;height:100%;object-fit:cover';

/** 1080x1920 (also used, scaled, for the 7-inch tablet). */
function portrait({ slide, lang, shot, tablet }) {
  const { fonts: css, art: images } = assets();
  const [title, subtitle] = slide[lang];
  const long = title.length > 17;
  const frame = tablet
    ? { screenWidth: 760, bezel: 22, radius: 54, status: 50 }
    : { screenWidth: 700, bezel: 16, radius: 84, status: 64 };
  const x = (1080 - frame.screenWidth - frame.bezel * 2) / 2;
  let background;
  let phoneTop = 452;
  if (slide.hero) {
    background = `<div class="abs" style="${fill};background:#1b0f57"></div>${layer(images[slide.art], 'left:0;top:268px;width:1080px')}
      <div class="abs" style="left:0;right:0;top:250px;height:120px;background:linear-gradient(#1b0f57, transparent)"></div>`;
    phoneTop = 1432;
  } else if (slide.art === 'couple') {
    background = `<div class="abs" style="${fill};background:#1d0f6b"></div>${layer(images.couple, 'left:0;top:250px;width:1080px')}
      <div class="abs" style="left:0;right:0;top:230px;height:140px;background:linear-gradient(#1d0f6b, transparent)"></div>`;
    phoneTop = 1190;
  } else {
    background = layer(images[slide.art], fill)
      + (slide.tint ? `<div class="abs" style="${fill};background:${slide.tint};mix-blend-mode:hard-light"></div>` : '')
      + '<div class="abs" style="left:0;right:0;top:0;height:560px;background:linear-gradient(rgb(14 4 40 / 88%) 45%, transparent)"></div>';
  }
  return `${base(1080, 1920, css)}${background}
    <div class="abs" style="left:40px;right:40px;top:${slide.hero ? 62 : 54}px;text-align:center">
      <h1 style="font-size:${slide.hero ? 118 : long ? 92 : 108}px">${title}</h1>
      <p style="font-size:${slide.hero ? 46 : 44}px;margin:6px auto 0;max-width:900px">${subtitle}</p>
    </div>
    ${device({ ...frame, x, y: phoneTop, shot })}`;
}

/** 1280x720 landscape, for the 10-inch tablet: words on the left, the tablet on the right. */
function landscape({ slide, lang, shot }) {
  const { fonts: css, art: images } = assets();
  const [title, subtitle] = slide[lang];
  const couple = slide.art === 'couple';
  const position = slide.hero ? 'center 30%' : slide.art === 'sunrise' ? 'center 55%' : 'center 36%';
  // The couple stand on the left, clear of the tablet, with the words below them.
  const background = couple
    ? `<div class="abs" style="${fill};background:#1d0f6b"></div>
      ${layer(images.couple, 'left:-30px;top:-70px;width:600px;-webkit-mask-image:linear-gradient(90deg,#000 70%,transparent)')}
      <div class="abs" style="left:0;top:400px;width:620px;height:320px;background:linear-gradient(transparent, #1d0f6b 40%)"></div>`
    : `${layer(slide.hero ? images.banner : images[slide.art], `${fill};object-position:${position}`)}
      ${slide.tint ? `<div class="abs" style="${fill};background:${slide.tint};mix-blend-mode:hard-light"></div>` : ''}
      <div class="abs" style="${fill};background:linear-gradient(90deg, rgb(14 4 40 / 92%) 30%, rgb(14 4 40 / 20%) 62%, transparent)"></div>`;
  const text = `<h1 style="font-size:58px">${title}</h1><p style="font-size:24px;margin-top:8px">${subtitle}</p>`;
  return `${base(1280, 720, css)}${background}
    <div class="abs" style="left:52px;width:430px;top:${slide.hero ? 96 : couple ? 510 : 250}px">${text}</div>
    ${slide.hero
    ? device({ x: 52, y: 330, screenWidth: 480, shot, bezel: 10, radius: 26, status: 22 })
    : device({ x: 505, y: 120, screenWidth: 710, shot, bezel: 14, radius: 34, status: 30 })}`;
}

/** 1024x500 banner shown above the listing. */
export function featureGraphic(lang) {
  const { fonts: css, art: images } = assets();
  const [title, line] = lang === 'hi'
    ? ['राशिफल और कुंडली', 'आज का राशिफल · कुंडली मिलान · पंचांग']
    : ['Rashifal & Kundli', 'Aaj Ka Rashifal · Kundli Milan · Panchang'];
  return `${base(1024, 500, css)}${layer(images.banner, 'left:0;top:-58px;width:1024px')}
    <div class="abs" style="${fill};background:linear-gradient(90deg, rgb(14 4 40 / 85%) 25%, rgb(14 4 40 / 40%) 52%, transparent 64%)"></div>
    <div class="abs" style="left:52px;width:540px;top:118px">
      <h1 style="font-size:${lang === 'hi' ? 58 : 54}px;white-space:nowrap">${title}</h1>
      <p style="font-size:27px;margin-top:10px">${line}</p>
      <p style="display:inline-block;margin-top:22px;padding:6px 22px;border-radius:40px;font-size:22px;color:#2a1248;text-shadow:none;background:linear-gradient(135deg,#ffe7ad,#f2ae45)">${lang === 'hi' ? 'हिन्दी और English में' : 'In Hindi & English'}</p>
    </div>`;
}

export const compose = ({ device: kind, ...rest }) => (kind === 'tablet10' ? landscape(rest) : portrait({ ...rest, tablet: kind === 'tablet7' }));
