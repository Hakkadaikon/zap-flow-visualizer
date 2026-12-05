import type { SequencePlayer } from '../application/sequence-player';
import { requireElement } from './dom';

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

export function bindControls(root: HTMLElement, player: SequencePlayer): () => void {
  const prev = requireElement<HTMLButtonElement>(root, '#prev-btn');
  const next = requireElement<HTMLButtonElement>(root, '#next-btn');
  const dots = requireElement(root, '#dots');
  const diagram = requireElement(root, '#diagram');
  // A button disabled at an end would drop keyboard focus to <body>; hand it to the other button.
  const settleFocus = () => {
    const active = root.ownerDocument.activeElement;
    if (active === next && player.status === 'atEnd') prev.focus();
    else if (active === prev && player.status === 'atStart') next.focus();
  };
  const onPrev = () => {
    player.prev();
    settleFocus();
  };
  const onNext = () => {
    player.next();
    settleFocus();
  };
  // Progress dots and past arrows both carry the step they lead to in data-index.
  const onJump = (event: MouseEvent) => {
    const dot = (event.target as Element).closest<HTMLElement>('[data-index]');
    if (dot) player.goTo(Number(dot.dataset.index));
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || isEditable(event.target)) return;
    if (event.key === 'ArrowRight') onNext();
    else if (event.key === 'ArrowLeft') onPrev();
  };

  prev.addEventListener('click', onPrev);
  next.addEventListener('click', onNext);
  dots.addEventListener('click', onJump);
  diagram.addEventListener('click', onJump);
  root.ownerDocument.addEventListener('keydown', onKey);
  return () => {
    prev.removeEventListener('click', onPrev);
    next.removeEventListener('click', onNext);
    dots.removeEventListener('click', onJump);
    diagram.removeEventListener('click', onJump);
    root.ownerDocument.removeEventListener('keydown', onKey);
  };
}
