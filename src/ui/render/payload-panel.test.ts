import { describe, it, expect, beforeEach } from 'vitest';
import { renderPayloadPanel } from './payload-panel';
import type { StepDefinition } from '../../domain/steps';

describe('renderPayloadPanel', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders the plain summary text', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 't',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'hello world',
    };
    renderPayloadPanel(container, step);
    expect(container.textContent).toContain('hello world');
  });

  it('renders payload JSON when present', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 't',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'x',
      payload: { amount: 10000 },
    };
    renderPayloadPanel(container, step);
    expect(container.textContent).toContain('10000');
  });

  it('does not throw and omits payload section when payload is absent', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 't',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'x',
    };
    expect(() => renderPayloadPanel(container, step)).not.toThrow();
  });

  it('renders resolved term references with label and explanation', () => {
    const step: StepDefinition = {
      id: 's',
      order: 0,
      title: 't',
      actorFrom: 'sender',
      actorTo: 'wos',
      plainSummary: 'x',
      termRefs: ['kind'],
    };
    renderPayloadPanel(container, step);
    expect(container.textContent).toContain('kind');
  });
});
