import type { StepDefinition } from '../../domain/steps';
import { el, stepLabel } from '../dom';

export function renderProgressDots(
  container: HTMLElement,
  steps: StepDefinition[],
  currentIndex: number,
  onSelect: (index: number) => void,
): void {
  const dots = steps.map((step, i) => {
    const dot = el('button', 'dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${stepLabel(i)}: ${step.title}`);
    if (i < currentIndex) dot.classList.add('is-visited');
    if (i === currentIndex) dot.setAttribute('aria-current', 'step');
    dot.addEventListener('click', () => onSelect(i));
    return dot;
  });
  container.replaceChildren(...dots);
}
