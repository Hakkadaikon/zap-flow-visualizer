import { requireElement } from './dom';

const GAP = 8;

// Wide screens give the diagram its own scroll box (style.css). There a move must not scroll the
// page, or "next" slides away from the pointer: the page is aligned once so the sticky controls bar
// sits at the top, then only the box scrolls. Where the diagram is part of the page, the page scrolls.
export function revealCurrentRow(root: HTMLElement): void {
  const diagram = requireElement(root, '#diagram');
  const row = requireElement(diagram, '.seq__row.is-current');
  if (getComputedStyle(diagram).overflowY !== 'auto') {
    row.scrollIntoView({ block: 'nearest' });
    return;
  }

  const offset = requireElement(root, '.controls').getBoundingClientRect().top;
  if (Math.abs(offset) > 1) window.scrollBy({ top: offset });

  const box = diagram.getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();
  const header = requireElement(diagram, '.seq__head').offsetHeight;
  // scrollTop values that put the row just under the sticky header, or its bottom at the box bottom.
  const showTop = top - box.top + diagram.scrollTop - header - GAP;
  const showBottom = bottom - box.top + diagram.scrollTop + GAP - diagram.clientHeight;
  if (diagram.scrollTop > showTop) diagram.scrollTop = showTop;
  else if (diagram.scrollTop < showBottom) diagram.scrollTop = Math.min(showTop, showBottom); // a tall row shows its top
}
