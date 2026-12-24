import { useCallback, useEffect, useRef, useState } from 'react';
import { LiteFlight } from './LiteFlight';
import { createScene, DURATION, loadEarthMaps, renderScale, SHORT_START, textureTier, thisScreen, type Tier, type Viewpoint } from './scene';

interface Props {
  mode: 'full' | 'short';
  home: Viewpoint;
  tagline: string;
  skipLabel: string;
  /** Called as the flight ends, so the app can rise to meet it. */
  onArrive: () => void;
  onDone: () => void;
}

const BASE = import.meta.env.BASE_URL;
const FADE_MS = 700;
/** Longest dark pause while the maps load before falling back to 2K. */
const SHARP_WAIT_MS = 1500;
/** Length of the pre-rendered flight, matching its CSS timings. */
const LITE_MS = { full: 6600, short: 2200 };

/** The screen's own resolution if it arrives quickly, else 2K. Loading first means no hitch mid-flight. */
async function loadMaps(tier: Tier) {
  if (tier !== '2k') {
    const sharp = await Promise.race([
      loadEarthMaps(BASE, tier).catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), SHARP_WAIT_MS)),
    ]);
    if (sharp) return sharp;
  }
  return loadEarthMaps(BASE, '2k');
}

export function Intro({ mode, home, tagline, skipLabel, onArrive, onDone }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [lite, setLite] = useState(false);
  const [flying, setFlying] = useState(false);
  const leave = useCallback(() => setLeaving(true), []);
  const takeOff = useCallback(() => setFlying(true), []);

  useEffect(() => {
    if (!leaving) return;
    onArrive();
    const timer = setTimeout(onDone, FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onArrive, onDone]);

  useEffect(() => {
    skip.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && leave();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leave]);

  useEffect(() => {
    if (!lite || !flying) return;
    const timer = setTimeout(leave, LITE_MS[mode]);
    return () => clearTimeout(timer);
  }, [lite, flying, mode, leave]);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    // Refused when there is no real GPU; the pre-rendered flight takes over.
    const fallBack = () => {
      setFlying(false);
      setLite(true);
    };
    const scene = createScene(target, home);
    if (!scene) {
      fallBack();
      return;
    }
    let frame = 0;
    let ready = false;
    let disposed = false;
    loadMaps(textureTier(thisScreen(), scene.maxTextureSize))
      .then((maps) => {
        if (disposed) return;
        scene.setMaps(maps);
        ready = true;
        setFlying(true);
      })
      .catch(() => !disposed && fallBack());

    let time = mode === 'short' ? SHORT_START : 0;
    let last = performance.now();
    let scale = renderScale(target.clientWidth, target.clientHeight, window.devicePixelRatio);
    let frames = 0;
    let slow = 0;
    let waited = 0;
    const tick = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!ready) {
        if ((waited += delta) > 4) fallBack();
        else frame = requestAnimationFrame(tick);
        return;
      }
      time += delta;
      // Trade sharpness for smoothness on modest GPUs; give up if it still stutters.
      frames++;
      if (delta > 0.025) slow++;
      if (frames === 24) {
        if (slow > 12) {
          if (scale <= 0.6) {
            // Restarting as pictures only makes sense near the beginning.
            if (time < 1.5) fallBack();
            else leave();
            return;
          }
          scale = Math.max(0.6, scale * 0.7);
        }
        frames = slow = 0;
      }
      scene.render(time, scale);
      if (time >= DURATION) leave();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Never let a stalled tab or driver hold the app hostage.
    const failsafe = setTimeout(leave, (DURATION + 6) * 1000);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(failsafe);
      scene.dispose();
    };
  }, [mode, home, leave]);

  return (
    <div className={`intro intro-${mode}${flying ? ' intro-flying' : ''}${leaving ? ' intro-leaving' : ''}`}>
      {lite ? <LiteFlight mode={mode} onReady={takeOff} /> : <canvas ref={canvas} aria-hidden />}
      <div className="intro-title" aria-hidden>
        <span lang="en">Nakshatra</span>
        <small>{tagline}</small>
      </div>
      <button ref={skip} type="button" className="intro-skip" onClick={leave}>{skipLabel}</button>
    </div>
  );
}
