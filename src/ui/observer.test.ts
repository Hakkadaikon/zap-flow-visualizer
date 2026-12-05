import { describe, it, expect, beforeEach, vi } from 'vitest';
import { initObserver } from './observer';
import { SequencePlayer } from '../application/sequence-player';
import { STEPS, SUMMARY } from '../domain/steps';
import { loadIndexBody } from '../test/index-fixture';

const $ = <T extends HTMLElement = HTMLElement>(root: HTMLElement, selector: string) =>
  root.querySelector<T>(selector)!;

describe('initObserver', () => {
  let root: HTMLElement;
  let player: SequencePlayer;
  beforeEach(() => {
    root = loadIndexBody();
    player = new SequencePlayer(STEPS.length);
  });

  it('renders the first step immediately', () => {
    initObserver(root, player, STEPS, SUMMARY);
    expect($(root, '#panel').textContent).toContain(STEPS[0].plainSummary);
    expect(root.querySelectorAll('#diagram .seq__row')).toHaveLength(1);
  });

  it('updates the panel, diagram and status after moving to the next step', () => {
    initObserver(root, player, STEPS, SUMMARY);
    player.next();
    expect($(root, '#panel').textContent).toContain(STEPS[1].plainSummary);
    expect(root.querySelectorAll('#diagram .seq__row')).toHaveLength(2);
    expect($(root, '#status').textContent).toBe(`Step1 / Step10: ${STEPS[1].title}`);
  });

  it.each(STEPS.map((_, i) => i))('shows the summary only at the last step (index %i)', (index) => {
    initObserver(root, player, STEPS, SUMMARY);
    player.goTo(index);
    const summary = $(root, '#summary');
    const atEnd = index === STEPS.length - 1;
    expect(summary.hidden).toBe(!atEnd);
    expect(summary.querySelector('table') !== null).toBe(atEnd);
  });

  it('hides the summary again when stepping back from the end', () => {
    initObserver(root, player, STEPS, SUMMARY);
    player.goTo(STEPS.length - 1);
    player.prev();
    expect($(root, '#summary').hidden).toBe(true);
  });

  it('scrolls the summary into view when the last step is reached, not on other renders', () => {
    const scroll = vi.fn();
    const summary = $(root, '#summary');
    summary.scrollIntoView = scroll;
    initObserver(root, player, STEPS, SUMMARY);
    player.goTo(STEPS.length - 2);
    expect(scroll).not.toHaveBeenCalled();
    player.next();
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it('scrolls the current diagram row into view on every move except arrival at the end', () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    initObserver(root, player, STEPS, SUMMARY);
    expect(scroll).not.toHaveBeenCalled();
    player.next();
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toBe($(root, '#diagram .seq__row.is-current'));
    expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest' });
    player.goTo(STEPS.length - 1);
    expect(scroll).toHaveBeenCalledTimes(2);
    expect(scroll.mock.contexts[1]).toBe($(root, '#summary'));
    scroll.mockRestore();
  });

  const chooseLayout = (value: 'right' | 'below') => {
    const radio = $<HTMLInputElement>(root, `input[name="layout"][value="${value}"]`);
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  };

  it('shows the panel to the right of the diagram by default', () => {
    initObserver(root, player, STEPS, SUMMARY);
    player.next();
    const workspace = $(root, '.workspace');
    expect(workspace.dataset.layout).toBe('right');
    expect($(root, '#panel').parentElement).toBe(workspace);
    expect($<HTMLInputElement>(root, 'input[name="layout"][value="right"]').checked).toBe(true);
  });

  it.each(STEPS.map((_, i) => i))('places the panel under the current row in the below layout (index %i)', (index) => {
    initObserver(root, player, STEPS, SUMMARY);
    chooseLayout('below');
    player.goTo(index);
    expect($(root, '.workspace').dataset.layout).toBe('below');
    expect($(root, '#diagram .seq__row.is-current').lastElementChild).toBe($(root, '#panel'));
  });

  it('moves the panel immediately when the layout changes, and back', () => {
    initObserver(root, player, STEPS, SUMMARY);
    chooseLayout('below');
    expect($(root, '#panel').closest('.seq__row')).not.toBeNull();
    chooseLayout('right');
    expect($(root, '#panel').parentElement).toBe($(root, '.workspace'));
  });

  it('resets the panel scroll position on each render', () => {
    initObserver(root, player, STEPS, SUMMARY);
    const panel = $(root, '#panel');
    panel.scrollTop = 50;
    player.next();
    expect(panel.scrollTop).toBe(0);
  });

  it('does not scroll when the page is opened directly at the last step', () => {
    const scroll = vi.fn();
    $(root, '#summary').scrollIntoView = scroll;
    player.goTo(STEPS.length - 1);
    initObserver(root, player, STEPS, SUMMARY);
    expect(scroll).not.toHaveBeenCalled();
  });

  it('disables prev at the start and next at the end', () => {
    initObserver(root, player, STEPS, SUMMARY);
    const prev = $<HTMLButtonElement>(root, '#prev-btn');
    const next = $<HTMLButtonElement>(root, '#next-btn');
    expect([prev.disabled, next.disabled]).toEqual([true, false]);
    player.next();
    expect([prev.disabled, next.disabled]).toEqual([false, false]);
    player.goTo(STEPS.length - 1);
    expect([prev.disabled, next.disabled]).toEqual([false, true]);
  });

  it('stops updating after unsubscribe', () => {
    const unsubscribe = initObserver(root, player, STEPS, SUMMARY);
    unsubscribe();
    const before = $(root, '#panel').innerHTML;
    player.next();
    expect($(root, '#panel').innerHTML).toBe(before);
  });

  it('fails loudly when a required element is missing', () => {
    $(root, '#panel').remove();
    expect(() => initObserver(root, player, STEPS, SUMMARY)).toThrow('#panel');
  });
});
