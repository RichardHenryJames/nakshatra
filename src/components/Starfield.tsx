import { useEffect, useRef, useState } from 'react';

/** Small seeded generator, so stars stay put when the canvas is redrawn. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLORS = ['#ffffff', '#cdd6ff', '#ffe8c0', '#bde6ff'];

function paint(canvas: HTMLCanvasElement, width: number, height: number) {
  // Up to 3 device pixels per point keeps stars crisp on the densest phones and 4K monitors.
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.scale(scale, scale);
  const next = random(11);
  const count = Math.min(650, Math.round((width * height) / 2800));
  for (let i = 0; i < count; i++) {
    const [x, y] = [next() * width, next() * height];
    const bright = next() > 0.95;
    context.globalAlpha = bright ? 0.9 : 0.18 + next() * 0.45;
    context.fillStyle = COLORS[Math.floor(next() * COLORS.length)];
    context.beginPath();
    context.arc(x, y, bright ? 1.3 : 0.3 + next() * 0.65, 0, Math.PI * 2);
    context.fill();
  }
}

const twinkle = random(5);
const TWINKLES = Array.from({ length: 18 }, () => ({
  left: `${twinkle() * 100}%`, top: `${twinkle() * 100}%`, animationDelay: `${-twinkle() * 6}s`, animationDuration: `${3 + twinkle() * 4}s`,
}));

/** The backdrop behind every screen: painted once, so it costs nothing per frame beyond a few CSS animations. */
export function Starfield() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let width = 0, height = 0;
    const redraw = () => {
      // Sized for the tallest the viewport gets, so a collapsing toolbar or keyboard does not repaint.
      const nextWidth = window.innerWidth;
      const nextHeight = Math.max(window.innerHeight, window.screen.height);
      if (nextWidth === width && nextHeight <= height) return;
      width = nextWidth;
      height = nextHeight;
      paint(target, width, height);
      setPainted(true);
    };
    redraw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, []);

  return (
    <div className="starfield" aria-hidden>
      <div className="starfield-nebula" />
      <canvas ref={canvas} />
      {painted && TWINKLES.map((style, i) => <span key={i} className="twinkle" style={style} />)}
      <span className="meteor" />
      <span className="meteor" />
    </div>
  );
}
