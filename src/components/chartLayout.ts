/** Kundli chart geometry on a 400×400 square, shared by the on-screen SVG and the PDF. */

export interface ChartPlanet {
  label: string;
  retrograde: boolean;
}

// North Indian layout: fixed houses, counted anticlockwise from the top diamond.
export const NORTH_LINES = 'M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z';
export const NORTH_HOUSES: [number, number][] = [
  [200, 100], [100, 40], [40, 100], [100, 200], [40, 300], [100, 362], [200, 300], [300, 362], [360, 300], [300, 200],
  [360, 100], [300, 40],
];
export const NORTH_SIGN_LABELS: [number, number][] = [
  [200, 182], [100, 82], [82, 100], [182, 200], [82, 300], [100, 322], [200, 222], [300, 322], [318, 300], [218, 200],
  [318, 100], [300, 82],
];

// South Indian layout: fixed signs, clockwise from Pisces in the top-left corner (column, row).
export const SOUTH_LINES = 'M100 0V400M300 0V400M0 100H400M0 300H400M200 0V100M200 300V400M0 200H100M300 200H400';
export const SOUTH_CELLS: [number, number][] = [
  [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
];

/** Where each planet of a house goes: two columns once it gets crowded. */
export function planetSpots(x: number, y: number, count: number): [number, number][] {
  const perRow = count > 3 ? 2 : 1;
  const rows = Math.ceil(count / perRow);
  return Array.from({ length: count }, (_, i) => [
    x + (perRow === 2 ? (i % 2 === 0 ? -17 : 17) : 0),
    y - ((rows - 1) * 18) / 2 + Math.floor(i / perRow) * 18,
  ]);
}
