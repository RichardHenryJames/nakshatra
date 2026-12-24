import type { Settings } from '../state/model';

const REDUCE = '(prefers-reduced-motion: reduce)';

export const deviceReducesMotion = () => window.matchMedia(REDUCE).matches;

/** Whether to hold things still: chosen in the app, otherwise whatever the device asks for. */
export const holdsStill = (choice: Settings['motion']) => choice === 'off' || (choice !== 'on' && deviceReducesMotion());

/** Marks the page for the stylesheet and keeps following the device while the choice is "auto". */
export function applyMotion(choice: Settings['motion']): () => void {
  const apply = () => {
    document.documentElement.dataset.motion = holdsStill(choice) ? 'reduced' : 'full';
  };
  apply();
  const media = window.matchMedia(REDUCE);
  media.addEventListener('change', apply);
  return () => media.removeEventListener('change', apply);
}
