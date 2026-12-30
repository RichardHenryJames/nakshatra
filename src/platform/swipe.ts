/** Edge starts belong to the system back gesture. */
const EDGE = 24;
const OWN_GESTURE = 'input, textarea, select, dialog, .segmented, [data-no-swipe]';

/** Which neighbouring tab a swipe should open, or null when it was not a deliberate sideways swipe. */
export function swipeTarget(dx: number, dy: number, ms: number, index: number, count: number): number | null {
  const distance = Math.abs(dx);
  if (distance < 1.6 * Math.abs(dy)) return null;
  const flick = distance > 40 && distance / Math.max(1, ms) > 0.45;
  if (distance < 80 && !flick) return null;
  const next = index + (dx < 0 ? 1 : -1);
  return next >= 0 && next < count ? next : null;
}

/** Content that scrolls sideways keeps its own swipes. */
function scrollsSideways(element: Element | null, stop: Element): boolean {
  for (; element && element !== stop; element = element.parentElement) {
    if (element.scrollWidth > element.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(element).overflowX)) return true;
  }
  return false;
}

interface SwipeOptions {
  index: number;
  count: number;
  onSwipe: (index: number) => void;
}

/** Lets the page follow a sideways finger and opens the neighbouring tab when it travels far enough. */
export function attachSwipe(area: HTMLElement, { index, count, onSwipe }: SwipeOptions): () => void {
  let start: { x: number; y: number; time: number } | null = null;
  let sideways = false;

  const settle = (animate: boolean) => {
    area.style.transition = animate ? 'transform 0.3s var(--ease-out)' : '';
    area.style.transform = '';
  };

  const down = (event: TouchEvent) => {
    start = null;
    sideways = false;
    const touch = event.touches[0];
    const target = event.target as Element;
    // Only phones and tablets with the tab bar showing; the sidebar layout has no neighbouring tabs to slide to.
    if (event.touches.length !== 1 || !window.matchMedia('(max-width: 899px)').matches) return;
    if (touch.clientX < EDGE || touch.clientX > window.innerWidth - EDGE) return;
    if (target.closest(OWN_GESTURE) || scrollsSideways(target, area) || !window.getSelection()?.isCollapsed) return;
    start = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
  };

  const move = (event: TouchEvent) => {
    if (!start) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (!sideways) {
      if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) start = null;
      else if (Math.abs(dx) > 12 && Math.abs(dx) > 1.6 * Math.abs(dy)) sideways = true;
      if (!sideways) return;
    }
    if (document.documentElement.dataset.motion === 'reduced') return;
    const next = index + (dx < 0 ? 1 : -1);
    // Resistance at the first and last tab shows there is nothing further.
    area.style.transition = '';
    area.style.transform = `translateX(${Math.round(dx * (next >= 0 && next < count ? 0.45 : 0.12))}px)`;
  };

  const up = (event: TouchEvent) => {
    if (!start || !sideways) {
      start = null;
      return;
    }
    const touch = event.changedTouches[0];
    const target = swipeTarget(touch.clientX - start.x, touch.clientY - start.y, event.timeStamp - start.time, index, count);
    start = null;
    if (target === null) settle(true);
    else {
      // The next screen brings its own entrance, so this one snaps back at once.
      settle(false);
      onSwipe(target);
    }
  };

  const cancel = () => {
    start = null;
    settle(true);
  };

  area.addEventListener('touchstart', down, { passive: true });
  area.addEventListener('touchmove', move, { passive: true });
  area.addEventListener('touchend', up);
  area.addEventListener('touchcancel', cancel);
  return () => {
    area.removeEventListener('touchstart', down);
    area.removeEventListener('touchmove', move);
    area.removeEventListener('touchend', up);
    area.removeEventListener('touchcancel', cancel);
    settle(false);
  };
}
