import { STEPS, SUMMARY } from './domain/steps';
import { SequencePlayer } from './application/sequence-player';
import { initObserver } from './ui/observer';
import { bindControls } from './ui/controls';

export function startApp(root: HTMLElement): void {
  const player = new SequencePlayer(STEPS.length);
  initObserver(root, player, STEPS, SUMMARY);
  bindControls(root, player);
}
