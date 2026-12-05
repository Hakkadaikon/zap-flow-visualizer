import { ACTORS, LANE_ORDER } from '../../domain/actors';
import type { Channel, Interaction, StepDefinition } from '../../domain/steps';
import { el, stepLabel } from '../dom';
import { ACTOR_ICONS, icon } from '../icons';

const CHANNEL_NAMES: Record<Channel, string> = {
  nostr: 'Nostr',
  http: 'HTTP',
  lightning: 'Lightning',
  local: '内部の処理',
};

function placement({ from, to }: Interaction) {
  const a = LANE_ORDER.indexOf(from);
  const b = LANE_ORDER.indexOf(to);
  return {
    start: Math.min(a, b) + 1,
    span: Math.abs(a - b) + 1,
    direction: a === b ? 'self' : a < b ? 'ltr' : 'rtl',
  } as const;
}

// A past arrow is a button: clicking it (or Enter) jumps back to that step.
function rowTarget(isPast: boolean, index: number, className: string, text?: string): HTMLElement {
  if (!isPast) return el('div', className, text);
  const button = el('button', className, text);
  button.type = 'button';
  button.dataset.index = String(index);
  return button;
}

function renderMessage(index: number, step: StepDefinition, interaction: Interaction, isPast: boolean): HTMLElement {
  const { start, span, direction } = placement(interaction);
  const msg = rowTarget(isPast, index, `seq__msg seq__msg--${direction}`);
  Object.assign(msg.dataset, {
    from: interaction.from,
    to: interaction.to,
    direction,
    start: String(start),
    span: String(span),
    channel: interaction.channel,
    // Which edge a too-long label is kept inside: the one nearer the arrow's centre.
    side: start - 1 + span / 2 > LANE_ORDER.length / 2 ? 'end' : 'start',
  });
  // Every message gets the whole row so its label stays on one line; CSS draws the line from --start / --span.
  msg.style.gridColumn = '1 / -1';
  msg.style.setProperty('--start', String(start));
  msg.style.setProperty('--span', String(span));

  const text = el('span', 'seq__text');
  text.append(el('span', 'seq__num', stepLabel(step)), ` ${step.title}`);
  const label = el('span', 'seq__label');
  label.append(text);
  const from = ACTORS[interaction.from].label;
  const route =
    direction === 'self'
      ? `${from} 内部の処理`
      : `${from} → ${ACTORS[interaction.to].label} (${CHANNEL_NAMES[interaction.channel]})`;
  msg.append(label, el('span', 'seq__line'), el('span', 'sr-only', route));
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
    actor.append(
      icon(ACTOR_ICONS[id], 'seq__actor-icon'),
      el('span', 'seq__actor-name', ACTORS[id].label),
      el('span', 'seq__actor-role', ACTORS[id].role),
    );
    head.append(actor);
  }

  const rows = el('ol', 'seq__rows');
  steps.slice(0, currentIndex + 1).forEach((step, index) => {
    const isCurrent = index === currentIndex;
    const row = el('li', `seq__row ${isCurrent ? 'is-current' : 'is-past'}`);
    row.dataset.step = step.id;
    row.append(
      step.interaction
        ? renderMessage(index, step, step.interaction, !isCurrent)
        : rowTarget(!isCurrent, index, 'seq__note', `${stepLabel(step)} ${step.title}`),
    );
    rows.append(row);
  });

  root.append(head, rows);
  container.replaceChildren(root);
}
