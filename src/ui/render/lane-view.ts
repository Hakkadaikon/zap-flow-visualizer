import { ACTORS } from '../../domain/actors';
import type { StepDefinition } from '../../domain/steps';
import { renderMessageArrow } from './message-arrow';

export function renderLaneView(
  container: HTMLElement,
  steps: StepDefinition[],
  currentIndex: number,
): void {
  container.innerHTML = '';

  const lanes = document.createElement('div');
  lanes.className = 'lane-view__lanes';
  for (const actor of Object.values(ACTORS)) {
    const lane = document.createElement('div');
    lane.className = 'lane';
    lane.dataset.actorId = actor.id;
    const label = document.createElement('div');
    label.className = 'lane__label';
    label.textContent = actor.label;
    lane.appendChild(label);
    lanes.appendChild(lane);
  }
  container.appendChild(lanes);

  const arrowContainer = document.createElement('div');
  arrowContainer.className = 'lane-view__arrow';
  const step = steps[currentIndex];
  if (step) {
    renderMessageArrow(arrowContainer, step);
  }
  container.appendChild(arrowContainer);
}
