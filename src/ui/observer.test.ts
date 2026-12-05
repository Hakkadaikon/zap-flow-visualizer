import { describe, it, expect, beforeEach } from 'vitest';
import { initObserver } from './observer';
import { SequencePlayer } from '../application/sequence-player';
import { STEPS, SUMMARY } from '../domain/steps';

describe('initObserver', () => {
  let root: HTMLElement;
  beforeEach(() => {
    root = document.createElement('div');
    root.innerHTML = `
      <div id="lanes"></div>
      <div id="payload"></div>
      <div id="dots"></div>
      <div id="summary"></div>
    `;
  });

  it('does not render the summary view before reaching the last step', () => {
    const player = new SequencePlayer(STEPS.length);
    initObserver(root, player, STEPS, SUMMARY);
    const summaryEl = root.querySelector('#summary') as HTMLElement;
    expect(summaryEl.hidden).toBe(true);
  });

  it('reveals the summary view only once the player reaches atEnd', () => {
    const player = new SequencePlayer(STEPS.length);
    initObserver(root, player, STEPS, SUMMARY);
    for (let i = 0; i < STEPS.length - 1; i++) player.next();
    const summaryEl = root.querySelector('#summary') as HTMLElement;
    expect(summaryEl.hidden).toBe(false);
  });

  it('unsubscribe stops DOM updates', () => {
    const player = new SequencePlayer(STEPS.length);
    const unsubscribe = initObserver(root, player, STEPS, SUMMARY);
    unsubscribe();
    const dotsBefore = (root.querySelector('#dots') as HTMLElement).innerHTML;
    player.next();
    expect((root.querySelector('#dots') as HTMLElement).innerHTML).toBe(dotsBefore);
  });
});
