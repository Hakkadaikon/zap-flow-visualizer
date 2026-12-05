import { describe, it, expect, beforeEach, vi } from 'vitest';
import { revealCurrentRow } from './reveal-row';
import { loadIndexBody } from '../test/index-fixture';

const rect = (el: Element, top: number, height: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ top, bottom: top + height } as DOMRect);
const define = (el: Element, key: string, value: number) =>
  Object.defineProperty(el, key, { value, configurable: true, writable: true });

describe('revealCurrentRow', () => {
  let root: HTMLElement;
  let diagram: HTMLElement;
  let row: HTMLElement;
  let scrollPage: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    root = loadIndexBody();
    diagram = root.querySelector('#diagram')!;
    diagram.innerHTML =
      '<div class="seq"><div class="seq__head"></div><ol><li class="seq__row is-current"></li></ol></div>';
    row = diagram.querySelector('.seq__row')!;
    scrollPage = vi.fn();
    vi.stubGlobal('scrollBy', scrollPage);
  });

  // A wide-screen layout: the diagram box (300px tall, 100px header) under a controls bar.
  const boxLayout = ({ controlsTop = 0, rowTop, rowHeight = 50, scrollTop = 0 }: Record<string, number>) => {
    diagram.style.overflowY = 'auto';
    rect(root.querySelector('.controls')!, controlsTop, 57);
    rect(diagram, 100, 300);
    rect(row, rowTop, rowHeight);
    define(diagram.querySelector('.seq__head')!, 'offsetHeight', 100);
    define(diagram, 'clientHeight', 300);
    diagram.scrollTop = scrollTop;
  };

  it('scrolls the page to the row where the diagram is not its own scroll box (phones)', () => {
    const scroll = vi.spyOn(row, 'scrollIntoView');
    revealCurrentRow(root);
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    expect(scrollPage).not.toHaveBeenCalled();
  });

  it('leaves the page and the box alone when the row is already visible under the header', () => {
    boxLayout({ rowTop: 250 });
    revealCurrentRow(root);
    expect(scrollPage).not.toHaveBeenCalled();
    expect(diagram.scrollTop).toBe(0);
  });

  it('aligns the page once so the controls bar is stuck at the top', () => {
    boxLayout({ controlsTop: 240, rowTop: 250 });
    revealCurrentRow(root);
    expect(scrollPage).toHaveBeenCalledWith({ top: 240 });
  });

  it('scrolls only the box to bring a row below its bottom edge into view', () => {
    boxLayout({ rowTop: 420, scrollTop: 40 });
    revealCurrentRow(root);
    // The row bottom (470) is 70px past the box bottom (400), plus an 8px gap.
    expect(diagram.scrollTop).toBe(40 + 70 + 8);
  });

  it('scrolls the box back to a row hidden under the sticky header', () => {
    boxLayout({ rowTop: 150, scrollTop: 500 });
    revealCurrentRow(root);
    // The row top (150) must sit 8px below the header's bottom (100 + 100).
    expect(diagram.scrollTop).toBe(500 - 58);
  });

  it('shows the top of a row taller than the box', () => {
    boxLayout({ rowTop: 210, rowHeight: 600, scrollTop: 0 });
    revealCurrentRow(root);
    expect(diagram.scrollTop).toBe(2);
  });
});
