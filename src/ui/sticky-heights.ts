import { requireElement } from './dom';

// The diagram box is sized to fit under the sticky controls bar, and the row scrolled to must clear the sticky header.
// Their heights change with width (the dots wrap), zoom and the header re-rendering each step,
// so the live values are published as CSS variables instead of being hard-coded in CSS.
export function trackStickyHeights(root: HTMLElement): void {
  const controls = requireElement(root, '.controls');
  const diagram = requireElement(root, '#diagram');
  const style = document.documentElement.style;
  const observer = new ResizeObserver(() => {
    style.setProperty('--controls-h', `${controls.offsetHeight}px`);
    style.setProperty('--seq-head-h', `${diagram.querySelector<HTMLElement>('.seq__head')?.offsetHeight ?? 0}px`);
  });
  observer.observe(controls);
  observer.observe(diagram);
}
