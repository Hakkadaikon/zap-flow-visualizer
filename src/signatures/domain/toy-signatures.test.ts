import { describe, it, expect } from 'vitest';
import { ecdsaSign, ecdsaVerify, schnorrSign, schnorrVerify, recoverSecret } from './toy-signatures';
import { G, multiply } from './toy-curve';

const d = 7;
const P = multiply(d, G)!;

describe('toy ECDSA (SEC 1 §4.1.3, §4.1.4)', () => {
  it('signs e = 10 with k = 3 as (r, s) = (4, 23)', () => {
    expect(ecdsaSign({ e: 10, d, k: 3 })).toEqual({ R: { x: 35, y: 21 }, r: 4, s: 23 });
  });

  it('verifies through u1 = 22, u2 = 15 and the point (35, 21)', () => {
    expect(ecdsaVerify({ e: 10, P, r: 4, s: 23 })).toEqual({ u1: 22, u2: 15, X: { x: 35, y: 21 }, valid: true });
  });

  it('also accepts s replaced by 31 − s (the low-S form), and rejects a wrong message', () => {
    expect(ecdsaVerify({ e: 10, P, r: 4, s: 8 })).toMatchObject({ u1: 9, u2: 16, X: { x: 35, y: 22 }, valid: true });
    expect(ecdsaVerify({ e: 11, P, r: 4, s: 23 }).valid).toBe(false);
  });

  it('rejects r or s outside 1..30', () => {
    expect(ecdsaVerify({ e: 10, P, r: 0, s: 23 }).valid).toBe(false);
    expect(ecdsaVerify({ e: 10, P, r: 4, s: 31 }).valid).toBe(false);
  });
});

describe('toy Schnorr (BIP-340 equations)', () => {
  it('signs e = 10 with k = 4 as (21, 12), R with an even y', () => {
    expect(schnorrSign({ e: 10, d, k: 4 })).toEqual({ R: { x: 21, y: 18 }, s: 12 });
  });

  it('checks sG = R + eP', () => {
    expect(schnorrVerify({ e: 10, P, R: { x: 21, y: 18 }, s: 12 })).toEqual({
      sG: { x: 37, y: 36 },
      rhs: { x: 37, y: 36 },
      valid: true,
    });
    expect(schnorrVerify({ e: 10, P, R: { x: 21, y: 18 }, s: 13 }).valid).toBe(false);
  });

  it('gives away d when one k signs two messages', () => {
    const one = { e: 10, s: schnorrSign({ e: 10, d, k: 4 }).s };
    const two = { e: 1, s: schnorrSign({ e: 1, d, k: 4 }).s };
    expect([one.s, two.s]).toEqual([12, 11]);
    expect(recoverSecret(one, two)).toBe(7);
  });
});
