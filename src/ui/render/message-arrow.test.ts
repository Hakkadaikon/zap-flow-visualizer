import { describe, it, expect, beforeEach } from 'vitest';
import { renderMessageArrow } from './message-arrow';
import type { StepDefinition } from '../../domain/steps';

describe('renderMessageArrow', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('identifies both the from and to actors', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 't',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'x',
    };
    renderMessageArrow(container, step);
    const arrow = container.querySelector('.message-arrow') as HTMLElement;
    expect(arrow.dataset.from).toBe('sender');
    expect(arrow.dataset.to).toBe('wos');
  });

  it('includes the step title as the arrow label', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 'Step0: タイトル',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'x',
    };
    renderMessageArrow(container, step);
    expect(container.textContent).toContain('Step0: タイトル');
  });
});
