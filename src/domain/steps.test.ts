import { describe, it, expect } from 'vitest';
import { STEPS, SUMMARY } from './steps';
import { TERMS } from './terms';

describe('STEPS', () => {
  it('has exactly 11 steps (Step0 through Step10)', () => {
    expect(STEPS).toHaveLength(11);
  });

  it('has order values 0..10 with no gaps or duplicates', () => {
    const orders = STEPS.map((s) => s.order).sort((a, b) => a - b);
    expect(orders).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('has unique ids', () => {
    const ids = new Set(STEPS.map((s) => s.id));
    expect(ids.size).toBe(STEPS.length);
  });

  it('every termRef points to an existing glossary entry', () => {
    for (const step of STEPS) {
      for (const ref of step.termRefs ?? []) {
        expect(TERMS[ref], `missing term "${ref}" referenced by ${step.id}`).toBeDefined();
      }
    }
  });

  it('every step has a non-empty plain-language summary', () => {
    for (const step of STEPS) {
      expect(step.plainSummary.length).toBeGreaterThan(0);
    }
  });
});

describe('SUMMARY', () => {
  it('lists the known verification failure checks', () => {
    expect(SUMMARY.verificationFailures.length).toBeGreaterThanOrEqual(5);
  });
});
