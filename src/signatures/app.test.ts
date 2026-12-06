import { describe, it, expect, beforeEach, vi } from 'vitest';
import html from '../../signatures.html?raw';
import script from '../../docs/signatures/script.md?raw';
import { startSignatures } from './app';
import { parseScript } from './domain/script';

const chapters = parseScript(script);
const slides = chapters.flatMap((c) => c.slides);

describe('startSignatures', () => {
  let root: HTMLElement;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  beforeEach(() => {
    document.body.innerHTML = new DOMParser().parseFromString(html, 'text/html').body.innerHTML;
    root = document.body;
    startSignatures(root);
  });

  it('shows the first slide: its sentence, figure and position', () => {
    expect($('.slide__text').textContent).toBe(slides[0].text);
    expect($('#diagram .fig')).not.toBeNull();
    expect($('#status').textContent).toBe(`1 / ${slides.length}　${chapters[0].title}`);
    expect($<HTMLButtonElement>('#prev-btn').disabled).toBe(true);
  });

  it('moves with next and prev, and shows a slide without a figure as its sentence only', () => {
    $<HTMLButtonElement>('#next-btn').click();
    expect($('.slide__text').textContent).toBe(slides[1].text);
    const bare = slides.findIndex((s) => s.id === 'reuse-4');
    for (let i = 1; i < bare; i++) $<HTMLButtonElement>('#next-btn').click();
    expect($('.slide__text').textContent).toBe(slides[bare].text);
    expect($('#diagram .fig')).toBeNull();
  });

  it('lists the chapters and jumps to the first slide of one', () => {
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('#dots button')];
    expect(buttons.map((b) => b.textContent)).toEqual(chapters.map((c) => c.title));
    expect(buttons[0].getAttribute('aria-current')).toBe('step');
    buttons[2].click();
    const first = chapters.slice(0, 2).reduce((n, c) => n + c.slides.length, 0);
    expect($('.slide__text').textContent).toBe(slides[first].text);
    expect(root.querySelector('#dots [aria-current="step"]')!.textContent).toBe(chapters[2].title);
  });

  it('lines the slides up with the top of the screen when moving, so the view stays put', () => {
    const slidesEl = $('.slides');
    const scroll = vi.spyOn(slidesEl, 'scrollIntoView');
    vi.spyOn(slidesEl, 'getBoundingClientRect').mockReturnValue({ top: 240 } as DOMRect);
    $<HTMLButtonElement>('#next-btn').click();
    expect(scroll).toHaveBeenCalledWith({ block: 'start' });
  });

  it('on phones (buttons fixed at the bottom) brings the sentence into view instead', () => {
    $('.controls').style.position = 'fixed';
    const slidesEl = $('.slides');
    const alignSlides = vi.spyOn(slidesEl, 'scrollIntoView');
    vi.spyOn(slidesEl, 'getBoundingClientRect').mockReturnValue({ top: 240 } as DOMRect);
    const reveal = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    $<HTMLButtonElement>('#next-btn').click();
    const text = $('.slide__text');
    expect(reveal.mock.contexts.at(-1)).toBe(text);
    expect(reveal).toHaveBeenLastCalledWith({ block: 'nearest' });
    expect(alignSlides).not.toHaveBeenCalled();
  });

  it('does not scroll when the slides are already at the top', () => {
    const slidesEl = $('.slides');
    const scroll = vi.spyOn(slidesEl, 'scrollIntoView');
    vi.spyOn(slidesEl, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect);
    $<HTMLButtonElement>('#next-btn').click();
    expect(scroll).not.toHaveBeenCalled();
  });

  it('disables next on the last slide and gives the buttons their arrow icons', () => {
    root.querySelector<HTMLButtonElement>('#dots button:last-child')!.click();
    while (!$<HTMLButtonElement>('#next-btn').disabled) $<HTMLButtonElement>('#next-btn').click();
    expect($('.slide__text').textContent).toBe(slides.at(-1)!.text);
    expect($('#prev-btn svg')).not.toBeNull();
    expect($('#next-btn svg')).not.toBeNull();
  });
});
