import { registerSW } from 'virtual:pwa-register';
import { UPDATED_KEY } from './intent';

/** How often an open tab asks whether a newer version has been deployed. */
const CHECK_MS = 60 * 60 * 1000;

let apply: (() => void) | null = null;
let typed = false;

/**
 * New versions install themselves, at a moment when reloading cannot lose anything: before the page has
 * been touched, when moving to another screen, or when looking away with nothing half-typed.
 */
export function startServiceWorker() {
  let touched = false;
  const touch = () => { touched = true; };
  addEventListener('pointerdown', touch, { capture: true, once: true });
  addEventListener('keydown', touch, { capture: true, once: true });
  addEventListener('input', () => { typed = true; }, true);
  addEventListener('submit', () => { typed = false; }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && !typed && !document.querySelector('dialog[open]')) apply?.();
  });

  // Registered once the page has loaded, so the offline download never competes with the first screen.
  const update = registerSW({
    onNeedRefresh() {
      apply = () => {
        apply = null;
        try {
          sessionStorage.setItem(UPDATED_KEY, '1');
        } catch { /* storage blocked: the reload shows the opening again */ }
        void update(true);
      };
      if (!touched) apply();
    },
    onRegisteredSW(_url, registration) {
      const check = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) void registration?.update().catch(() => {});
      };
      setInterval(check, CHECK_MS);
      document.addEventListener('visibilitychange', check);
    },
  });
}

/** Called after moving to another screen: whatever was typed on the last one is gone already. */
export function screenChanged() {
  typed = false;
  apply?.();
}
