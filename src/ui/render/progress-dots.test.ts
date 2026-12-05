import { describe, it, expect, beforeEach } from 'vitest';
import { renderProgressDots } from './progress-dots';
import type { StepDefinition } from '../../domain/steps';

const steps: StepDefinition[] = ['一', '二', '三'].map((title, i) => ({ id: `step-${i}`, title, plainSummary: 'x' }));

describe('renderProgressDots', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders one labelled button per step', () => {
    renderProgressDots(container, steps, 0);
    const dots = container.querySelectorAll('button.dot');
    expect(dots).toHaveLength(3);
    expect(dots[1].getAttribute('aria-label')).toBe('Step1: 二');
  });

  it('marks exactly the current step with aria-current', () => {
    renderProgressDots(container, steps, 2);
    const current = container.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toBe(container.querySelectorAll('button.dot')[2]);
  });

  it('exposes the step count to CSS so a wrapped row can split evenly', () => {
    renderProgressDots(container, steps, 0);
    expect(container.style.getPropertyValue('--count')).toBe('3');
  });

  it('marks steps already visited', () => {
    renderProgressDots(container, steps, 2);
    expect(container.querySelectorAll('.dot.is-visited')).toHaveLength(2);
  });

  it('tags each button with its step index for delegated clicks', () => {
    renderProgressDots(container, steps, 0);
    expect([...container.querySelectorAll<HTMLElement>('button.dot')].map((d) => d.dataset.index)).toEqual(['0', '1', '2']);
  });

  it('keeps the same buttons across renders and only updates their state', () => {
    renderProgressDots(container, steps, 2);
    const before = [...container.children];
    renderProgressDots(container, steps, 0);
    expect([...container.children]).toEqual(before);
    expect(before.map((d) => d.getAttribute('aria-current'))).toEqual(['step', null, null]);
    expect(container.querySelectorAll('.is-visited')).toHaveLength(0);
  });

  it('rebuilds the buttons when the container holds a different count', () => {
    container.append(document.createElement('span'));
    renderProgressDots(container, steps, 0);
    expect(container.querySelectorAll('button.dot')).toHaveLength(3);
    expect(container.children).toHaveLength(3);
  });
});
