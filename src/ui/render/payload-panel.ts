import type { StepDefinition } from '../../domain/steps';
import { TERMS } from '../../domain/terms';

export function renderPayloadPanel(container: HTMLElement, step: StepDefinition): void {
  container.innerHTML = '';

  const summary = document.createElement('p');
  summary.className = 'payload-panel__summary';
  summary.textContent = step.plainSummary;
  container.appendChild(summary);

  if (step.termRefs && step.termRefs.length > 0) {
    const termsList = document.createElement('dl');
    termsList.className = 'payload-panel__terms';
    for (const termId of step.termRefs) {
      const term = TERMS[termId];
      const dt = document.createElement('dt');
      dt.textContent = term.label;
      const dd = document.createElement('dd');
      dd.textContent = term.explanation;
      termsList.appendChild(dt);
      termsList.appendChild(dd);
    }
    container.appendChild(termsList);
  }

  if (step.payload !== undefined) {
    const pre = document.createElement('pre');
    pre.className = 'payload-panel__json';
    pre.textContent = JSON.stringify(step.payload, null, 2);
    container.appendChild(pre);
  }
}
