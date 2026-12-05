import { describe, it, expect, beforeEach } from 'vitest';
import { renderProgressDots } from './progress-dots';

describe('renderProgressDots', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders one dot per step', () => {
    renderProgressDots(container, 11, 3);
    expect(container.querySelectorAll('.dot')).toHaveLength(11);
  });

  it('marks exactly the current index as active', () => {
    renderProgressDots(container, 5, 2);
    const active = container.querySelectorAll('.dot.active');
    expect(active).toHaveLength(1);
    const dots = container.querySelectorAll('.dot');
    expect(dots[2].classList.contains('active')).toBe(true);
  });
});
