import { describe, it, expect } from 'vitest';
import { P_MOD, N, G, POINTS, add, multiply, mod, inverse, onCurve } from './toy-curve';

describe('toy curve y² = x³ + 7 (mod 43)', () => {
  it('has 30 points, so with O the multiples of G repeat every 31', () => {
    expect([P_MOD, N]).toEqual([43, 31]);
    expect(POINTS).toHaveLength(30);
    expect(POINTS.every(onCurve)).toBe(true);
    expect(multiply(31, G)).toBeNull();
    expect(multiply(32, G)).toEqual(G);
  });

  it('starts at G = (2, 12), and every point is a multiple of G', () => {
    expect(G).toEqual({ x: 2, y: 12 });
    const multiples = Array.from({ length: 30 }, (_, i) => multiply(i + 1, G));
    expect(new Set(multiples.map((p) => `${p!.x},${p!.y}`)).size).toBe(30);
  });

  it.each([
    [2, { x: 7, y: 7 }],
    [3, { x: 35, y: 21 }],
    [4, { x: 21, y: 18 }],
    [7, { x: 25, y: 18 }],
    [12, { x: 37, y: 36 }],
    [28, { x: 35, y: 22 }],
  ])('%iG matches the worked example', (k, point) => {
    expect(multiply(k, G)).toEqual(point);
  });

  it('adds O as the identity and a point to its mirror image as O', () => {
    expect(add(null, G)).toEqual(G);
    expect(add(G, null)).toEqual(G);
    expect(add(G, { x: 2, y: 31 })).toBeNull();
    expect(multiply(0, G)).toBeNull();
  });

  it('divides mod 31 by multiplying with the number that gives remainder 1', () => {
    expect(mod(-13, 31)).toBe(18);
    expect([3, 7, 8, 9, 23].map((k) => inverse(k, 31))).toEqual([21, 9, 4, 7, 27]);
    expect(() => inverse(0, 31)).toThrow();
  });
});
