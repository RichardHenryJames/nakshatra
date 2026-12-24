import { useSyncExternalStore } from 'react';

/*
 * Without a graphics card (virtual machines, remote desktop, old PCs) every animated or blurred pixel is drawn by
 * the processor. Such computers get lighter effects; phones and tablets are never touched.
 */

let slow = false;
const listeners = new Set<() => void>();

export function markSlowGraphics(): void {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const check = () => {
    const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }
    slow = true;
    document.documentElement.dataset.gpu = 'none';
    listeners.forEach((notify) => notify());
  };
  // After the first paint, so creating the test context never delays the screen.
  if ('requestIdleCallback' in window) window.requestIdleCallback(check, { timeout: 1500 });
  else setTimeout(check, 300);
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

export const useSlowGraphics = () => useSyncExternalStore(subscribe, () => slow);
