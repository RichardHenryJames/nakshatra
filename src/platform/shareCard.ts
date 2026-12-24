import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isElectron, isNative } from './native';

export interface DayCard {
  file: string;
  brand: string;
  heading: string;
  date: string;
  score: number;
  scoreLabel: string;
  title: string;
  text: string;
  facts: [string, string][];
  footer: string;
  message: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;
const SCALE = 2;
const DISPLAY = "'Space Grotesk Variable', 'Noto Sans Devanagari', 'Nirmala UI', system-ui, sans-serif";

function wrap(context: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] += '…';
  return kept;
}

const loadImage = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

/** A 2160×2700 card (4K-class) for sharing: sharp on any screen and social app. */
export async function renderDayCard(card: DayCard): Promise<Blob> {
  await document.fonts?.load(`500 64px ${DISPLAY}`).catch(() => []);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * SCALE;
  canvas.height = HEIGHT * SCALE;
  const c = canvas.getContext('2d')!;
  c.scale(SCALE, SCALE);
  c.imageSmoothingQuality = 'high';
  c.fillStyle = '#03040b';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  // AVIF is what the app precaches, so the card also has its Earth offline.
  const visuals = `${import.meta.env.BASE_URL}visuals/horizon-wide-3840`;
  const earth = (await loadImage(`${visuals}.avif`)) ?? (await loadImage(`${visuals}.webp`));
  if (earth) {
    const height = (earth.height * WIDTH) / earth.width;
    c.drawImage(earth, 0, HEIGHT - height, WIDTH, height);
    const fade = c.createLinearGradient(0, HEIGHT - height, 0, HEIGHT - height * 0.45);
    fade.addColorStop(0, '#03040b');
    fade.addColorStop(1, 'rgba(3,4,11,0)');
    c.fillStyle = fade;
    c.fillRect(0, HEIGHT - height, WIDTH, height * 0.56);
  }
  // Scattered with a seeded generator: evenly stepped positions drew visible dotted lines.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 220; i++) {
    const x = random() * WIDTH, y = random() * HEIGHT * 0.62;
    c.fillStyle = `rgba(220,226,255,${0.2 + random() * 0.6})`;
    c.fillRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2);
  }

  c.textAlign = 'center';
  c.fillStyle = '#ebc57a';
  c.font = `500 34px ${DISPLAY}`;
  // Spacing out Devanagari tears letters from their vowel signs, so only Latin brands are tracked.
  c.fillText(/[\u0900-\u097F]/.test(card.brand) ? card.brand : card.brand.toUpperCase().split('').join(' '), WIDTH / 2, 96);
  c.fillStyle = '#a9aecb';
  c.font = `400 30px ${DISPLAY}`;
  c.fillText(card.date, WIDTH / 2, 148);
  c.fillStyle = '#ffffff';
  c.font = `500 58px ${DISPLAY}`;
  c.fillText(wrap(c, card.heading, WIDTH - 140, 1)[0], WIDTH / 2, 232);

  const [cx, cy, r] = [WIDTH / 2, 420, 128];
  c.lineWidth = 14;
  c.strokeStyle = 'rgba(160,170,255,0.16)';
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.stroke();
  const ring = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ring.addColorStop(0, '#ffe3a6');
  ring.addColorStop(0.55, '#e3a94a');
  ring.addColorStop(1, '#8a6cff');
  c.strokeStyle = ring;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * card.score) / 100);
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = `300 104px ${DISPLAY}`;
  c.fillText(String(card.score), cx, cy + 30);
  c.fillStyle = '#a9aecb';
  c.font = `500 24px ${DISPLAY}`;
  c.fillText(card.scoreLabel, cx, cy + 74);

  let y = 636;
  c.fillStyle = '#ffffff';
  c.font = `500 48px ${DISPLAY}`;
  for (const line of wrap(c, card.title, WIDTH - 160, 2)) {
    c.fillText(line, WIDTH / 2, y);
    y += 60;
  }
  c.fillStyle = '#c6cae4';
  c.font = `400 32px ${DISPLAY}`;
  y += 6;
  for (const line of wrap(c, card.text, WIDTH - 200, 3)) {
    c.fillText(line, WIDTH / 2, y);
    y += 46;
  }

  y += 30;
  const width = (WIDTH - 140 - (card.facts.length - 1) * 16) / card.facts.length;
  card.facts.forEach(([label, value], i) => {
    const x = 70 + i * (width + 16);
    c.fillStyle = 'rgba(10,12,28,0.72)';
    c.strokeStyle = 'rgba(175,182,255,0.22)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(x, y, width, 118, 24);
    c.fill();
    c.stroke();
    c.fillStyle = '#a9aecb';
    c.font = `500 24px ${DISPLAY}`;
    c.fillText(wrap(c, label, width - 24, 1)[0], x + width / 2, y + 44);
    c.fillStyle = '#ffffff';
    c.font = `600 30px ${DISPLAY}`;
    // Time ranges are long, especially in Hindi: shrink rather than cut them off.
    const size = Math.floor(30 * Math.min(1, (width - 20) / c.measureText(value).width));
    c.font = `600 ${size}px ${DISPLAY}`;
    c.fillText(value, x + width / 2, y + 88);
  });

  c.fillStyle = 'rgba(255,255,255,0.86)';
  c.font = `400 24px ${DISPLAY}`;
  c.shadowColor = 'rgba(0,0,0,0.8)';
  c.shadowBlur = 12;
  c.fillText(card.footer, WIDTH / 2, HEIGHT - 42);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/jpeg', 0.92));
}

const toBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

const SHARED_PREFIX = 'nakshatra-';

/** Removes shared cards and kundlis left in the Android cache; they show the person's name. */
export async function clearSharedCards(): Promise<void> {
  if (!isNative) return;
  const { files } = await Filesystem.readdir({ path: '', directory: Directory.Cache });
  await Promise.all(files.filter((f) => f.name.startsWith(SHARED_PREFIX) && /\.(jpg|pdf)$/.test(f.name))
    .map((f) => Filesystem.deleteFile({ path: f.name, directory: Directory.Cache })));
}

/** Opens the share sheet with a file, or downloads it where there is none. */
export async function shareFile(blob: Blob, name: string, title: string, message: string): Promise<'shared' | 'saved' | 'failed'> {
  if (isNative) {
    await clearSharedCards().catch(() => {});
    const { uri } = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: Directory.Cache });
    try {
      await Share.share({ title, text: message, files: [uri] });
      return 'shared';
    } catch (error) {
      return /cancel/i.test(String(error)) ? 'shared' : 'failed';
    }
  }
  const file = new File([blob], name, { type: blob.type });
  if (!isElectron && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text: message });
      return 'shared';
    } catch (error) {
      if (/abort/i.test(String(error))) return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'saved';
}

export async function shareDayCard(card: DayCard): Promise<'shared' | 'saved' | 'failed'> {
  return shareFile(await renderDayCard(card), card.file, card.brand, card.message);
}
