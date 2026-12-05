import { ACTORS } from '../../domain/actors';
import type { StepDefinition } from '../../domain/steps';

export function renderMessageArrow(container: HTMLElement, step: StepDefinition): void {
  container.innerHTML = '';

  const arrow = document.createElement('div');
  arrow.className = 'message-arrow';
  arrow.dataset.from = step.actorFrom;
  arrow.dataset.to = step.actorTo;

  const fromLabel = step.actorFrom === 'system' ? 'system' : ACTORS[step.actorFrom].label;
  const toLabel = step.actorTo === 'system' ? 'system' : ACTORS[step.actorTo].label;

  const label = document.createElement('span');
  label.className = 'message-arrow__label';
  label.textContent = step.title;
  arrow.appendChild(label);

  const path = document.createElement('span');
  path.className = 'message-arrow__path';
  path.textContent = `${fromLabel} → ${toLabel}`;
  arrow.appendChild(path);

  container.appendChild(arrow);
}
