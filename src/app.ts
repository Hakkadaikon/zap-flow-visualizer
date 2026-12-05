import { STEPS, SUMMARY } from './domain/steps';
import { SequencePlayer } from './application/sequence-player';
import { initObserver } from './ui/observer';
import { bindControls } from './ui/controls';
import { requireElement } from './ui/dom';
import { ArrowLeft, ArrowRight, icon } from './ui/icons';
import { trackStickyHeights } from './ui/sticky-heights';

export function startApp(root: HTMLElement): void {
  requireElement(root, '#prev-btn').prepend(icon(ArrowLeft));
  requireElement(root, '#next-btn').append(icon(ArrowRight));
  const player = new SequencePlayer(STEPS.length);
  initObserver(root, player, STEPS, SUMMARY);
  bindControls(root, player);
  trackStickyHeights(root);
}
