import { describe, it, expect, beforeEach } from 'vitest';
import { bindControls } from './controls';
import { SequencePlayer } from '../application/sequence-player';
import { loadIndexBody } from '../test/index-fixture';

const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));

describe('bindControls', () => {
  let root: HTMLElement;
  let player: SequencePlayer;
  beforeEach(() => {
    root = loadIndexBody();
    player = new SequencePlayer(5);
  });

  it('moves with the next/prev buttons', () => {
    bindControls(root, player);
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    root.querySelector<HTMLButtonElement>('#prev-btn')!.click();
    expect(player.currentIndex).toBe(1);
  });

  it('moves with the arrow keys', () => {
    bindControls(root, player);
    press('ArrowRight');
    press('ArrowRight');
    press('ArrowLeft');
    expect(player.currentIndex).toBe(1);
  });

  it('ignores keys other than the arrows', () => {
    bindControls(root, player);
    press('Enter');
    press('ArrowDown');
    expect(player.currentIndex).toBe(0);
  });

  it('ignores arrow keys with modifiers (browser shortcuts)', () => {
    bindControls(root, player);
    press('ArrowRight', { altKey: true });
    press('ArrowRight', { ctrlKey: true });
    press('ArrowRight', { metaKey: true });
    expect(player.currentIndex).toBe(0);
  });

  it('ignores arrow keys while typing in a form field', () => {
    bindControls(root, player);
    const input = document.createElement('input');
    root.appendChild(input);
    press('ArrowRight', {}, input);
    expect(player.currentIndex).toBe(0);
  });

  it('stops listening after cleanup', () => {
    const cleanup = bindControls(root, player);
    cleanup();
    press('ArrowRight');
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    expect(player.currentIndex).toBe(0);
  });
});
