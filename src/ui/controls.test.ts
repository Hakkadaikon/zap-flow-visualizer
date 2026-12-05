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

  it.each(['input', 'textarea', 'select'])('ignores arrow keys while typing in a %s', (tag) => {
    bindControls(root, player);
    const field = document.createElement(tag);
    root.appendChild(field);
    press('ArrowRight', {}, field);
    expect(player.currentIndex).toBe(0);
  });

  it('jumps to the step of a clicked progress dot (delegated on #dots)', () => {
    bindControls(root, player);
    const dot = document.createElement('button');
    dot.dataset.index = '3';
    root.querySelector('#dots')!.append(dot);
    dot.click();
    expect(player.currentIndex).toBe(3);
  });

  it('jumps to the step of a clicked past arrow, even when the click lands on its label (delegated on #diagram)', () => {
    bindControls(root, player);
    player.goTo(3);
    const arrow = document.createElement('button');
    arrow.dataset.index = '1';
    const label = document.createElement('span');
    arrow.append(label);
    root.querySelector('#diagram')!.append(arrow);
    label.click();
    expect(player.currentIndex).toBe(1);
  });

  it('ignores clicks on #dots that miss a dot', () => {
    bindControls(root, player);
    root.querySelector<HTMLElement>('#dots')!.click();
    expect(player.currentIndex).toBe(0);
  });

  it('moves focus to the opposite button when reaching either end', () => {
    bindControls(root, player);
    const prev = root.querySelector<HTMLButtonElement>('#prev-btn')!;
    const next = root.querySelector<HTMLButtonElement>('#next-btn')!;
    next.focus();
    player.goTo(3);
    next.click();
    expect(document.activeElement).toBe(prev);
    player.goTo(1);
    prev.click();
    expect(document.activeElement).toBe(next);
  });

  it('leaves focus alone when not at an end', () => {
    bindControls(root, player);
    const next = root.querySelector<HTMLButtonElement>('#next-btn')!;
    next.focus();
    next.click();
    expect(document.activeElement).toBe(next);
  });

  it('stops listening after cleanup', () => {
    const cleanup = bindControls(root, player);
    cleanup();
    press('ArrowRight');
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    const dot = document.createElement('button');
    dot.dataset.index = '2';
    root.querySelector('#dots')!.append(dot);
    dot.click();
    const arrow = document.createElement('button');
    arrow.dataset.index = '2';
    root.querySelector('#diagram')!.append(arrow);
    arrow.click();
    expect(player.currentIndex).toBe(0);
  });
});
