/**
 * The kundli as a PDF. Pages are drawn on canvas, so Hindi is shaped exactly as on screen, and each
 * page is stored as a JPEG inside a minimal PDF.
 */
import {
  NORTH_HOUSES, NORTH_LINES, NORTH_SIGN_LABELS, SOUTH_CELLS, SOUTH_LINES, planetSpots, type ChartPlanet,
} from '../components/chartLayout';

export interface ReportChart {
  title: string;
  firstSign: number;
  planetsBySign: ChartPlanet[][];
}

export type ReportBlock =
  | { heading: string }
  | { text: string; muted?: boolean }
  | { facts: [string, string][] }
  | { charts: ReportChart[]; style: 'north' | 'south'; ascLabel: string }
  /** Column widths are relative; the highlighted row is shaded. */
  | { head: string[]; rows: string[][]; widths: number[]; highlight?: number };

export interface KundliReport {
  file: string;
  brand: string;
  title: string;
  name: string;
  born: string;
  blocks: ReportBlock[];
  footer: string;
  message: string;
}

const WIDTH = 1240;
const HEIGHT = 1754; // A4 at 150 dpi
const MARGIN = 80;
const SCALE = 1.5;
const CONTENT = WIDTH - 2 * MARGIN;
const BOTTOM = HEIGHT - 110;
const FONT = "'Space Grotesk Variable', 'Noto Sans Devanagari', 'Nirmala UI', system-ui, sans-serif";
const INK = '#17182d';
const MUTED = '#5d6180';
const ACCENT = '#4a33b0';
const LINE = '#d3d4e6';
const SHADE = '#eeeafd';

function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function chart(c: CanvasRenderingContext2D, data: ReportChart, style: 'north' | 'south', ascLabel: string, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 400, size / 400);
  c.strokeStyle = ACCENT;
  c.lineWidth = 1.6;
  c.strokeRect(0, 0, 400, 400);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const planets = (cx: number, cy: number, list: ChartPlanet[]) => {
    planetSpots(cx, cy, list.length).forEach(([px, py], i) => {
      c.fillStyle = INK;
      c.font = `600 17px ${FONT}`;
      c.fillText(list[i].label, px, py);
      if (!list[i].retrograde) return;
      const after = c.measureText(list[i].label).width / 2 + 5;
      c.fillStyle = MUTED;
      c.font = `600 11px ${FONT}`;
      c.fillText('R', px + after, py - 6);
    });
  };
  const small = (text: string, tx: number, ty: number) => {
    c.fillStyle = MUTED;
    c.font = `500 13px ${FONT}`;
    c.fillText(text, tx, ty);
  };
  c.stroke(new Path2D(style === 'north' ? NORTH_LINES : SOUTH_LINES));
  if (style === 'north') {
    NORTH_HOUSES.forEach(([hx, hy], house) => {
      const sign = (data.firstSign + house) % 12;
      small(String(sign + 1), ...NORTH_SIGN_LABELS[house]);
      planets(hx, hy, data.planetsBySign[sign]);
    });
  } else {
    SOUTH_CELLS.forEach(([column, row], sign) => {
      if (sign === data.firstSign) {
        c.stroke(new Path2D(`M${column * 100} ${row * 100 + 26}L${column * 100 + 26} ${row * 100}`));
        small(ascLabel, column * 100 + 76, row * 100 + 14);
      }
      planets(column * 100 + 50, row * 100 + 55, data.planetsBySign[sign]);
    });
  }
  c.restore();
}

/** Lays the blocks out top to bottom, starting a new page whenever the next piece would not fit. */
export function drawReport(report: KundliReport): HTMLCanvasElement[] {
  const pages: HTMLCanvasElement[] = [];
  let c!: CanvasRenderingContext2D;
  let y = 0;

  const newPage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH * SCALE;
    canvas.height = HEIGHT * SCALE;
    c = canvas.getContext('2d')!;
    c.scale(SCALE, SCALE);
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, WIDTH, HEIGHT);
    pages.push(canvas);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    c.fillStyle = ACCENT;
    c.font = `600 34px ${FONT}`;
    c.fillText(report.brand, MARGIN, 90);
    c.textAlign = 'right';
    c.fillStyle = MUTED;
    c.font = `500 26px ${FONT}`;
    c.fillText(report.title, WIDTH - MARGIN, 90);
    c.strokeStyle = LINE;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(MARGIN, 112);
    c.lineTo(WIDTH - MARGIN, 112);
    c.stroke();
    c.textAlign = 'left';
    y = 150;
  };
  const room = (height: number) => {
    if (y + height > BOTTOM) newPage();
  };
  const lines = (text: string, font: string, color: string, height: number, x = MARGIN, width = CONTENT) => {
    c.font = font;
    for (const line of wrap(c, text, width)) {
      room(height);
      c.font = font;
      c.fillStyle = color;
      c.fillText(line, x, y + height * 0.72);
      y += height;
    }
  };

  newPage();
  lines(report.name, `600 52px ${FONT}`, INK, 66);
  lines(report.born, `400 26px ${FONT}`, MUTED, 40);
  y += 16;

  for (const block of report.blocks) {
    if ('heading' in block) {
      // Keep a heading with at least the first lines under it.
      room(150);
      y += 18;
      lines(block.heading, `600 32px ${FONT}`, ACCENT, 46);
      y += 6;
    } else if ('text' in block) {
      lines(block.text, `400 24px ${FONT}`, block.muted ? MUTED : INK, 38);
      y += 8;
    } else if ('facts' in block) {
      const half = CONTENT / 2;
      for (let i = 0; i < block.facts.length; i += 2) {
        room(70);
        block.facts.slice(i, i + 2).forEach(([label, value], column) => {
          const x = MARGIN + column * half;
          c.fillStyle = MUTED;
          c.font = `500 20px ${FONT}`;
          c.fillText(label, x, y + 24);
          c.fillStyle = INK;
          c.font = `600 26px ${FONT}`;
          c.fillText(wrap(c, value, half - 30)[0], x, y + 58);
        });
        y += 74;
      }
      y += 10;
    } else if ('charts' in block) {
      const size = (CONTENT - 40) / 2;
      room(size + 60);
      block.charts.forEach((data, i) => {
        const x = MARGIN + i * (size + 40);
        c.fillStyle = INK;
        c.font = `600 26px ${FONT}`;
        c.textAlign = 'center';
        c.fillText(data.title, x + size / 2, y + 30);
        c.textAlign = 'left';
        chart(c, data, block.style, block.ascLabel, x, y + 46, size);
      });
      y += size + 70;
    } else {
      const total = block.widths.reduce((a, b) => a + b, 0);
      const widths = block.widths.map((w) => (w / total) * CONTENT);
      const rows = [block.head, ...block.rows].map((cells, index) => {
        c.font = index ? `400 22px ${FONT}` : `600 21px ${FONT}`;
        const wrapped = cells.map((cell, i) => wrap(c, cell, widths[i] - 16));
        return { font: c.font, wrapped, height: Math.max(...wrapped.map((w) => w.length)) * 32 + 12 };
      });
      // A table that fits on one page is never split across two.
      const height = rows.reduce((sum, r) => sum + r.height, 0);
      if (height <= BOTTOM - 150) room(height);
      rows.forEach((row, index) => {
        room(row.height);
        if (index - 1 === block.highlight) {
          c.fillStyle = SHADE;
          c.fillRect(MARGIN, y, CONTENT, row.height);
        }
        let x = MARGIN;
        c.font = row.font;
        c.fillStyle = index ? INK : MUTED;
        row.wrapped.forEach((text, i) => {
          text.forEach((line, n) => c.fillText(line, x + 8, y + 30 + n * 32));
          x += widths[i];
        });
        c.strokeStyle = LINE;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(MARGIN, y + row.height);
        c.lineTo(MARGIN + CONTENT, y + row.height);
        c.stroke();
        y += row.height;
      });
      y += 20;
    }
  }

  pages.forEach((canvas, i) => {
    const page = canvas.getContext('2d')!;
    page.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    page.textAlign = 'left';
    page.fillStyle = MUTED;
    page.font = `400 19px ${FONT}`;
    page.fillText(report.footer, MARGIN, HEIGHT - 60);
    page.textAlign = 'right';
    page.fillText(`${i + 1} / ${pages.length}`, WIDTH - MARGIN, HEIGHT - 60);
  });
  return pages;
}

/** A PDF with one A4 page per JPEG. */
export function jpegPdf(pages: { jpeg: Uint8Array<ArrayBuffer>; width: number; height: number }[]): Blob {
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof data === 'string' ? encoder.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (id: number, dictionary: string, stream?: Uint8Array<ArrayBuffer>) => {
    offsets[id] = length;
    push(`${id} 0 obj\n${dictionary}`);
    if (stream) {
      push('\nstream\n');
      push(stream);
      push('\nendstream');
    }
    push('\nendobj\n');
  };

  push('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  pages.forEach((page, i) => {
    const [pageId, imageId, contentId] = [3 + i * 3, 4 + i * 3, 5 + i * 3];
    object(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Page ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    object(imageId, `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>`, page.jpeg);
    const content = encoder.encode('q 595 0 0 842 0 0 cm /Page Do Q');
    object(contentId, `<< /Length ${content.length} >>`, content);
  });

  const xref = length;
  push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  push(offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join(''));
  push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

export async function renderKundliPdf(report: KundliReport): Promise<Blob> {
  // Canvas cannot wait for a font that has not been asked for yet.
  await document.fonts?.load(`600 26px ${FONT}`, `${report.name} अ`).catch(() => []);
  const pages = await Promise.all(drawReport(report).map(async (canvas) => {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/jpeg', 0.9));
    return { jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height };
  }));
  return jpegPdf(pages);
}
