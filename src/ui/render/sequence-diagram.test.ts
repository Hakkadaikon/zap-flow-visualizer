import { describe, it, expect, beforeEach } from 'vitest';
import { renderSequenceDiagram } from './sequence-diagram';
import { ACTORS, LANE_ORDER } from '../../domain/actors';
import type { StepDefinition } from '../../domain/steps';

const steps: StepDefinition[] = [
  { id: 'step-0', title: 'a', plainSummary: 'x', interaction: { from: 'relays', to: 'sender', channel: 'nostr' } },
  { id: 'step-1', title: 'b', plainSummary: 'x', interaction: { from: 'sender', to: 'wos', channel: 'http' } },
  { id: 'step-2', title: 'c', plainSummary: 'x', interaction: { from: 'wos', to: 'wos', channel: 'local' } },
  { id: 'step-3', title: 'd', plainSummary: 'x' },
];

describe('renderSequenceDiagram', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders one lane header per actor, in lane order', () => {
    renderSequenceDiagram(container, steps, 0);
    const heads = [...container.querySelectorAll<HTMLElement>('.seq__actor')];
    expect(heads.map((h) => h.dataset.actor)).toEqual(LANE_ORDER);
    expect(heads[0].textContent).toContain(ACTORS.sender.label);
  });

  it('shows a decorative line icon (SVG, not emoji) above each lane name', () => {
    renderSequenceDiagram(container, steps, 0);
    const icons = [...container.querySelectorAll('.seq__actor > svg.seq__actor-icon:first-child')];
    expect(icons).toHaveLength(LANE_ORDER.length);
    expect(icons.every((i) => i.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('shows the steps reached so far, stacking older ones as past', () => {
    renderSequenceDiagram(container, steps, 2);
    const rows = [...container.querySelectorAll<HTMLElement>('.seq__row')];
    expect(rows.map((r) => r.dataset.step)).toEqual(['step-0', 'step-1', 'step-2']);
    expect(rows.map((r) => r.classList.contains('is-current'))).toEqual([false, false, true]);
    expect(rows[0].classList.contains('is-past')).toBe(true);
  });

  it('makes past arrows buttons that carry their step index, and leaves the current one inert', () => {
    renderSequenceDiagram(container, [...steps.slice(0, 3), steps[3], steps[0]], 4);
    const rows = [...container.querySelectorAll<HTMLElement>('.seq__row')];
    const targets = rows.map((r) => r.firstElementChild as HTMLElement);
    expect(targets.map((t) => t.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON', 'BUTTON', 'DIV']);
    expect(targets.map((t) => t.dataset.index)).toEqual(['0', '1', '2', '3', undefined]);
    expect(targets.slice(0, 4).every((t) => (t as HTMLButtonElement).type === 'button')).toBe(true);
    expect(targets[3].classList.contains('seq__note')).toBe(true);
  });

  it('numbers each arrow from its step id, so sub-steps read Step6-1', () => {
    const sub: StepDefinition = { ...steps[1], id: 'step-6-1' };
    renderSequenceDiagram(container, [steps[0], sub], 1);
    expect([...container.querySelectorAll('.seq__num')].map((n) => n.textContent)).toEqual(['Step0', 'Step6-1']);
  });

  it('draws a right-to-left arrow spanning from the sender lane to the relays lane', () => {
    renderSequenceDiagram(container, steps, 0);
    const msg = container.querySelector<HTMLElement>('.seq__msg')!;
    expect(msg.dataset).toMatchObject({ from: 'relays', to: 'sender', direction: 'rtl', start: '1', span: '4', side: 'start' });
    expect([msg.style.getPropertyValue('--start'), msg.style.getPropertyValue('--span')]).toEqual(['1', '4']);
  });

  it('describes each arrow for screen readers with actors and channel instead of an aria-label', () => {
    renderSequenceDiagram(container, steps, 2);
    const sr = [...container.querySelectorAll('.seq__msg .sr-only')].map((s) => s.textContent);
    expect(sr).toEqual([
      'Nostr リレー → 送金者のアプリ (Nostr)',
      '送金者のアプリ → ウォレットサービス (HTTP)',
      'ウォレットサービス 内部の処理',
    ]);
    expect(container.querySelector('.seq__msg[aria-label]')).toBeNull();
  });

  it.each([
    ['lightning', 'Lightning'],
    ['local', '内部の処理'],
  ] as const)('names the %s channel for screen readers', (channel, name) => {
    renderSequenceDiagram(container, [{ ...steps[1], interaction: { ...steps[1].interaction!, channel } }], 0);
    expect(container.querySelector('.sr-only')!.textContent).toBe(`送金者のアプリ → ウォレットサービス (${name})`);
  });

  it('draws a left-to-right arrow across the forwarding-node lane', () => {
    renderSequenceDiagram(container, steps, 1);
    const msg = container.querySelector<HTMLElement>('[data-step="step-1"] .seq__msg')!;
    expect(msg.dataset).toMatchObject({ direction: 'ltr', start: '1', span: '3', side: 'start' });
  });

  it('draws internal processing as a self-message on one lane', () => {
    renderSequenceDiagram(container, steps, 2);
    const msg = container.querySelector<HTMLElement>('[data-step="step-2"] .seq__msg')!;
    expect(msg.dataset).toMatchObject({ direction: 'self', start: '3', span: '1' });
  });

  it('renders a note instead of an arrow for a step without interaction', () => {
    renderSequenceDiagram(container, steps, 3);
    const row = container.querySelector('[data-step="step-3"]')!;
    expect(row.querySelector('.seq__msg')).toBeNull();
    expect(row.querySelector('.seq__note')).not.toBeNull();
    expect(container.querySelector('.seq__actor.is-active')).toBeNull();
  });

  it('highlights the lanes involved in the current step only', () => {
    renderSequenceDiagram(container, steps, 1);
    const active = [...container.querySelectorAll<HTMLElement>('.seq__actor.is-active')].map((h) => h.dataset.actor);
    expect(active).toEqual(['sender', 'wos']);
  });

  it('exposes the channel so the arrow can be colored by transport', () => {
    renderSequenceDiagram(container, steps, 1);
    expect(container.querySelector<HTMLElement>('[data-step="step-1"] .seq__msg')!.dataset.channel).toBe('http');
  });

  it('gives every arrow the full row, so its one-line label can extend past the arrow itself', () => {
    renderSequenceDiagram(container, steps, 2);
    for (const msg of container.querySelectorAll<HTMLElement>('.seq__msg')) {
      expect(msg.style.gridColumn).toBe('1 / -1');
      expect(msg.querySelectorAll('.seq__label > .seq__text')).toHaveLength(1);
    }
  });

  it('marks arrows centred in the right half so their label is kept inside the right edge', () => {
    const right: StepDefinition = { ...steps[0], interaction: { from: 'relays', to: 'viewer', channel: 'nostr' } };
    renderSequenceDiagram(container, [right], 0);
    expect(container.querySelector<HTMLElement>('.seq__msg')!.dataset.side).toBe('end');
  });

  it('labels each arrow with its step number and the same title the step panel shows', () => {
    renderSequenceDiagram(container, steps, 2);
    const labels = [...container.querySelectorAll('.seq__label')].map((l) => l.textContent);
    expect(labels).toEqual(steps.slice(0, 3).map((s, i) => `Step${i} ${s.title}`));
  });
});
