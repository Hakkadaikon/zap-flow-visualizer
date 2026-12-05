import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderProgressDots } from './progress-dots';
import type { StepDefinition } from '../../domain/steps';

const steps: StepDefinition[] = ['一', '二', '三'].map((title, i) => ({ id: `step-${i}`, title, plainSummary: 'x' }));

describe('renderProgressDots', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders one labelled button per step', () => {
    renderProgressDots(container, steps, 0, () => {});
    const dots = container.querySelectorAll('button.dot');
    expect(dots).toHaveLength(3);
    expect(dots[1].getAttribute('aria-label')).toBe('Step1: 二');
  });

  it('marks exactly the current step with aria-current', () => {
    renderProgressDots(container, steps, 2, () => {});
    const current = container.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toBe(container.querySelectorAll('button.dot')[2]);
  });

  it('marks steps already visited', () => {
    renderProgressDots(container, steps, 2, () => {});
    expect(container.querySelectorAll('.dot.is-visited')).toHaveLength(2);
  });

  it('calls onSelect with the index of the clicked dot', () => {
    const onSelect = vi.fn();
    renderProgressDots(container, steps, 0, onSelect);
    (container.querySelectorAll('button.dot')[2] as HTMLButtonElement).click();
    expect(onSelect).toHaveBeenCalledWith(2);
  });
});
