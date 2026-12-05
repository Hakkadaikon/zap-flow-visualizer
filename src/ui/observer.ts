import type { PlayerStatus, SequencePlayer } from '../application/sequence-player';
import { firstMentions, type StepDefinition, type SummaryData } from '../domain/steps';
import { renderSequenceDiagram } from './render/sequence-diagram';
import { renderStepPanel } from './render/step-panel';
import { renderProgressDots } from './render/progress-dots';
import { renderSummaryView } from './render/summary-view';
import { requireElement, stepLabel } from './dom';

export function initObserver(
  root: HTMLElement,
  player: SequencePlayer,
  steps: StepDefinition[],
  summary: SummaryData,
): () => void {
  const diagram = requireElement(root, '#diagram');
  const panel = requireElement(root, '#panel');
  const dots = requireElement(root, '#dots');
  const status = requireElement(root, '#status');
  const summaryEl = requireElement(root, '#summary');
  const prev = requireElement<HTMLButtonElement>(root, '#prev-btn');
  const next = requireElement<HTMLButtonElement>(root, '#next-btn');
  const workspace = requireElement(root, '.workspace');
  const mentions = firstMentions(steps);

  const render = (index: number, playerStatus: PlayerStatus) => {
    const step = steps[index];
    renderSequenceDiagram(diagram, steps, index);
    renderStepPanel(panel, step, index, mentions);
    // 'below' puts the explanation directly under the arrow it describes; 'right' keeps it in its own column.
    if (workspace.dataset.layout === 'below') requireElement(diagram, '.seq__row.is-current').append(panel);
    else workspace.append(panel);
    panel.scrollTop = 0; // the sticky right-hand panel scrolls on its own and would keep the old step's offset
    renderProgressDots(dots, steps, index);
    status.textContent = `${stepLabel(step)} / ${stepLabel(steps[steps.length - 1])}: ${step.title}`;

    prev.disabled = playerStatus === 'atStart';
    next.disabled = playerStatus === 'atEnd';

    const atEnd = playerStatus === 'atEnd';
    summaryEl.hidden = !atEnd;
    if (atEnd) renderSummaryView(summaryEl, summary);
    else summaryEl.replaceChildren();
  };

  requireElement(root, '.layout-toggle').addEventListener('change', (event) => {
    workspace.dataset.layout = (event.target as HTMLInputElement).value;
    render(player.currentIndex, player.status);
  });

  render(player.currentIndex, player.status);
  return player.subscribe((index, playerStatus) => {
    render(index, playerStatus);
    // Changes only fire on a real move, so atEnd here means arrival; smoothness comes from CSS.
    if (playerStatus === 'atEnd') summaryEl.scrollIntoView({ block: 'start' });
    else requireElement(diagram, '.seq__row.is-current').scrollIntoView({ block: 'nearest' });
  });
}
