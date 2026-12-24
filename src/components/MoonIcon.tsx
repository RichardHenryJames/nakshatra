const R = 10;

/** The Moon as it looks now; angle is the Sun–Moon elongation (0 new, 180 full), seen from the northern hemisphere. */
export function MoonIcon({ angle, label }: { angle: number; label?: string }) {
  const cos = Math.cos((angle * Math.PI) / 180);
  const waxing = angle < 180;
  const gibbous = cos < 0;
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (gibbous ? 1 : 0) : gibbous ? 0 : 1;
  const lit = `M0 ${-R}A${R} ${R} 0 0 ${outer} 0 ${R}A${Math.abs(R * cos)} ${R} 0 0 ${inner} 0 ${-R}Z`;
  return (
    <svg className="moon-icon" viewBox="-11 -11 22 22" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle r={R} className="moon-dark" />
      <path d={lit} className="moon-lit" />
    </svg>
  );
}
