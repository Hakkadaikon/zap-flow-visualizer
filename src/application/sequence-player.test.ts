import { describe, it, expect, vi } from 'vitest';
import { SequencePlayer } from './sequence-player';

describe('SequencePlayer', () => {
  it('starts at index 0 with status atStart', () => {
    const player = new SequencePlayer(11);
    expect(player.currentIndex).toBe(0);
    expect(player.status).toBe('atStart');
  });

  it('advances with next() and reaches atEnd at the last index', () => {
    const player = new SequencePlayer(3);
    player.next();
    expect(player.currentIndex).toBe(1);
    expect(player.status).toBe('inProgress');
    player.next();
    expect(player.currentIndex).toBe(2);
    expect(player.status).toBe('atEnd');
  });

  it('clamps next() at the last index instead of wrapping', () => {
    const player = new SequencePlayer(2);
    player.next();
    player.next();
    player.next();
    expect(player.currentIndex).toBe(1);
    expect(player.status).toBe('atEnd');
  });

  it('clamps prev() at index 0 instead of going negative', () => {
    const player = new SequencePlayer(3);
    player.prev();
    expect(player.currentIndex).toBe(0);
    expect(player.status).toBe('atStart');
  });

  it('goTo() ignores out-of-range indices', () => {
    const player = new SequencePlayer(3);
    player.goTo(99);
    expect(player.currentIndex).toBe(0);
    player.goTo(-1);
    expect(player.currentIndex).toBe(0);
  });

  it('goTo() moves to a valid index and updates status', () => {
    const player = new SequencePlayer(3);
    player.goTo(2);
    expect(player.currentIndex).toBe(2);
    expect(player.status).toBe('atEnd');
  });

  it('notifies subscribers on a real change and not on a clamped no-op', () => {
    const player = new SequencePlayer(2);
    const listener = vi.fn();
    player.subscribe(listener);
    player.next();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(1, 'atEnd');
    player.next();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('notifies with atStart when prev() returns to the first step', () => {
    const player = new SequencePlayer(3);
    player.next();
    const listener = vi.fn();
    player.subscribe(listener);
    player.prev();
    expect(listener).toHaveBeenCalledWith(0, 'atStart');
  });

  it('returns to inProgress when stepping back from the end', () => {
    const player = new SequencePlayer(3);
    player.goTo(2);
    player.prev();
    expect(player.status).toBe('inProgress');
  });

  it('does not notify when goTo() targets the current index', () => {
    const player = new SequencePlayer(3);
    player.goTo(1);
    const listener = vi.fn();
    player.subscribe(listener);
    player.goTo(1);
    expect(listener).not.toHaveBeenCalled();
  });

  it('treats a single-step sequence as already at the end', () => {
    expect(new SequencePlayer(1).status).toBe('atEnd');
  });

  it('exposes the total number of steps', () => {
    expect(new SequencePlayer(11).totalSteps).toBe(11);
  });

  it('unsubscribe stops further notifications', () => {
    const player = new SequencePlayer(3);
    const listener = vi.fn();
    const unsubscribe = player.subscribe(listener);
    unsubscribe();
    player.next();
    expect(listener).not.toHaveBeenCalled();
  });
});
