import { describe, it, expect, beforeEach, vi } from 'vitest';
import { trackStickyHeights } from './sticky-heights';
import { loadIndexBody } from '../test/index-fixture';

describe('trackStickyHeights', () => {
  let root: HTMLElement;
  let onResize: () => void;
  let observed: Element[];
  beforeEach(() => {
    root = loadIndexBody();
    observed = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          onResize = callback;
        }
        observe(target: Element) {
          observed.push(target);
        }
      },
    );
  });

  const setHeight = (el: Element, px: number) => Object.defineProperty(el, 'offsetHeight', { value: px, configurable: true });
  const cssVar = (name: string) => document.documentElement.style.getPropertyValue(name);

  it('watches the controls bar and the diagram, which re-renders its header every step', () => {
    trackStickyHeights(root);
    expect(observed).toEqual([root.querySelector('.controls'), root.querySelector('#diagram')]);
  });

  it('publishes the controls bar and diagram header heights as CSS variables on every resize', () => {
    trackStickyHeights(root);
    setHeight(root.querySelector('.controls')!, 57);
    root.querySelector('#diagram')!.innerHTML = '<div class="seq"><div class="seq__head"></div></div>';
    setHeight(root.querySelector('.seq__head')!, 120);
    onResize();
    expect([cssVar('--controls-h'), cssVar('--seq-head-h')]).toEqual(['57px', '120px']);
  });

  it('treats a diagram without a header as zero height', () => {
    trackStickyHeights(root);
    root.querySelector('#diagram')!.replaceChildren();
    onResize();
    expect(cssVar('--seq-head-h')).toBe('0px');
  });
});
