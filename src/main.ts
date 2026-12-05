import { STEPS, SUMMARY } from './domain/steps';
import { SequencePlayer } from './application/sequence-player';
import { initObserver } from './ui/observer';

const app = document.getElementById('app') as HTMLElement;
const player = new SequencePlayer(STEPS.length);
initObserver(app, player, STEPS, SUMMARY);

document.getElementById('next-btn')?.addEventListener('click', () => player.next());
document.getElementById('prev-btn')?.addEventListener('click', () => player.prev());
