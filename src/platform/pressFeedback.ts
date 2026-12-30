const PRESSABLE = '.btn, .list-item, .tile, .rashi-tile, .chip, .profile-chip, .icon-btn, .segmented label, .tabbar a:not(.tab-ask)';

/** A soft ripple from the point of touch on anything pressable, styled by `.ripple` in app.css. */
export function installPressFeedback(): void {
  document.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || document.documentElement.dataset.motion === 'reduced') return;
    const host = (event.target as Element).closest?.<HTMLElement>(PRESSABLE);
    if (!host || host.matches(':disabled, [aria-disabled="true"]') || host.querySelector('input:disabled')) return;
    const box = host.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.setAttribute('aria-hidden', 'true');
    Object.assign(ripple.style, { left: `${x - radius}px`, top: `${y - radius}px`, width: `${radius * 2}px`, height: `${radius * 2}px` });
    ripple.addEventListener('animationend', () => ripple.remove());
    setTimeout(() => ripple.remove(), 900);
    host.append(ripple);
  }, { passive: true });
}
