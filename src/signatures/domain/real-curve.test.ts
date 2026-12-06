import { describe, it, expect } from 'vitest';
import { curveY, chord, tangent, CHORD_A, CHORD_B, TANGENT_A } from './real-curve';

const onCurve = ({ x, y }: { x: number; y: number }) => Math.abs(y * y - (x ** 3 + 7)) < 1e-9;

describe('y² = x³ + 7 over the real numbers (the shape on slides curve-1..4)', () => {
  it('has no point left of x³ + 7 = 0', () => {
    expect(curveY(-2)).toBeNull();
    expect(curveY(1)).toBeCloseTo(Math.sqrt(8));
  });

  it('meets the line through A and B at a third point, whose mirror image is A + B', () => {
    const { third, sum } = chord(CHORD_A, CHORD_B);
    expect([CHORD_A, CHORD_B, third, sum].every(onCurve)).toBe(true);
    expect(sum).toEqual({ x: third.x, y: -third.y });
    // The third point lies outside A–B so it reads as a new point on the figure.
    expect(third.x < Math.min(CHORD_A.x, CHORD_B.x) || third.x > Math.max(CHORD_A.x, CHORD_B.x)).toBe(true);
  });

  it('meets the tangent at A once more, whose mirror image is 2A', () => {
    const { third, sum } = tangent(TANGENT_A);
    expect([TANGENT_A, third, sum].every(onCurve)).toBe(true);
    expect(sum.y).toBe(-third.y);
  });
});
