import script from '../../docs/signatures/script.md?raw';
import { SequencePlayer } from '../application/sequence-player';
import { bindControls } from '../ui/controls';
import { el, requireElement } from '../ui/dom';
import { ArrowLeft, ArrowRight, icon } from '../ui/icons';
import { FIGURES } from './domain/figures';
import { parseScript } from './domain/script';
import { renderFigure } from './ui/figures';

export function startSignatures(root: HTMLElement): void {
  const chapters = parseScript(script);
  const slides = chapters.flatMap((chapter, c) => chapter.slides.map((slide) => ({ ...slide, chapter: c })));
  const starts = chapters.map((_, c) => slides.findIndex((s) => s.chapter === c));

  const slidesEl = requireElement(root, '.slides');
  const controls = requireElement(root, '.controls');
  const stage = requireElement(root, '#diagram');
  const status = requireElement(root, '#status');
  const chapterNav = requireElement(root, '#dots');
  const prev = requireElement<HTMLButtonElement>(root, '#prev-btn');
  const next = requireElement<HTMLButtonElement>(root, '#next-btn');
  prev.prepend(icon(ArrowLeft));
  next.append(icon(ArrowRight));

  // Chapter buttons carry data-index, which bindControls turns into a jump.
  const buttons = chapters.map((chapter, c) => {
    const button = el('button', undefined, chapter.title);
    button.type = 'button';
    button.dataset.index = String(starts[c]);
    return button;
  });
  chapterNav.replaceChildren(...buttons);

  const player = new SequencePlayer(slides.length);
  const render = (index: number) => {
    const slide = slides[index];
    const figure = FIGURES[slide.id];
    stage.replaceChildren(...(figure ? [renderFigure(figure)] : []), el('p', 'slide__text', slide.text));
    status.textContent = `${index + 1} / ${slides.length}　${chapters[slide.chapter].title}`;
    for (const button of buttons) button.removeAttribute('aria-current');
    buttons[slide.chapter].setAttribute('aria-current', 'step');
    prev.disabled = player.status === 'atStart';
    next.disabled = player.status === 'atEnd';
  };
  render(0);
  player.subscribe((index) => {
    render(index);
    // Phones: the buttons are a bar fixed at the bottom; keep the sentence above it (scroll-padding-bottom in style.css).
    if (getComputedStyle(controls).position === 'fixed') requireElement(stage, '.slide__text').scrollIntoView({ block: 'nearest' });
    // Wide screens: the slides are one screen tall (signatures.css); keep them aligned so the buttons stay put.
    else if (Math.abs(slidesEl.getBoundingClientRect().top) > 1) slidesEl.scrollIntoView({ block: 'start' });
  });
  bindControls(root, player);
}
