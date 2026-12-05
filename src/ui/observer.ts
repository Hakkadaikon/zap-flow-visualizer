import type { SequencePlayer } from '../application/sequence-player';
import type { StepDefinition, SummaryData } from '../domain/steps';
import { renderLaneView } from './render/lane-view';
import { renderPayloadPanel } from './render/payload-panel';
import { renderProgressDots } from './render/progress-dots';
import { renderSummaryView } from './render/summary-view';

export function initObserver(
  root: HTMLElement,
  player: SequencePlayer,
  steps: StepDefinition[],
  summary: SummaryData,
): () => void {
  const lanes = root.querySelector('#lanes') as HTMLElement;
  const payload = root.querySelector('#payload') as HTMLElement;
  const dots = root.querySelector('#dots') as HTMLElement;
  const summaryEl = root.querySelector('#summary') as HTMLElement;

  const render = (index: number, status: string) => {
    renderLaneView(lanes, steps, index);
    renderPayloadPanel(payload, steps[index]);
    renderProgressDots(dots, steps.length, index);

    const atEnd = status === 'atEnd';
    summaryEl.hidden = !atEnd;
    if (atEnd) {
      renderSummaryView(summaryEl, summary);
    }
  };

  render(player.currentIndex, player.status);

  return player.subscribe(render);
}
