// The small curve the slides compute with: y² = x³ + 7 like secp256k1 (SEC 2 §2.4.1), but modulo 43.
export type Point = { x: number; y: number };
/** null is O, the point that adding changes nothing. */
export type CurvePoint = Point | null;

export const P_MOD = 43;
/** Multiples of G repeat every N (30 points and O), like n for secp256k1. */
export const N = 31;
export const G: Point = { x: 2, y: 12 };

export const mod = (a: number, m: number) => ((a % m) + m) % m;

export function inverse(a: number, m: number): number {
  for (let b = 1; b < m; b++) if (mod(a * b, m) === 1) return b;
  throw new Error(`${a} has no inverse mod ${m}`);
}

export const onCurve = ({ x, y }: Point) => mod(y * y, P_MOD) === mod(x ** 3 + 7, P_MOD);

export const POINTS: Point[] = Array.from({ length: P_MOD * P_MOD }, (_, i) => ({
  x: Math.floor(i / P_MOD),
  y: i % P_MOD,
})).filter(onCurve);

// The chord-and-tangent rule of slides curve-2..4, with every value taken mod 43.
export function add(a: CurvePoint, b: CurvePoint): CurvePoint {
  if (!a) return b;
  if (!b) return a;
  if (a.x === b.x && mod(a.y + b.y, P_MOD) === 0) return null;
  const slope =
    a.x === b.x
      ? mod(3 * a.x * a.x * inverse(2 * a.y, P_MOD), P_MOD)
      : mod((b.y - a.y) * inverse(mod(b.x - a.x, P_MOD), P_MOD), P_MOD);
  const x = mod(slope * slope - a.x - b.x, P_MOD);
  return { x, y: mod(slope * (a.x - x) - a.y, P_MOD) };
}

export function multiply(k: number, point: Point): CurvePoint {
  let sum: CurvePoint = null;
  for (let i = 0; i < k; i++) sum = add(sum, point);
  return sum;
}
