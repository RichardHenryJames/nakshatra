import { useEffect, useRef } from 'react';
import { Art } from '../components/Art';
import { Horizon } from '../components/Horizon';
import { Starfield } from '../components/Starfield';

/** Longest wait for the pictures before starting anyway. */
const IMAGE_WAIT_MS = 2000;

/**
 * The same journey for devices without a graphics card: pre-rendered Saturn, Earth and horizon,
 * moved with CSS transforms, which stay smooth even without a GPU.
 */
export function LiteFlight({ mode, onReady }: { mode: 'full' | 'short'; onReady: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const decoded = Promise.all([...root.current!.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
    void Promise.race([decoded, new Promise((resolve) => setTimeout(resolve, IMAGE_WAIT_MS))]).then(() => !cancelled && onReady());
    return () => {
      cancelled = true;
    };
  }, [onReady]);

  return (
    <div ref={root} className="lite" aria-hidden>
      <Starfield />
      {mode === 'full' && <Art name="opening/saturn" className="lite-saturn" eager />}
      {mode === 'full' && <Art name="opening/earth" className="lite-earth" eager />}
      <Horizon className="lite-horizon" eager />
    </div>
  );
}
