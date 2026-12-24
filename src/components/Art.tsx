import type { Planet } from '../astro/constants';

const BASE = import.meta.env.BASE_URL;

/** Optimised art from public/visuals: AVIF where supported, WebP otherwise. */
export function Art({ name, className = 'thumb', alt = '', eager }: { name: string; className?: string; alt?: string; eager?: boolean }) {
  return (
    <picture>
      <source srcSet={`${BASE}visuals/${name}.avif`} type="image/avif" />
      <img src={`${BASE}visuals/${name}.webp`} className={className} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}

export const PlanetArt = ({ planet, className }: { planet: Planet; className?: string }) => (
  <Art name={`planets/${planet}`} className={className} />
);
