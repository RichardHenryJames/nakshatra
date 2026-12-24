import type { Planet } from '../astro/constants';
import type { SkyBody } from '../astro/sky';
import { useI18n } from '../state/store';

const BASE = import.meta.env.BASE_URL;
// Orbits nest roughly in geocentric order, so planets at the same longitude stay apart.
const ORBIT: Record<Planet, number> = {
  moon: 46, mercury: 64, venus: 81, sun: 98, mars: 115, jupiter: 131, saturn: 147, rahu: 147, ketu: 147,
};
const SIZE: Record<Planet, number> = {
  sun: 24, moon: 17, mercury: 14, venus: 16, mars: 16, jupiter: 20, saturn: 28, rahu: 16, ketu: 18,
};

/** Aries starts on the left and the signs run anticlockwise, like the sky seen from the north. */
const point = (longitude: number, radius: number): [number, number] => {
  const angle = ((180 + longitude) * Math.PI) / 180;
  return [radius * Math.cos(angle), -radius * Math.sin(angle)];
};

interface Props {
  bodies: SkyBody[];
  /** The viewer's lagna or Moon sign. */
  mySign?: number;
  selected?: Planet;
  onSelect?: (planet: Planet) => void;
  label: string;
}

export function SkyWheel({ bodies, mySign, selected, onSelect, label }: Props) {
  const { names, lang } = useI18n();
  return (
    <svg className="sky-wheel" viewBox="-195 -195 390 390" role="img" aria-label={label}>
      {names.signs.map((sign, i) => {
        const [a, b] = [point(i * 30, 190), point((i + 1) * 30, 190)];
        const [c, d] = [point((i + 1) * 30, 164), point(i * 30, 164)];
        const [x, y] = point(i * 30 + 15, 177);
        const mine = i === mySign ? ' mine' : '';
        return (
          <g key={sign}>
            <path className={`sector${mine}`} d={`M${a}A190 190 0 0 0 ${b}L${c}A164 164 0 0 1 ${d}Z`} />
            <text className={`sign${mine}`} x={x} y={y}>{lang === 'hi' ? sign : sign.slice(0, 3)}</text>
          </g>
        );
      })}
      {[46, 64, 81, 98, 115, 131, 147].map((r) => <circle key={r} className="orbit-line" r={r} />)}
      <circle r="5" fill="#4d8ef0" />
      <circle r="9" fill="none" stroke="#4d8ef0" strokeOpacity="0.4" />
      {bodies.map((body) => {
        const [x, y] = point(body.longitude, ORBIT[body.planet]);
        const size = SIZE[body.planet];
        return (
          <g key={body.planet} className="body" style={{ transform: `translate(${x}px, ${y}px)` }}
            onClick={onSelect && (() => onSelect(body.planet))}>
            {selected === body.planet && <circle className="halo" r={size / 2 + 5} />}
            <image href={`${BASE}visuals/planets/${body.planet}.webp`} x={-size / 2} y={-size / 2} width={size} height={size} />
            <text className="label" y={size / 2 + 8}>{names.planetShort[body.planet]}{body.retrograde ? ' ℞' : ''}</text>
            {onSelect && <circle className="hit" r="16" />}
          </g>
        );
      })}
    </svg>
  );
}
