// The real-number picture of y² = x³ + 7, used only to show the shape and the addition rule.
export type XY = { x: number; y: number };

/** The upper half of the curve, or null where x³ + 7 < 0. */
export const curveY = (x: number) => (x ** 3 + 7 < 0 ? null : Math.sqrt(x ** 3 + 7));
const at = (x: number, sign: 1 | -1): XY => ({ x, y: sign * curveY(x)! });

// A line y = slope·x + c meets the curve where x³ − (slope·x + c)² + 7 = 0; the three roots sum to slope².
function meet(a: XY, b: XY, slope: number) {
  const x = slope * slope - a.x - b.x;
  const third = { x, y: a.y + slope * (x - a.x) };
  return { slope, third, sum: { x, y: -third.y } };
}

export const CHORD_A = at(0, 1);
export const CHORD_B = at(1, 1);
export const TANGENT_A = at(-1, -1);

export const chord = (a: XY, b: XY) => meet(a, b, (b.y - a.y) / (b.x - a.x));
export const tangent = (a: XY) => meet(a, a, (3 * a.x * a.x) / (2 * a.y));
