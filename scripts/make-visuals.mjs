// Builds the optimised visuals in public/visuals from the source art in art/. Run: npm run visuals
// Art is AI-upscaled first when art/upscaled/ exists (see scripts/upscale-art.py).
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const art = (name) => join(root, 'art', name);
const source = (name) => (existsSync(art(`upscaled/${name}.png`)) ? art(`upscaled/${name}.png`) : art(`${name}.png`));
const out = (name) => join(root, 'public', 'visuals', name);

/* ---------- Clouds: seamless warped 3D noise on the sphere, thicker over the tropics and storm tracks. ---------- */
function cloudRows(width, height, from, to) {
  const hash = (x, y, z) => {
    let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const noise = (x, y, z) => {
    const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const [u, v, w] = [smooth(x - xi), smooth(y - yi), smooth(z - zi)];
    const plane = (dz) => lerp(
      lerp(hash(xi, yi, zi + dz), hash(xi + 1, yi, zi + dz), u),
      lerp(hash(xi, yi + 1, zi + dz), hash(xi + 1, yi + 1, zi + dz), u), v);
    return lerp(plane(0), plane(1), w);
  };
  const fbm = (x, y, z, octaves) => {
    let sum = 0, amplitude = 0.5, f = 1;
    for (let o = 0; o < octaves; o++) {
      sum += amplitude * noise(x * f + o * 17.1, y * f + o * 9.7, z * f + o * 4.3);
      amplitude *= 0.52;
      f *= 2.03;
    }
    return sum;
  };
  const rad = Math.PI / 180;
  const storms = [[52, -35, 1], [-48, 80, -1], [17, 140, 1], [-55, -120, -1], [45, 170, 1], [-14, 65, -1]].map(([lat, lon, spin]) => ({
    c: [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)], spin,
  }));
  const rotate = (p, axis, angle) => {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const dot = p[0] * axis[0] + p[1] * axis[1] + p[2] * axis[2];
    const cross = [axis[1] * p[2] - axis[2] * p[1], axis[2] * p[0] - axis[0] * p[2], axis[0] * p[1] - axis[1] * p[0]];
    return p.map((v, i) => v * cos + cross[i] * sin + axis[i] * dot * (1 - cos));
  };
  const gauss = (x, mean, spread) => Math.exp(-(((x - mean) / spread) ** 2));
  const rows = Buffer.alloc(width * (to - from));
  for (let j = from; j < to; j++) {
    const lat = (0.5 - (j + 0.5) / height) * Math.PI;
    const band = 0.72 + 0.3 * gauss(lat, 0.1, 0.14) + 0.32 * gauss(Math.abs(lat), 0.95, 0.24) - 0.22 * gauss(Math.abs(lat), 0.42, 0.14);
    for (let i = 0; i < width; i++) {
      const lon = ((i + 0.5) / width) * 2 * Math.PI - Math.PI;
      let p = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
      for (const storm of storms) {
        const d = Math.acos(Math.min(1, p[0] * storm.c[0] + p[1] * storm.c[1] + p[2] * storm.c[2]));
        if (d < 0.45) p = rotate(p, storm.c, storm.spin * 2.3 * Math.exp(-((d / 0.17) ** 2)));
      }
      const [x, y, z] = [p[0] * 2.2, p[1] * 3.6, p[2] * 2.2];
      const qx = fbm(x, y, z, 4), qy = fbm(x + 5.2, y + 1.3, z + 2.8, 4), qz = fbm(x + 1.7, y + 9.2, z + 6.1, 4);
      const value = fbm(x * 1.6 + qx * 2.6, y * 1.6 + qy * 2.6, z * 1.6 + qz * 2.6, 8) * band;
      const t = Math.min(1, Math.max(0, (value - 0.36) / 0.3));
      // Thin high cloud fills the gaps the way real weather does; fine grain keeps it sharp up close.
      const wisps = Math.max(0, fbm(x * 4 + qz * 3, y * 7 + qx * 3, z * 4 + qy * 3, 5) - 0.5) * 1.1 * band;
      rows[(j - from) * width + i] = Math.round(255 * Math.min(1, smooth(t) * (0.68 + 0.34 * fbm(x * 11, y * 11, z * 11, 4)) + wisps));
    }
  }
  return rows;
}

async function clouds(width, height) {
  const workers = Math.min(availableParallelism(), 16);
  const step = Math.ceil(height / workers);
  const parts = await Promise.all(Array.from({ length: workers }, (_, i) => new Promise((resolve, reject) => {
    const from = i * step, to = Math.min(height, from + step);
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { width, height, from, to } });
    worker.once('message', (rows) => resolve(Buffer.from(rows)));
    worker.once('error', reject);
  })));
  return Buffer.concat(parts);
}

async function raw(image) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, ...info };
}
const fromRaw = ({ data, width, height, channels }) => sharp(data, { raw: { width, height, channels } });
const grey = (data, width, height) => sharp(data, { raw: { width, height, channels: 1 } });

async function both(image, base, size, quality) {
  const resized = await image.resize(size, size, { kernel: 'lanczos3' }).png().toBuffer();
  await sharp(resized).avif({ quality: quality - 6, effort: 6 }).toFile(`${base}.avif`);
  await sharp(resized).webp({ quality, alphaQuality: 85, effort: 6 }).toFile(`${base}.webp`);
}

async function earth() {
  // NASA imagery is public domain (credit: NASA Earth Observatory / NASA's Visible Earth).
  const NASA = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images';
  const files = {
    'earth-day-nasa-21600.jpg': `${NASA}/bmng/bmng-base/september/world.200409.3x21600x10800.jpg`,
    'earth-night-nasa-13500.jpg': `${NASA}/imagerecords/144000/144898/BlackMarble_2016_3km.jpg`,
  };
  for (const [file, url] of Object.entries(files)) {
    if (existsSync(art(file))) continue;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    writeFileSync(art(file), Buffer.from(await response.arrayBuffer()));
  }
  for (const tier of ['2k', '4k', '8k']) mkdirSync(out(`earth/${tier}`), { recursive: true });
  const sizes = { '8k': [8192, 4096], '4k': [4096, 2048], '2k': [2048, 1024] };

  const day = await sharp(art('earth-day-nasa-21600.jpg'), { limitInputPixels: false }).resize(8192, 4096).removeAlpha().raw().toBuffer();
  for (const [tier, [w, h]] of Object.entries(sizes)) {
    await sharp(day, { raw: { width: 8192, height: 4096, channels: 3 } }).resize(w, h)
      .webp({ quality: tier === '8k' ? 74 : 80, effort: 5 }).toFile(out(`earth/${tier}/day.webp`));
  }

  // Black Marble shows land in dim blue; keep only the warm light of towns and roads.
  const night = await sharp(art('earth-night-nasa-13500.jpg'), { limitInputPixels: false }).resize(8192, 4096).removeAlpha().raw().toBuffer();
  const lights = Buffer.alloc(8192 * 4096);
  for (let i = 0; i < lights.length; i++) {
    const [r, g, b] = [night[i * 3], night[i * 3 + 1], night[i * 3 + 2]];
    lights[i] = Math.min(255, Math.max(0, (Math.max(r, g) - b * 0.74 - 6) * 1.9));
  }
  for (const [tier, [w, h]] of Object.entries(sizes)) {
    await grey(lights, 8192, 4096).resize(w, h).webp({ quality: 78, effort: 5 }).toFile(out(`earth/${tier}/night.webp`));
  }

  const sky = await clouds(4096, 2048);
  await grey(sky, 4096, 2048).webp({ quality: 74, effort: 5 }).toFile(out('earth/4k/clouds.webp'));
  await grey(sky, 4096, 2048).resize(2048, 1024).webp({ quality: 78, effort: 5 }).toFile(out('earth/2k/clouds.webp'));
}

/* ---------- Planets: a 3×3 sheet on black. Alpha comes from the disc plus the brightness of glow, rings and tails. ---------- */
async function planets() {
  mkdirSync(out('planets'), { recursive: true });
  const names = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  const sheet = await raw(sharp(source('planets'), { limitInputPixels: false }));
  const k = sheet.width / 1254;
  const cell = sheet.width / 3;
  const overrides = { saturn: [214, 1006, 104], ketu: [1033, 982, 97] };
  for (const [index, name] of names.entries()) {
    const left = Math.round((index % 3) * cell), top = Math.round(Math.floor(index / 3) * cell), size = Math.floor(cell);
    let disc = overrides[name]?.map((v) => v * k);
    if (!disc) {
      let [x0, y0, x1, y1] = [sheet.width, sheet.height, 0, 0];
      for (let y = top; y < top + size; y++) for (let x = left; x < left + size; x++) {
        const p = (y * sheet.width + x) * 4;
        if (Math.max(sheet.data[p], sheet.data[p + 1], sheet.data[p + 2]) > 46) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
      disc = [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2];
    }
    const tile = Buffer.alloc(size * size * 4);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const p = ((top + y) * sheet.width + left + x) * 4, t = (y * size + x) * 4;
      const [r, g, b] = [sheet.data[p], sheet.data[p + 1], sheet.data[p + 2]];
      const inside = Math.min(1, Math.max(0, (disc[2] - Math.hypot(left + x - disc[0], top + y - disc[1])) / k));
      const glow = Math.min(1, Math.max(0, (Math.max(r, g, b) - 10) / 90));
      tile.set([r, g, b, Math.round(255 * Math.max(inside, glow))], t);
    }
    await both(fromRaw({ data: tile, width: size, height: size, channels: 4 }), out(`planets/${name}`), 512, 72);
  }
}

/* ---------- Tarot: medallions from the art sheets (cards 0–5 and 12–21) plus drawn ones for 6–11. ---------- */
const CARD = 768;

async function medallions(name, ids) {
  const sheet = await raw(sharp(source(name), { limitInputPixels: false }));
  const [w, h] = [sheet.width / 3, sheet.height / 2];
  const k = sheet.width / 1536;
  const opaque = sheet.data.some((value, i) => i % 4 === 3 && value < 250) === false;
  for (const [n, id] of ids.entries()) {
    const left = Math.round((n % 3) * w), top = Math.round(Math.floor(n / 3) * h);
    const solid = (p) => (opaque ? Math.max(sheet.data[p], sheet.data[p + 1], sheet.data[p + 2]) > 34 : sheet.data[p + 3] > 90);
    let [x0, y0, x1, y1] = [sheet.width, sheet.height, 0, 0];
    for (let y = top; y < top + Math.floor(h); y++) for (let x = left; x < left + Math.floor(w); x++) {
      if (solid((y * sheet.width + x) * 4)) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
    const side = Math.round(Math.max(x1 - x0, y1 - y0) + 4 * k);
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const tile = Buffer.alloc(side * side * 4);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const sx = Math.round(cx - side / 2 + x), sy = Math.round(cy - side / 2 + y);
      if (sx < left || sy < top || sx >= left + w || sy >= top + h) continue;
      const p = (sy * sheet.width + sx) * 4, t = (y * side + x) * 4;
      let alpha = sheet.data[p + 3];
      if (opaque) alpha = Math.round(255 * Math.min(1, Math.max(0, (side / 2 - 2 * k - Math.hypot(x - side / 2, y - side / 2)) / (3 * k))));
      tile.set([sheet.data[p], sheet.data[p + 1], sheet.data[p + 2], alpha], t);
    }
    await both(fromRaw({ data: tile, width: side, height: side, channels: 4 }), out(`tarot/${id}`), CARD, 62);
  }
}

const star = (x, y, r, points = 8) => {
  const path = Array.from({ length: points * 2 }, (_, i) => {
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const radius = i % 2 ? r * 0.3 : i % 4 ? r * 0.62 : r;
    return `${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`;
  });
  return `<polygon points="${path.join(' ')}" fill="url(#gold)"/>`;
};
const rays = (x, y, from, to, count) => Array.from({ length: count }, (_, i) => {
  const a = (2 * Math.PI * i) / count;
  return `<line x1="${x + from * Math.cos(a)}" y1="${y + from * Math.sin(a)}" x2="${x + to * Math.cos(a)}" y2="${y + to * Math.sin(a)}"/>`;
}).join('');

const EMBLEMS = {
  // The Lovers
  6: `<circle cx="214" cy="292" r="72"/><circle cx="298" cy="292" r="72"/>${star(256, 150, 52)}<path d="M256 250c-14-18-40-8-34 14 4 16 34 34 34 34s30-18 34-34c6-22-20-32-34-14z"/>`,
  // The Chariot
  7: `<circle cx="256" cy="306" r="84"/><circle cx="256" cy="306" r="18"/>${rays(256, 306, 18, 84, 8)}<path d="M128 200q128-120 256 0"/><path d="M136 200h240"/><path d="M96 312a40 40 0 1 0 30 66 34 34 0 1 1-30-66zM416 312a40 40 0 1 1-30 66 34 34 0 1 0 30-66z"/>${star(256, 164, 22)}`,
  // Strength
  8: `${rays(256, 300, 70, 122, 24)}<circle cx="256" cy="300" r="66"/><path d="M230 286q10-10 20 0M262 286q10-10 20 0M256 300v20M236 330q20 16 40 0M256 320l-12 8M256 320l12 8"/><path d="M256 150c-22-30-64-30-64 0s42 30 64 0 64-30 64 0-42 30-64 0z"/>`,
  // The Hermit
  9: `<path d="M226 176h60l24 40v96l-24 36h-60l-24-36v-96z"/><path d="M236 176v-18a20 20 0 0 1 40 0v18M202 216h108M202 312h108"/>${star(256, 264, 44, 6)}<path d="M96 402l74-66 40 34 46-52 54 62 42-32 64 54"/>${star(148, 170, 14)}${star(372, 152, 18)}`,
  // Wheel of Fortune
  10: `<circle cx="256" cy="256" r="128"/><circle cx="256" cy="256" r="98"/><circle cx="256" cy="256" r="34"/>${rays(256, 256, 34, 128, 8)}${Array.from({ length: 12 }, (_, i) => `<circle cx="${256 + 113 * Math.cos((i + 0.5) * Math.PI / 6)}" cy="${256 + 113 * Math.sin((i + 0.5) * Math.PI / 6)}" r="5" fill="url(#gold)"/>`).join('')}${star(256, 256, 22)}<path d="M256 96l12 24h-24zM256 416l-12-24h24z" fill="url(#gold)"/>`,
  // Justice
  11: `<path d="M256 150v240M200 392h112M150 196h212"/><circle cx="256" cy="196" r="10"/><path d="M150 196l-40 96M150 196l40 96M362 196l-40 96M362 196l40 96"/><path d="M106 292a44 30 0 0 0 88 0zM318 292a44 30 0 0 0 88 0z"/>${star(256, 126, 26)}`,
};

async function drawnCards() {
  for (const [id, body] of Object.entries(EMBLEMS)) {
    let seed = Number(id) * 97;
    const random = () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 70 }, () => {
      const a = random() * 2 * Math.PI, r = Math.sqrt(random()) * 214;
      return `<circle cx="${256 + r * Math.cos(a)}" cy="${256 + r * Math.sin(a)}" r="${0.6 + random() * 1.4}" fill="#cfd4ff" opacity="${0.3 + random() * 0.6}"/>`;
    }).join('');
    // A laurel wreath like the engraved medallions: two branches rising from the foot.
    const wreath = [-1, 1].map((side) => Array.from({ length: 17 }, (_, i) => {
      const a = Math.PI / 2 + side * (0.12 + i * 0.17);
      return [-24, 24].map((lean) => {
        const r = 214 + (lean > 0 ? 10 : -10);
        const [x, y] = [256 + r * Math.cos(a), 256 + r * Math.sin(a)];
        const turn = (a * 180) / Math.PI + side * 90 + side * lean;
        return `<ellipse cx="${x}" cy="${y}" rx="${16 - i * 0.35}" ry="${6 - i * 0.14}" transform="rotate(${turn} ${x} ${y})" fill="url(#gold)" opacity="${lean > 0 ? 0.95 : 0.75}"/>`;
      }).join('');
    }).join('')).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD}" height="${CARD}" viewBox="0 0 512 512">
    <defs>
      <radialGradient id="sky" cx="0.5" cy="0.45" r="0.55"><stop offset="0" stop-color="#2b2170"/><stop offset="0.65" stop-color="#161244"/><stop offset="1" stop-color="#0a0820"/></radialGradient>
      <radialGradient id="violet"><stop offset="0" stop-color="#8b5cf6" stop-opacity="0.55"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
      <radialGradient id="blue"><stop offset="0" stop-color="#3b82f6" stop-opacity="0.4"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></radialGradient>
      <radialGradient id="halo"><stop offset="0" stop-color="#ffdd99" stop-opacity="0.34"/><stop offset="1" stop-color="#ffdd99" stop-opacity="0"/></radialGradient>
      <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="120" y1="100" x2="400" y2="420"><stop offset="0" stop-color="#fff0c2"/><stop offset="0.55" stop-color="#e2b45a"/><stop offset="1" stop-color="#b78436"/></linearGradient>
      <clipPath id="disc"><circle cx="256" cy="256" r="244"/></clipPath>
    </defs>
    <circle cx="256" cy="256" r="246" fill="url(#sky)"/>
    <g clip-path="url(#disc)">
      <ellipse cx="150" cy="190" rx="190" ry="90" transform="rotate(-32 150 190)" fill="url(#violet)"/>
      <ellipse cx="380" cy="330" rx="170" ry="80" transform="rotate(-32 380 330)" fill="url(#blue)"/>
      <circle cx="256" cy="260" r="150" fill="url(#halo)"/>
    </g>${stars}${wreath}
    <g fill="none" stroke="url(#gold)">
      <circle cx="256" cy="256" r="246" stroke-width="5"/>
      <circle cx="256" cy="256" r="174" stroke-width="1.5" opacity="0.6"/>
      <circle cx="256" cy="256" r="164" stroke-width="2" stroke-dasharray="1 13" stroke-linecap="round" opacity="0.8"/>
      <g stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(256 262) scale(0.92) translate(-256 -262)">${body}</g>
    </g>
  </svg>`;
    await both(sharp(Buffer.from(svg)), out(`tarot/${id}`), CARD, 72);
  }
}

/* ---------- Deep-space backdrop: 4K and HD for wide screens, a portrait crop for phones. ---------- */
async function nebula() {
  const big = await sharp(source('nebula'), { limitInputPixels: false }).png().toBuffer();
  const { width, height } = await sharp(big).metadata();
  const portraitWidth = Math.round((height * 1440) / 3120);
  const variants = {
    'nebula-wide-3840': sharp(big).resize(3840),
    'nebula-wide-1920': sharp(big).resize(1920),
    // The bright band sits upper right, so phones get the right-hand slice.
    'nebula-tall-1440': sharp(big).extract({ left: width - portraitWidth, top: 0, width: portraitWidth, height }).resize(1440, 3120),
  };
  for (const [name, image] of Object.entries(variants)) {
    const png = await image.png().toBuffer();
    await sharp(png).avif({ quality: 46, effort: 6 }).toFile(out(`${name}.avif`));
    await sharp(png).webp({ quality: 66, effort: 6 }).toFile(out(`${name}.webp`));
  }
}

async function build() {
  mkdirSync(out('tarot'), { recursive: true });
  const only = process.argv[2]?.split(',');
  const want = (step) => !only || only.includes(step);
  if (want('earth')) await earth();
  if (want('planets')) await planets();
  if (want('tarot')) {
    await medallions('tarot-1', [0, 1, 2, 3, 4, 5]);
    await medallions('tarot-3', [12, 13, 14, 15, 16, 17]);
    await medallions('tarot-4', [18, 19, 20, 21, 'back', 'numbers']);
    await drawnCards();
  }
  if (want('nebula')) await nebula();
  for (const file of ['earth/8k/day.webp', 'earth/4k/day.webp', 'earth/8k/night.webp', 'earth/4k/clouds.webp', 'nebula-wide-3840.avif', 'planets/saturn.avif', 'tarot/0.avif']) {
    if (existsSync(out(file))) console.log(file, `${Math.round(statSync(out(file)).size / 1024)} KB`);
  }
}

// Cloud rows are computed on worker threads; everything else runs here once all helpers exist.
if (!isMainThread) {
  const { width, height, from, to } = workerData;
  parentPort.postMessage(cloudRows(width, height, from, to));
} else {
  await build();
}
