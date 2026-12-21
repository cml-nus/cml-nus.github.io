// The "Sequenced Lattice" mark: 18 bars placed in assembly order, then the accent bar.
// Geometry comes from the logo source file; do not edit by hand.
const POINTS: [number, number, number, number][] = [
  [82.2, 77, 59.7, 74.1],
  [82.2, 77, 45.6, 91.8],
  [59.7, 74.1, 45.6, 91.8],
  [59.7, 74.1, 35.5, 71.6],
  [45.6, 91.8, 35.5, 71.6],
  [45.6, 91.8, 12.9, 69.7],
  [35.5, 71.6, 12.9, 69.7],
  [35.5, 71.6, 24, 50],
  [12.9, 69.7, 24, 50],
  [12.9, 69.7, 12.9, 30.3],
  [24, 50, 12.9, 30.3],
  [24, 50, 35.5, 28.4],
  [12.9, 30.3, 35.5, 28.4],
  [12.9, 30.3, 45.6, 8.2],
  [35.5, 28.4, 45.6, 8.2],
  [35.5, 28.4, 59.7, 25.9],
  [45.6, 8.2, 59.7, 25.9],
  [45.6, 8.2, 82.2, 23],
];

export const BARS = POINTS.map(([x1, y1, x2, y2], i) => ({
  x1, y1, x2, y2,
  alpha: Number((1 - (i * 0.47) / 17).toFixed(2)),
  delay: Number((0.2 + i * 0.09).toFixed(2)),
}));

export const ACCENT_BAR = { x1: 63.5, y1: 21.3, x2: 86, y2: 18.4, delay: 2.07 };
