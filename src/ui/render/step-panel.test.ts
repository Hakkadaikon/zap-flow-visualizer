import { describe, it, expect, beforeEach } from 'vitest';
import { renderStepPanel } from './step-panel';
import { TERMS } from '../../domain/terms';
import { ACTORS } from '../../domain/actors';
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
    expect([...container.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['ポイント']);
  });

  it('renders no points or terms sections for empty arrays', () => {
    renderStepPanel(container, { ...base, points: [], termRefs: [] }, 3, new Map());
    expect(container.querySelector('h3')).toBeNull();
    expect(container.querySelector('.panel__points')).toBeNull();
    expect(container.querySelector('.panel__terms')).toBeNull();
  });

  it('renders terms as chips, all collapsed, flagging the first mention as NEW', () => {
    const firstMentions = new Map([['kind', 3], ['relay', 0]] as const);
    renderStepPanel(container, { ...base, termRefs: ['kind', 'relay'] }, 3, firstMentions);
    const details = [...container.querySelectorAll<HTMLDetailsElement>('.panel__terms > details.term')];
    expect(details).toHaveLength(2);
    expect(details.map((d) => d.open)).toEqual([false, false]);
    expect(details.map((d) => d.classList.contains('term--new'))).toEqual([true, false]);
    const badge = details[0].querySelector('summary .term__new')!;
    expect(badge.querySelector('[aria-hidden="true"]')!.textContent).toBe('NEW');
    expect(badge.querySelector('.sr-only')!.textContent).toBe('初出');
    expect(details[1].querySelector('.term__new')).toBeNull();
    expect(details[0].querySelector('summary')!.textContent).toContain(TERMS.kind.label);
    expect(details[0].textContent).toContain(TERMS.kind.explanation);
    expect(container.querySelector('h3')!.textContent).toBe('用語');
  });

  it('speaks the summary as a bubble from the acting actor', () => {
    renderStepPanel(
      container,
      { ...base, interaction: { from: 'wos', to: 'sender', label: 'x', channel: 'http' } },
      3,
      new Map(),
    );
    const bubble = container.querySelector('figure.bubble')!;
    expect(bubble.querySelector('.bubble__avatar')!.textContent).toBe(ACTORS.wos.icon);
    expect(bubble.querySelector('.bubble__avatar')!.getAttribute('aria-hidden')).toBe('true');
    expect(bubble.querySelector('figcaption')!.textContent).toContain(ACTORS.wos.label);
    expect(bubble.querySelector('p.bubble__text')!.textContent).toBe('やさしい説明');
  });

  it('speaks a step without interaction as the summary', () => {
    renderStepPanel(container, base, 3, new Map());
    expect(container.querySelector('.bubble__avatar')!.textContent).toBe('💡');
    expect(container.querySelector('figcaption')!.textContent).toContain('まとめ');
  });

  it('numbers points for a staggered reveal', () => {
    renderStepPanel(container, { ...base, points: ['一', '二'] }, 3, new Map());
    const items = [...container.querySelectorAll<HTMLElement>('ul.panel__points li')];
    expect(items.map((li) => li.style.getPropertyValue('--i'))).toEqual(['0', '1']);
  });

  it('renders payload JSON in a collapsed, keyboard-scrollable block', () => {
    renderStepPanel(container, { ...base, payload: { amount: '10000' } }, 3, new Map());
    const pre = container.querySelector('pre')!;
    expect(pre.textContent).toContain('"amount": "10000"');
    expect(pre.tabIndex).toBe(0);
    expect(pre.getAttribute('role')).toBe('region');
    expect(pre.getAttribute('aria-label')).toBe('Step3 の実際のデータ');
    const data = container.querySelector<HTMLDetailsElement>('details.panel__data')!;
    expect(data.open).toBe(false);
    expect(data.querySelector('summary')!.textContent).toBe('実際のデータを見る (JSON)');
    expect(data.contains(pre)).toBe(true);
    expect(container.querySelector('.panel__note')!.textContent).toBe('Gist に記録された実際の Zap のデータ (長い値は一部省略)');
  });

  it('omits the payload section when the step has no payload', () => {
    renderStepPanel(container, base, 3, new Map());
    expect(container.querySelector('pre')).toBeNull();
    expect(container.querySelector('.panel__data')).toBeNull();
  });
});
