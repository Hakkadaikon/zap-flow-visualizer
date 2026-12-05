import { describe, it, expect } from 'vitest';
import { STEPS, SUMMARY, firstMentions, type StepDefinition } from './steps';
import { TERMS } from './terms';
import { ACTORS, LANE_ORDER } from './actors';

const byId = (id: string) => STEPS.find((s) => s.id === id)!;

describe('STEPS', () => {
  it('keeps the Gist numbering Step0..Step10, splitting the Lightning payment (Step6) into Step6-1..Step6-6', () => {
    expect(STEPS.map((s) => s.id)).toEqual([
      ...[0, 1, 2, 3, 4, 5].map((n) => `step-${n}`),
      ...[1, 2, 3, 4, 5, 6].map((n) => `step-6-${n}`),
      ...[7, 8, 9, 10].map((n) => `step-${n}`),
    ]);
  });

  it('sends the HTLC through the forwarding-node lane and the preimage back the same way (BOLT #2)', () => {
    const hops = STEPS.filter((s) => s.interaction?.channel === 'lightning').map((s) => [s.interaction!.from, s.interaction!.to]);
    expect(hops).toEqual([['sender', 'hops'], ['hops', 'wos'], ['wos', 'hops'], ['hops', 'sender']]);
  });

  it('does not claim to know the route the recorded Zap actually took', () => {
    expect(byId('step-6-2').points!.join('\n')).toContain('記録されたデータには含まれていない');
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
      'nostr', 'http', 'local', 'http', 'local', 'http',
      'local', 'local', 'lightning', 'lightning', 'lightning', 'lightning',
      'local', 'nostr', 'nostr', undefined,
    ]);
  });

  it('uses the local channel exactly for internal processing (from === to)', () => {
    for (const { interaction } of STEPS) {
      if (interaction) expect(interaction.channel === 'local').toBe(interaction.from === interaction.to);
    }
  });

  it('shows receipt verification by any viewer, not only the sender', () => {
    expect(byId('step-9').interaction).toMatchObject({ from: 'relays', to: 'viewer' });
  });

  it('explains that amounts are in millisats', () => {
    expect(byId('step-2').termRefs).toContain('msat');
    expect(byId('step-2').plainSummary).toContain('10 sat');
  });

  it('lists the NIP-57 Appendix D checks the wallet service performs', () => {
    const checks = byId('step-4').points!.join('\n');
    for (const fragment of ['署名', 'p タグ', 'e タグ', 'relays', 'amount', 'a タグ', 'P タグ', 'minSendable']) {
      expect(checks).toContain(fragment);
    }
  });

  it('introduces only the essentials at Step0 and kind / Nostr event at Step2', () => {
    expect(byId('step-0').termRefs).toEqual(['zap', 'relay', 'lud16']);
    expect(byId('step-2').termRefs).toEqual(expect.arrayContaining(['kind', 'nostr-event']));
    const mentions = firstMentions(STEPS);
    expect(mentions.get('kind')).toBe(2);
    expect(mentions.get('nostr-event')).toBe(2);
  });

  it('does not claim the Zap button appears only when lud16 exists', () => {
    expect(byId('step-0').plainSummary).toContain('lud16 (か lud06) があるときに Zap ボタンを出せる');
  });

  it('describes lnurl as a callback query parameter absent from the recorded request', () => {
    const lnurl = byId('step-3').points!.find((p) => p.startsWith('lnurl'))!;
    expect(lnurl).toContain('クエリパラメータ');
    expect(lnurl).not.toMatch(/任意|推奨/);
  });

  it('rejects the request when any MUST check fails, not any check', () => {
    expect(byId('step-4').plainSummary).toContain('MUST の項目がひとつでも通らなければ');
  });

  it('explains where the viewer gets nostrPubkey and that the amount check is conditional', () => {
    expect(byId('step-9').plainSummary).toMatch(/lud16[\s\S]*nostrPubkey/);
    expect(byId('step-9').points).toContain('amount タグがあれば、インボイス (bolt11) の金額と一致するか (MUST)');
  });

  it('titles the closing step as a summary', () => {
    expect(STEPS.at(-1)!.title).toBe('まとめ: 検証に失敗したら何が分かるか');
  });
});

describe('ACTORS', () => {
  it('lays out exactly the known actors, each once', () => {
    expect([...LANE_ORDER].sort()).toEqual(Object.keys(ACTORS).sort());
  });

  it('puts the forwarding nodes between the payer and the wallet service', () => {
    expect(LANE_ORDER).toEqual(['sender', 'hops', 'wos', 'relays', 'viewer']);
  });

  it('names the viewer lane by what it does', () => {
    expect(ACTORS.viewer.label).toBe('Zap を表示するアプリ');
  });
});

describe('TERMS', () => {
  it('ties the zap request / receipt labels to the words the steps use', () => {
    expect(TERMS['zap-request'].label).toBe('Zap Request (kind:9734)');
    expect(TERMS['zap-receipt'].label).toBe('Zap Receipt (kind:9735)');
  });

  it('does not present a zap receipt as proof of payment (NIP-57 Appendix E)', () => {
    expect(TERMS['zap-receipt'].explanation).toContain('証明ではない');
  });
});

describe('SUMMARY', () => {
  it('marks the two NIP-57 Appendix F MUST checks as required', () => {
    const must = SUMMARY.verificationFailures.filter((row) => row.basis === 'NIP-57 必須 (MUST)');
    expect(must.map((row) => row.check).join('\n')).toMatch(/nostrPubkey[\s\S]*amount|amount[\s\S]*nostrPubkey/);
  });

  it('makes the amount failure row conditional on the tag', () => {
    expect(SUMMARY.verificationFailures.some((row) => row.check.startsWith('amount タグがあれば'))).toBe(true);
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
