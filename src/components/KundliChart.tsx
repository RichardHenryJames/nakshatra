export interface ChartPlanet {
  label: string;
  retrograde: boolean;
}

interface Props {
  /** Sign (0-11) occupying the first house. */
  firstSign: number;
  /** Planets grouped by the sign they occupy. */
  planetsBySign: ChartPlanet[][];
  style: 'north' | 'south';
  title: string;
  description: string;
  ascLabel: string;
}

// North Indian layout: fixed houses, counted anticlockwise from the top diamond.
const NORTH_HOUSES: [number, number][] = [
  [200, 100], [100, 40], [40, 100], [100, 200], [40, 300], [100, 362], [200, 300], [300, 362], [360, 300], [300, 200],
  [360, 100], [300, 40],
];
const NORTH_SIGN_LABELS: [number, number][] = [
  [200, 182], [100, 82], [82, 100], [182, 200], [82, 300], [100, 322], [200, 222], [300, 322], [318, 300], [218, 200],
  [318, 100], [300, 82],
];
// South Indian layout: fixed signs, clockwise from Pisces in the top-left corner (column, row).
const SOUTH_CELLS: [number, number][] = [
  [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
];

function PlanetStack({ x, y, planets }: { x: number; y: number; planets: ChartPlanet[] }) {
  const perRow = planets.length > 3 ? 2 : 1;
  const rows = Math.ceil(planets.length / perRow);
  return (
    <>
      {planets.map((p, i) => (
        <text key={p.label} className="chart-planet"
          x={x + (perRow === 2 ? (i % 2 === 0 ? -17 : 17) : 0)}
          y={y - ((rows - 1) * 18) / 2 + Math.floor(i / perRow) * 18}>
          {p.label}{p.retrograde && <tspan className="chart-retro" dy="-5">R</tspan>}
        </text>
      ))}
    </>
  );
}

export function KundliChart({ firstSign, planetsBySign, style, title, description, ascLabel }: Props) {
  return (
    <figure className="chart">
      <svg viewBox="-2 -2 404 404" role="img" aria-label={`${title}. ${description}`}>
        <rect x="0" y="0" width="400" height="400" className="chart-frame" />
        {style === 'north' ? (
          <>
            <path d="M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z" className="chart-line" />
            {NORTH_HOUSES.map(([x, y], house) => {
              const sign = (firstSign + house) % 12;
              const [sx, sy] = NORTH_SIGN_LABELS[house];
              return (
                <g key={house}>
                  <text x={sx} y={sy} className="chart-sign">{sign + 1}</text>
                  <PlanetStack x={x} y={y} planets={planetsBySign[sign]} />
                </g>
              );
            })}
          </>
        ) : (
          <>
            <path d="M100 0V400M300 0V400M0 100H400M0 300H400M200 0V100M200 300V400M0 200H100M300 200H400" className="chart-line" />
            {SOUTH_CELLS.map(([column, row], sign) => (
              <g key={sign}>
                {sign === firstSign && (
                  <>
                    <path d={`M${column * 100} ${row * 100 + 26}L${column * 100 + 26} ${row * 100}`} className="chart-line" />
                    <text x={column * 100 + 78} y={row * 100 + 16} className="chart-sign">{ascLabel}</text>
                  </>
                )}
                <PlanetStack x={column * 100 + 50} y={row * 100 + 55} planets={planetsBySign[sign]} />
              </g>
            ))}
            <text x="200" y="205" className="chart-title">{title}</text>
          </>
        )}
      </svg>
      {style === 'north' && <figcaption>{title}</figcaption>}
    </figure>
  );
}
