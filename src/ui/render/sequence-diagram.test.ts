import { describe, it, expect, beforeEach } from 'vitest';
import { renderSequenceDiagram } from './sequence-diagram';
import { ACTORS, LANE_ORDER } from '../../domain/actors';
import type { StepDefinition } from '../../domain/steps';

const steps: StepDefinition[] = [
  { id: 'step-0', title: 'a', plainSummary: 'x', interaction: { from: 'relays', to: 'sender', label: 'rtl', channel: 'nostr' } },
  { id: 'step-1', title: 'b', plainSummary: 'x', interaction: { from: 'sender', to: 'wos', label: 'ltr', channel: 'http' } },
  { id: 'step-2', title: 'c', plainSummary: 'x', interaction: { from: 'wos', to: 'wos', label: 'self', channel: 'local' } },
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

  it('shows a decorative actor icon above each lane name', () => {
    renderSequenceDiagram(container, steps, 0);
    const icons = [...container.querySelectorAll<HTMLElement>('.seq__actor > .seq__actor-icon:first-child')];
    expect(icons.map((i) => i.textContent)).toEqual(LANE_ORDER.map((id) => ACTORS[id].icon));
    expect(icons.every((i) => i.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('puts a decorative packet only on the current arrow, including a self-message', () => {
    renderSequenceDiagram(container, steps, 2);
    const packets = [...container.querySelectorAll<HTMLElement>('.seq__packet')];
    expect(packets).toHaveLength(1);
    expect(packets[0].closest('.seq__row')!.classList.contains('is-current')).toBe(true);
    expect(packets[0].getAttribute('aria-hidden')).toBe('true');
    expect(packets[0].textContent).toBe('⚙️');
  });

  it('has no packet when the current step is a note', () => {
    renderSequenceDiagram(container, steps, 3);
    expect(container.querySelector('.seq__packet')).toBeNull();
  });

  it.each([
    ['nostr', '📨'],
    ['http', '🌐'],
    ['lightning', '⚡'],
    ['local', '⚙️'],
  ] as const)('shows the %s packet as %s', (channel, icon) => {
    renderSequenceDiagram(container, [{ ...steps[1], interaction: { ...steps[1].interaction!, channel } }], 0);
    expect(container.querySelector('.seq__packet')!.textContent).toBe(icon);
  });

  it('shows the steps reached so far, stacking older ones as past', () => {
    renderSequenceDiagram(container, steps, 2);
    const rows = [...container.querySelectorAll<HTMLElement>('.seq__row')];
    expect(rows.map((r) => r.dataset.step)).toEqual(['step-0', 'step-1', 'step-2']);
    expect(rows.map((r) => r.classList.contains('is-current'))).toEqual([false, false, true]);
    expect(rows[0].classList.contains('is-past')).toBe(true);
  });

  it('draws a right-to-left arrow spanning from the sender lane to the relays lane', () => {
    renderSequenceDiagram(container, steps, 0);
    const msg = container.querySelector<HTMLElement>('.seq__msg')!;
    expect(msg.dataset).toMatchObject({ from: 'relays', to: 'sender', direction: 'rtl', start: '1', span: '3' });
    expect(msg.textContent).toContain('rtl');
    expect(msg.style.gridColumn).toBe('1 / span 3');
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

  it('draws a left-to-right arrow between adjacent lanes', () => {
    renderSequenceDiagram(container, steps, 1);
    const msg = container.querySelector<HTMLElement>('[data-step="step-1"] .seq__msg')!;
    expect(msg.dataset).toMatchObject({ direction: 'ltr', start: '1', span: '2' });
    expect(msg.style.gridColumn).toBe('1 / span 2');
  });

  it('draws internal processing as a self-message on one lane', () => {
    renderSequenceDiagram(container, steps, 2);
    const msg = container.querySelector<HTMLElement>('[data-step="step-2"] .seq__msg')!;
    expect(msg.dataset).toMatchObject({ direction: 'self', start: '2', span: '1' });
    // The label of a self-message borrows the lanes up to the right edge.
    expect(msg.style.gridColumn).toBe('2 / span 3');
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

  it('labels each arrow with its step number', () => {
    renderSequenceDiagram(container, steps, 1);
    expect(container.querySelector('[data-step="step-1"]')!.textContent).toContain('Step1');
  });
});
