import { describe, it, expect, beforeEach } from 'vitest';
import { renderLaneView } from './lane-view';
import { STEPS } from '../../domain/steps';

describe('renderLaneView', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders exactly 3 actor lanes', () => {
    renderLaneView(container, STEPS, 0);
    expect(container.querySelectorAll('.lane')).toHaveLength(3);
  });

  it('renders the arrow for the step at currentIndex', () => {
    renderLaneView(container, STEPS, 0);
    const arrow = container.querySelector('.message-arrow') as HTMLElement;
    expect(arrow.dataset.from).toBe(STEPS[0].actorFrom);
    expect(arrow.dataset.to).toBe(STEPS[0].actorTo);
  });
});
