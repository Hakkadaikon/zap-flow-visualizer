import { G, N, add, inverse, mod, multiply, type CurvePoint, type Point } from './toy-curve';

const same = (a: CurvePoint, b: CurvePoint) => a?.x === b?.x && a?.y === b?.y;
// k is never 0 mod N in the examples, so kG is a point.
const times = (k: number, point: Point) => multiply(mod(k, N), point) as Point;

/** SEC 1 §4.1.3: R = kG, r = x(R) mod n, s = (e + r·d) ÷ k mod n. */
export function ecdsaSign({ e, d, k }: { e: number; d: number; k: number }) {
  const R = times(k, G);
  const r = mod(R.x, N);
  return { R, r, s: mod((e + r * d) * inverse(k, N), N) };
}

/** SEC 1 §4.1.4: u1 = e ÷ s, u2 = r ÷ s, X = u1·G + u2·P, valid when x(X) mod n = r. */
export function ecdsaVerify({ e, P, r, s }: { e: number; P: Point; r: number; s: number }) {
  if (r < 1 || r >= N || s < 1 || s >= N) return { valid: false };
  const w = inverse(s, N);
  const u1 = mod(e * w, N);
  const u2 = mod(r * w, N);
  const X = add(multiply(u1, G), multiply(u2, P));
  return { u1, u2, X, valid: X !== null && mod(X.x, N) === r };
}

/** BIP-340 without the hashing and byte encoding: s = k + e·d mod n. */
export function schnorrSign({ e, d, k }: { e: number; d: number; k: number }) {
  return { R: times(k, G), s: mod(k + e * d, N) };
}

/** BIP-340 checks R = sG − eP; the slides show the same equation as sG = R + eP. */
export function schnorrVerify({ e, P, R, s }: { e: number; P: Point; R: Point; s: number }) {
  const sG = multiply(s, G);
  const rhs = add(R, multiply(e, P));
  return { sG, rhs, valid: same(sG, rhs) };
}

/** Two Schnorr signatures with one k: s1 − s2 = (e1 − e2)·d, so d = (s1 − s2) ÷ (e1 − e2). */
export const recoverSecret = (one: { e: number; s: number }, two: { e: number; s: number }) =>
  mod((one.s - two.s) * inverse(mod(one.e - two.e, N), N), N);
