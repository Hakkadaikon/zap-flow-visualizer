import type { StepDefinition } from '../../domain/steps';
import { el, stepLabel } from '../dom';

// Buttons are built once and then only updated, so focus and hover survive re-renders.
export function renderProgressDots(container: HTMLElement, steps: StepDefinition[], currentIndex: number): void {
  if (container.children.length !== steps.length) {
    container.style.setProperty('--count', String(steps.length));
    container.replaceChildren(
      ...steps.map((step, i) => {
        const dot = el('button', 'dot');
        dot.type = 'button';
        dot.dataset.index = String(i);
        dot.setAttribute('aria-label', `${stepLabel(step)}: ${step.title}`);
        return dot;
      }),
    );
  }
  [...container.children].forEach((dot, i) => {
    dot.classList.toggle('is-visited', i < currentIndex);
    if (i === currentIndex) dot.setAttribute('aria-current', 'step');
    else dot.removeAttribute('aria-current');
  });
}
