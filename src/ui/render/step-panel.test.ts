import { describe, it, expect, beforeEach } from 'vitest';
import { renderStepPanel } from './step-panel';
import { TERMS } from '../../domain/terms';
import type { StepDefinition } from '../../domain/steps';

const base: StepDefinition = { id: 'step-3', title: 'タイトル', plainSummary: 'やさしい説明' };

describe('renderStepPanel', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders the step number, title and plain summary', () => {
    renderStepPanel(container, base, 3, new Map());
    expect(container.querySelector('h2')!.textContent).toContain('Step3');
    expect(container.querySelector('h2')!.textContent).toContain('タイトル');
    expect(container.textContent).toContain('やさしい説明');
  });

  it('renders points as a list when present', () => {
    renderStepPanel(container, { ...base, points: ['一', '二'] }, 3, new Map());
    expect(container.querySelectorAll('.panel__points li')).toHaveLength(2);
  });

  it('renders term label and explanation, expanded only where the term is first mentioned', () => {
    const firstMentions = new Map([['kind', 3], ['relay', 0]] as const);
    renderStepPanel(container, { ...base, termRefs: ['kind', 'relay'] }, 3, firstMentions);
    const details = [...container.querySelectorAll('details')];
    expect(details).toHaveLength(2);
    expect(details[0].open).toBe(true);
    expect(details[1].open).toBe(false);
    expect(details[0].textContent).toContain(TERMS.kind.label);
    expect(details[0].textContent).toContain(TERMS.kind.explanation);
  });

  it('renders payload JSON under a heading in a keyboard-scrollable block', () => {
    renderStepPanel(container, { ...base, payload: { amount: '10000' } }, 3, new Map());
    const pre = container.querySelector('pre')!;
    expect(pre.textContent).toContain('"amount": "10000"');
    expect(pre.tabIndex).toBe(0);
  });

  it('omits the payload section when the step has no payload', () => {
    renderStepPanel(container, base, 3, new Map());
    expect(container.querySelector('pre')).toBeNull();
    expect(container.querySelector('.panel__data')).toBeNull();
  });
});
