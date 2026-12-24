import { NORTH_HOUSES, NORTH_LINES, NORTH_SIGN_LABELS, SOUTH_CELLS, SOUTH_LINES, planetSpots, type ChartPlanet } from './chartLayout';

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

function PlanetStack({ x, y, planets }: { x: number; y: number; planets: ChartPlanet[] }) {
  const spots = planetSpots(x, y, planets.length);
  return (
    <>
      {planets.map((p, i) => (
        <text key={p.label} className="chart-planet" x={spots[i][0]} y={spots[i][1]}>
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
            <path d={NORTH_LINES} className="chart-line" />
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
            <path d={SOUTH_LINES} className="chart-line" />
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
