import type { StepDefinition } from '../../domain/steps';
import { TERMS, type TermId } from '../../domain/terms';
import { ACTORS } from '../../domain/actors';
import { decorative, el, stepLabel } from '../dom';

export function renderStepPanel(
  container: HTMLElement,
  step: StepDefinition,
  index: number,
  firstMentions: ReadonlyMap<TermId, number>,
): void {
  const title = el('h2', 'panel__title');
  title.append(el('span', 'panel__num', stepLabel(index)), ` ${step.title}`);
  // The acting actor "says" the summary; a step without an exchange is the wrap-up.
  const speaker = step.interaction ? ACTORS[step.interaction.from] : { icon: '💡', label: 'まとめ' };
  const who = el('figcaption', 'bubble__who');
  who.append(decorative('bubble__avatar', speaker.icon), speaker.label);
  const bubble = el('figure', 'bubble');
  bubble.append(who, el('p', 'bubble__text', step.plainSummary));
  const nodes: HTMLElement[] = [title, bubble];

  if (step.points?.length) {
    const list = el('ul', 'panel__points');
    step.points.forEach((point, i) => {
      const li = el('li', undefined, point);
      li.style.setProperty('--i', String(i)); // stagger index for the reveal animation
      list.append(li);
    });
    nodes.push(el('h3', undefined, 'ポイント'), list);
  }

  if (step.termRefs?.length) {
    const terms = el('div', 'panel__terms');
    for (const id of step.termRefs) {
      const details = el('details', 'term');
      const summary = el('summary', undefined, TERMS[id].label);
      if (firstMentions.get(id) === index) {
        details.classList.add('term--new');
        const badge = el('span', 'term__new');
        badge.append(decorative('', 'NEW'), el('span', 'sr-only', '初出'));
        summary.append(' ', badge);
      }
      details.append(summary, el('p', undefined, TERMS[id].explanation));
      terms.append(details);
    }
    nodes.push(el('h3', undefined, '用語'), terms);
  }

  if (step.payload !== undefined) {
    const data = el('details', 'panel__data');
    const pre = el('pre', undefined, JSON.stringify(step.payload, null, 2));
    pre.tabIndex = 0;
    pre.setAttribute('role', 'region');
    pre.setAttribute('aria-label', `${stepLabel(index)} の実際のデータ`);
    data.append(
      el('summary', undefined, '実際のデータを見る (JSON)'),
      el('p', 'panel__note', 'Gist に記録された実際の Zap のデータ (長い値は一部省略)'),
      pre,
    );
    nodes.push(data);
  }

  container.replaceChildren(...nodes);
}
