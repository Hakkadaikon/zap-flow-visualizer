import type { StepDefinition } from '../../domain/steps';
import { TERMS, type TermId } from '../../domain/terms';
import { el, stepLabel } from '../dom';

export function renderStepPanel(
  container: HTMLElement,
  step: StepDefinition,
  index: number,
  firstMentions: ReadonlyMap<TermId, number>,
): void {
  const title = el('h2', 'panel__title');
  title.append(el('span', 'panel__num', stepLabel(index)), ` ${step.title}`);
  const nodes: HTMLElement[] = [title, el('p', 'panel__summary', step.plainSummary)];

  if (step.points?.length) {
    const list = el('ul', 'panel__points');
    for (const point of step.points) list.append(el('li', undefined, point));
    nodes.push(el('h3', undefined, 'ポイント'), list);
  }

  if (step.termRefs?.length) {
    const terms = el('div', 'panel__terms');
    for (const id of step.termRefs) {
      const details = el('details');
      // Expand a term only where it first appears; later steps keep it collapsed.
      details.open = firstMentions.get(id) === index;
      details.append(el('summary', undefined, TERMS[id].label), el('p', undefined, TERMS[id].explanation));
      terms.append(details);
    }
    nodes.push(el('h3', undefined, '用語'), terms);
  }

  if (step.payload !== undefined) {
    const data = el('section', 'panel__data');
    const pre = el('pre', undefined, JSON.stringify(step.payload, null, 2));
    pre.tabIndex = 0;
    pre.setAttribute('role', 'region');
    pre.setAttribute('aria-label', `${stepLabel(index)} の実際のデータ`);
    data.append(
      el('h3', undefined, '実際のデータ'),
      el('p', 'panel__note', 'Gist に記録された実際の Zap のデータ (長い値は一部省略)'),
      pre,
    );
    nodes.push(data);
  }

  container.replaceChildren(...nodes);
}
