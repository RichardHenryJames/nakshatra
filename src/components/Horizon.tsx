const BASE = import.meta.env.BASE_URL;

/** Renders of the Earth from the opening, in 4K for wide screens and at phone shape for portrait. */
const set = (shape: 'wide' | 'tall', format: 'avif' | 'webp') =>
  (shape === 'wide' ? [1920, 3840] : [720, 1440]).map((w) => `${BASE}visuals/horizon-${shape}-${w}.${format} ${w}w`).join(', ');

export function Horizon({ className, eager, wide }: { className?: string; eager?: boolean; wide?: boolean }) {
  return (
    <picture>
      {!wide && <source media="(orientation: portrait)" type="image/avif" srcSet={set('tall', 'avif')} sizes="100vw" />}
      {!wide && <source media="(orientation: portrait)" type="image/webp" srcSet={set('tall', 'webp')} sizes="100vw" />}
      <source type="image/avif" srcSet={set('wide', 'avif')} sizes="100vw" />
      <img className={className} src={`${BASE}visuals/horizon-wide-1920.webp`} srcSet={set('wide', 'webp')} sizes="100vw"
        alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}
