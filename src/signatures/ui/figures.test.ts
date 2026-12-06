import { describe, it, expect } from 'vitest';
import { renderRealCurve, renderGrid, renderMath, renderFigure } from './figures';
import { ZAP_REQUEST } from '../../domain/steps';
import { G, multiply } from '../domain/toy-curve';

const attrs = (el: Element | null, ...names: string[]) => names.map((n) => Number(el!.getAttribute(n)));

describe('renderRealCurve', () => {
  it('draws only the curve for the shape slide', () => {
    const svg = renderRealCurve('shape');
    expect(svg.tagName).toBe('svg');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.querySelectorAll('.fig-curve')).toHaveLength(1);
    expect(svg.querySelector('.fig-line')).toBeNull();
  });

  it('adds A, B, the line through them and the third point for the chord slide', () => {
    const svg = renderRealCurve('chord');
    expect([...svg.querySelectorAll('.fig-label')].map((t) => t.textContent)).toEqual(['A', 'B']);
    expect(svg.querySelectorAll('.fig-line')).toHaveLength(1);
    expect(svg.querySelectorAll('.fig-point')).toHaveLength(3);
  });

  it('reflects the third point to A + B', () => {
    const svg = renderRealCurve('sum');
    expect(svg.querySelector('.fig-mirror')).not.toBeNull();
    expect([...svg.querySelectorAll('.fig-label')].map((t) => t.textContent)).toContain('A + B');
  });

  it('uses the tangent at A to find 2A', () => {
    const svg = renderRealCurve('tangent');
    expect([...svg.querySelectorAll('.fig-label')].map((t) => t.textContent)).toEqual(['A', '2A']);
  });

  it('shows the mirror symmetry with a point and its mirror image', () => {
    const svg = renderRealCurve('symmetric');
    expect(svg.querySelector('.fig-axis--em')).not.toBeNull();
    expect([...svg.querySelectorAll('.fig-label')].map((t) => t.textContent)).toEqual(['(x, y)', '(x, −y)']);
  });

  it('draws the vertical line through A and its mirror image, with no third point', () => {
    const svg = renderRealCurve('vertical');
    const line = svg.querySelector('.fig-line')!;
    expect(line.getAttribute('x1')).toBe(line.getAttribute('x2'));
    expect(svg.querySelectorAll('.fig-point')).toHaveLength(2);
  });

  it('staggers each drawn part so the figure builds up in order', () => {
    const delays = [...renderRealCurve('sum').querySelectorAll<SVGElement>('[data-step]')].map((e) => Number(e.dataset.step));
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
    expect(Math.max(...delays)).toBeGreaterThan(0);
  });
});

describe('renderGrid', () => {
  it('plots all 30 points of the toy curve on a 43 × 43 grid', () => {
    const svg = renderGrid({});
    expect(svg.querySelectorAll('.fig-dot')).toHaveLength(30);
    // y grows upward: (2, 12) is drawn 12 units above the bottom row.
    const dot = svg.querySelector('[data-point="2,12"]');
    expect(attrs(dot, 'cx', 'cy')).toEqual([2, 42 - 12]);
  });

  it('connects the multiples of G in order and labels the marked ones', () => {
    const svg = renderGrid({ path: 7, marks: [{ k: 7, label: 'P' }] });
    expect(svg.querySelectorAll('.fig-hop')).toHaveLength(6);
    const p = multiply(7, G)!;
    const mark = svg.querySelector(`.fig-mark[data-point="${p.x},${p.y}"]`);
    expect(mark).not.toBeNull();
    expect(svg.querySelector('.fig-mark-label')!.textContent).toBe('P = 7G');
  });

  it('puts the label of a point in the right half on its left', () => {
    const left = renderGrid({ marks: [{ k: 1 }] }).querySelector('.fig-mark-label')!;
    const right = renderGrid({ marks: [{ k: 3 }] }).querySelector('.fig-mark-label')!;
    expect([left.getAttribute('text-anchor'), right.getAttribute('text-anchor')]).toEqual(['start', 'end']);
    expect(Number(right.getAttribute('x'))).toBeLessThan(35);
  });

  it('labels a mark with its multiple only, when no name is given', () => {
    const svg = renderGrid({ marks: [{ k: 1 }] });
    expect(svg.querySelector('.fig-mark-label')!.textContent).toBe('G');
  });
});

describe('renderMath', () => {
  it('shows one line per step, revealed in order, with marks', () => {
    const list = renderMath([{ text: '35 mod 31 = 4' }, { text: 'r = 4', mark: 'ok' }]);
    const items = [...list.querySelectorAll('li')];
    expect(items.map((li) => li.textContent)).toEqual(['35 mod 31 = 4', 'r = 4']);
    expect(items.map((li) => li.style.getPropertyValue('--i'))).toEqual(['0', '1']);
    expect(items[1].dataset.mark).toBe('ok');
  });

  it('tells CSS how many lines there are and how wide the widest is, so the size can fit the slide', () => {
    const list = renderMath([{ text: 'r = 4' }, { text: '÷3 = ×21' }]);
    expect(list.style.getPropertyValue('--n')).toBe('2');
    // half-width characters count 0.5, full-width 1
    expect(list.style.getPropertyValue('--w')).toBe('5');
  });
});

describe('renderFigure', () => {
  it('lays out flow rows as boxes joined by arrows, with tones', () => {
    const node = renderFigure({ kind: 'flow', rows: [[{ text: '文' }, { text: '✓', mark: 'ok' }]] });
    const boxes = [...node.querySelectorAll('.fig-box')];
    expect(boxes.map((b) => b.textContent)).toEqual(['文', '✓']);
    expect((boxes[1] as HTMLElement).dataset.mark).toBe('ok');
    expect(node.querySelectorAll('.fig-arrow')).toHaveLength(1);
  });

  it('shows the numbers 0 to 30 for the remainder strip', () => {
    const node = renderFigure({ kind: 'strip' });
    expect([...node.querySelectorAll('li')].map((li) => li.textContent)).toEqual(Array.from({ length: 31 }, (_, i) => String(i)));
  });

  it('shows the real Zap Request with id, pubkey and sig picked out', () => {
    const node = renderFigure({ kind: 'event' });
    expect([...node.querySelectorAll('.fig-event__key--em')].map((k) => k.textContent)).toEqual(['id', 'pubkey', 'sig']);
    expect(node.textContent).toContain(ZAP_REQUEST.pubkey);
    expect(node.textContent).toContain('"kind": 9734');
  });

  it('numbers a list', () => {
    const node = renderFigure({ kind: 'list', items: ['a', 'b'] });
    expect([...node.querySelectorAll('ol > li')].map((li) => li.textContent)).toEqual(['a', 'b']);
    const list = node.querySelector<HTMLElement>('ol')!;
    expect(list.style.getPropertyValue('--n')).toBe('2');
    expect(list.style.getPropertyValue('--w')).toBe('0.5');
  });

  it('renders curve, grid and math figures, with a note under any figure', () => {
    expect(renderFigure({ kind: 'curve', stage: 'shape' }).querySelector('svg')).not.toBeNull();
    const grid = renderFigure({ kind: 'grid', lines: [{ text: 'x' }], note: '注' });
    expect(grid.querySelector('svg .fig-dot')).not.toBeNull();
    expect(grid.querySelector('.fig-math')!.textContent).toBe('x');
    expect(grid.querySelector('.fig-note')!.textContent).toBe('注');
    expect(renderFigure({ kind: 'grid' }).querySelector('.fig-math')).toBeNull();
    expect(renderFigure({ kind: 'math', lines: [{ text: '1 + 1' }] }).querySelector('.fig-math li')!.textContent).toBe('1 + 1');
  });
});
