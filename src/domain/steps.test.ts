import { describe, it, expect } from 'vitest';
import { STEPS, SUMMARY, firstMentions, type StepDefinition } from './steps';
import { TERMS } from './terms';
import { ACTORS } from './actors';

describe('STEPS', () => {
  it('has exactly 11 steps (Step0 through Step10)', () => {
    expect(STEPS).toHaveLength(11);
  });

  it('is ordered: the step at index i is Step i', () => {
    STEPS.forEach((step, i) => {
      expect(step.id).toBe(`step-${i}`);
    });
  });

  it('every step has a title without a step-number prefix (the UI adds the number)', () => {
    for (const step of STEPS) {
      expect(step.title.length).toBeGreaterThan(0);
      expect(step.title).not.toMatch(/^Step\s*\d/);
    }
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

  it('every step except the closing summary step has an interaction between known actors', () => {
    for (const step of STEPS.slice(0, -1)) {
      expect(step.interaction, step.id).toBeDefined();
      expect(ACTORS[step.interaction!.from]).toBeDefined();
      expect(ACTORS[step.interaction!.to]).toBeDefined();
      expect(step.interaction!.label.length).toBeGreaterThan(0);
    }
    expect(STEPS.at(-1)!.interaction).toBeUndefined();
  });

  it('tags each interaction with the channel it travels over', () => {
    const channels = STEPS.map((s) => s.interaction?.channel);
    expect(channels).toEqual([
      'nostr', 'http', 'local', 'http', 'local', 'http', 'lightning', 'local', 'nostr', 'nostr', undefined,
    ]);
  });

  it('uses the local channel exactly for internal processing (from === to)', () => {
    for (const { interaction } of STEPS) {
      if (interaction) expect(interaction.channel === 'local').toBe(interaction.from === interaction.to);
    }
  });

  it('shows receipt verification by any viewer, not only the sender', () => {
    expect(STEPS[9].interaction).toMatchObject({ from: 'relays', to: 'viewer' });
  });

  it('explains that amounts are in millisats', () => {
    expect(STEPS[2].termRefs).toContain('msat');
    expect(STEPS[2].plainSummary).toContain('10 sat');
  });

  it('lists the NIP-57 Appendix D checks the wallet service performs', () => {
    const checks = STEPS[4].points!.join('\n');
    for (const fragment of ['署名', 'p タグ', 'e タグ', 'relays', 'amount', 'a タグ', 'P タグ', 'minSendable']) {
      expect(checks).toContain(fragment);
    }
  });
});

describe('TERMS', () => {
  it('does not present a zap receipt as proof of payment (NIP-57 Appendix E)', () => {
    expect(TERMS['zap-receipt'].explanation).toContain('証明ではない');
  });
});

describe('SUMMARY', () => {
  it('marks the two NIP-57 Appendix F MUST checks as required', () => {
    const must = SUMMARY.verificationFailures.filter((row) => row.basis === 'NIP-57 必須 (MUST)');
    expect(must.map((row) => row.check).join('\n')).toMatch(/nostrPubkey[\s\S]*amount|amount[\s\S]*nostrPubkey/);
  });

  it('includes the lnurl tag check', () => {
    expect(SUMMARY.verificationFailures.some((row) => row.check.includes('lnurl'))).toBe(true);
  });

  it('gives every failure row a basis', () => {
    for (const row of SUMMARY.verificationFailures) {
      expect(row.basis.length).toBeGreaterThan(0);
    }
  });

  it('warns that passing all checks still is not proof of payment', () => {
    expect(SUMMARY.caveat).toContain('証明ではない');
  });
});

describe('firstMentions', () => {
  const step = (id: string, termRefs: StepDefinition['termRefs']): StepDefinition => ({
    id,
    title: id,
    plainSummary: 'x',
    termRefs,
  });

  it('maps each term to the index of the first step that references it', () => {
    const map = firstMentions([step('a', ['kind']), step('b', ['kind', 'relay']), step('c', undefined)]);
    expect(map.get('kind')).toBe(0);
    expect(map.get('relay')).toBe(1);
    expect(map.has('bolt11')).toBe(false);
  });
});
