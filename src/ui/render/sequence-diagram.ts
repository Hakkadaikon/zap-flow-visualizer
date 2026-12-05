import { ACTORS, LANE_ORDER } from '../../domain/actors';
import type { Interaction, StepDefinition } from '../../domain/steps';
import { el, stepLabel } from '../dom';

function placement({ from, to }: Interaction) {
  const a = LANE_ORDER.indexOf(from);
  const b = LANE_ORDER.indexOf(to);
  return {
    start: Math.min(a, b) + 1,
    span: Math.abs(a - b) + 1,
    direction: a === b ? 'self' : a < b ? 'ltr' : 'rtl',
  };
}

function renderMessage(index: number, interaction: Interaction): HTMLElement {
  const { start, span, direction } = placement(interaction);
  const msg = el('div', `seq__msg seq__msg--${direction}`);
  Object.assign(msg.dataset, {
    from: interaction.from,
    to: interaction.to,
    direction,
    start: String(start),
    span: String(span),
    channel: interaction.channel,
  });
  // A self-message's loop sits on its own lane, but its label borrows the space up to the right edge.
  const visualSpan = direction === 'self' ? LANE_ORDER.length - start + 1 : span;
  msg.style.gridColumn = `${start} / span ${visualSpan}`;
  msg.style.setProperty('--span', String(visualSpan));

  const label = el('span', 'seq__label');
  label.append(el('span', 'seq__num', stepLabel(index)), ` ${interaction.label}`);
  msg.append(label, el('span', 'seq__line'));
  msg.setAttribute(
    'aria-label',
    `${stepLabel(index)}: ${ACTORS[interaction.from].label} から ${ACTORS[interaction.to].label} へ — ${interaction.label}`,
  );
  return msg;
}

export function renderSequenceDiagram(container: HTMLElement, steps: StepDefinition[], currentIndex: number): void {
  const current = steps[currentIndex]?.interaction;
  const root = el('div', 'seq');
  root.style.setProperty('--lanes', String(LANE_ORDER.length));

  const head = el('div', 'seq__head');
  for (const id of LANE_ORDER) {
    const actor = el('div', 'seq__actor');
    actor.dataset.actor = id;
    if (current && (current.from === id || current.to === id)) actor.classList.add('is-active');
    actor.append(el('span', 'seq__actor-name', ACTORS[id].label), el('span', 'seq__actor-role', ACTORS[id].role));
    head.append(actor);
  }

  const rows = el('ol', 'seq__rows');
  steps.slice(0, currentIndex + 1).forEach((step, index) => {
    const row = el('li', `seq__row ${index === currentIndex ? 'is-current' : 'is-past'}`);
    row.dataset.step = step.id;
    row.append(
      step.interaction
        ? renderMessage(index, step.interaction)
        : el('div', 'seq__note', `${stepLabel(index)} ${step.title}`),
    );
    rows.append(row);
  });

  root.append(head, rows);
  container.replaceChildren(root);
}
