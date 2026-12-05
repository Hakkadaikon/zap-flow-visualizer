import type { SequencePlayer } from '../application/sequence-player';
import { requireElement } from './dom';

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

export function bindControls(root: HTMLElement, player: SequencePlayer): () => void {
  const prev = requireElement<HTMLButtonElement>(root, '#prev-btn');
  const next = requireElement<HTMLButtonElement>(root, '#next-btn');
  const onPrev = () => player.prev();
  const onNext = () => player.next();
  const onKey = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || isEditable(event.target)) return;
    if (event.key === 'ArrowRight') onNext();
    else if (event.key === 'ArrowLeft') onPrev();
  };

  prev.addEventListener('click', onPrev);
  next.addEventListener('click', onNext);
  root.ownerDocument.addEventListener('keydown', onKey);
  return () => {
    prev.removeEventListener('click', onPrev);
    next.removeEventListener('click', onNext);
    root.ownerDocument.removeEventListener('keydown', onKey);
  };
}
