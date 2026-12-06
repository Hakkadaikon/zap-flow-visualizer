import { el } from '../../ui/dom';
import { ZAP_REQUEST } from '../../domain/steps';
import type { CurveStage, Figure, Line } from '../domain/figures';
import { CHORD_A, CHORD_B, TANGENT_A, chord, curveY, tangent, type XY } from '../domain/real-curve';
import { G, POINTS, multiply, type Point } from '../domain/toy-curve';
import { textWidth } from '../domain/script';

const NS = 'http://www.w3.org/2000/svg';

function svgEl(tag: string, attrs: Record<string, string | number>, className: string, step?: number): SVGElement {
  const node = document.createElementNS(NS, tag) as SVGElement;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.setAttribute('class', className);
  // data-step orders the build-up animation; CSS turns it into a delay.
  if (step !== undefined) {
    node.dataset.step = String(step);
    node.style.setProperty('--step', String(step));
  }
  return node;
}

function figure(viewBox: string, label: string): SVGElement {
  return svgEl('svg', { viewBox, role: 'img', 'aria-label': label }, 'fig-svg');
}

// ---------- y² = x³ + 7 over the real numbers ----------

const X0 = -2.5;
const X1 = 3.5;
const Y_MAX = 7;
const W = 600;
const H = 420;
const sx = (x: number) => ((x - X0) / (X1 - X0)) * W;
const sy = (y: number) => ((Y_MAX - y) / (2 * Y_MAX)) * H;
const fmt = (n: number) => n.toFixed(1);

function curvePath(): string {
  const left = -Math.cbrt(7);
  const xs = Array.from({ length: 201 }, (_, i) => left + ((X1 - left) * i) / 200);
  const upper = xs.map((x) => `${fmt(sx(x))},${fmt(sy(curveY(x)!))}`);
  const lower = xs.map((x) => `${fmt(sx(x))},${fmt(sy(-curveY(x)!))}`).reverse();
  return `M${[...lower, ...upper].join(' L')}`;
}

export function renderRealCurve(stage: CurveStage): SVGElement {
  const svg = figure(`0 0 ${W} ${H}`, 'y² = x³ + 7 のグラフ');
  svg.append(
    svgEl('line', { x1: 0, y1: sy(0), x2: W, y2: sy(0) }, stage === 'symmetric' ? 'fig-axis fig-axis--em' : 'fig-axis'),
    svgEl('line', { x1: sx(0), y1: 0, x2: sx(0), y2: H }, 'fig-axis'),
    svgEl('path', { d: curvePath() }, 'fig-curve', 0),
  );
  const point = ({ x, y }: XY, step: number, label?: string) => {
    svg.append(svgEl('circle', { cx: fmt(sx(x)), cy: fmt(sy(y)), r: 7 }, 'fig-point', step));
    if (label) {
      const text = svgEl('text', { x: fmt(sx(x) + 12), y: fmt(sy(y) - 10) }, 'fig-label', step);
      text.textContent = label;
      svg.append(text);
    }
  };
  const segment = (a: XY, b: XY, className: string, step: number) =>
    svg.append(svgEl('line', { x1: fmt(sx(a.x)), y1: fmt(sy(a.y)), x2: fmt(sx(b.x)), y2: fmt(sy(b.y)) }, className, step));
  const line = (from: XY, slope: number, step: number) => {
    const y = (x: number) => from.y + slope * (x - from.x);
    segment({ x: X0, y: y(X0) }, { x: X1, y: y(X1) }, 'fig-line', step);
  };
  const mirror = ({ x, y }: XY) => ({ x, y: -y });

  if (stage === 'shape') return svg;
  if (stage === 'symmetric' || stage === 'vertical') {
    const a = stage === 'symmetric' ? CHORD_B : TANGENT_A;
    point(a, 1, stage === 'symmetric' ? '(x, y)' : 'A');
    point(mirror(a), 2, stage === 'symmetric' ? '(x, −y)' : undefined);
    if (stage === 'symmetric') segment(a, mirror(a), 'fig-mirror', 2);
    else segment({ x: a.x, y: Y_MAX }, { x: a.x, y: -Y_MAX }, 'fig-line', 3);
    return svg;
  }

  const tangentStage = stage === 'tangent';
  const { slope, third, sum } = tangentStage ? tangent(TANGENT_A) : chord(CHORD_A, CHORD_B);
  if (tangentStage) point(TANGENT_A, 1, 'A');
  else {
    point(CHORD_A, 1, 'A');
    point(CHORD_B, 1, 'B');
  }
  line(tangentStage ? TANGENT_A : CHORD_A, slope, 2);
  point(third, 3);
  if (stage === 'chord') return svg;
  segment(third, sum, 'fig-mirror', 4);
  point(sum, 5, tangentStage ? '2A' : 'A + B');
  return svg;
}

// ---------- the toy curve mod 43 ----------

export type GridMark = { k: number; label?: string };

const multipleName = (k: number) => (k === 1 ? 'G' : `${k}G`);
const key = (p: Point) => `${p.x},${p.y}`;

export function renderGrid({ path = 0, marks = [] }: { path?: number; marks?: GridMark[] }): SVGElement {
  const svg = figure('-3 -3 49 49', 'y² = x³ + 7 を 43 で割った余りで考えた 30 個の点');
  svg.append(svgEl('rect', { x: 0, y: 0, width: 42, height: 42 }, 'fig-frame'));
  for (const tick of [0, 10, 20, 30, 40]) {
    const tx = svgEl('text', { x: tick, y: 44.8 }, 'fig-tick');
    tx.textContent = String(tick);
    const ty = svgEl('text', { x: -1, y: 42 - tick + 0.6 }, 'fig-tick fig-tick--y');
    ty.textContent = String(tick);
    svg.append(tx, ty);
  }
  for (const p of POINTS) {
    const dot = svgEl('circle', { cx: p.x, cy: 42 - p.y, r: 0.55 }, 'fig-dot');
    dot.dataset.point = key(p);
    svg.append(dot);
  }
  for (let k = 1; k < path; k++) {
    const a = multiply(k, G)!;
    const b = multiply(k + 1, G)!;
    svg.append(svgEl('line', { x1: a.x, y1: 42 - a.y, x2: b.x, y2: 42 - b.y }, 'fig-hop', k));
  }
  for (const { k, label } of marks) {
    const p = multiply(k, G)!;
    const ring = svgEl('circle', { cx: p.x, cy: 42 - p.y, r: 1.1 }, 'fig-mark', path);
    ring.dataset.point = key(p);
    // Labels of points in the right half go to their left so they stay inside the grid.
    const right = p.x > 21;
    const text = svgEl(
      'text',
      { x: right ? p.x - 1.6 : p.x + 1.6, y: 42 - p.y - 1.2, 'text-anchor': right ? 'end' : 'start' },
      'fig-mark-label',
      path,
    );
    text.textContent = label ? `${label} = ${multipleName(k)}` : multipleName(k);
    svg.append(ring, text);
  }
  return svg;
}

// ---------- equations, one line at a time ----------

// --n (lines) and --w (widest line, in full-width characters) let CSS shrink the text to fit the slide.
function sizeHint(list: HTMLElement, texts: string[]): void {
  list.style.setProperty('--n', String(texts.length));
  list.style.setProperty('--w', String(Math.max(...texts.map(textWidth))));
}

export function renderMath(lines: Line[]): HTMLElement {
  const list = el('ol', 'fig-math');
  lines.forEach(({ text, mark }, i) => {
    const item = el('li', undefined, text);
    item.style.setProperty('--i', String(i));
    if (mark) item.dataset.mark = mark;
    list.append(item);
  });
  sizeHint(list, lines.map((line) => line.text));
  return list;
}

// ---------- the other figure kinds ----------

function renderFlow(rows: Line[][]): HTMLElement {
  const node = el('div', 'fig-flow');
  rows.forEach((row, r) => {
    const line = el('div', 'fig-flow__row');
    line.style.setProperty('--i', String(r));
    row.forEach(({ text, mark }, i) => {
      if (i > 0) line.append(el('span', 'fig-arrow', '→'));
      const box = el('span', 'fig-box', text);
      if (mark) box.dataset.mark = mark;
      line.append(box);
    });
    node.append(line);
  });
  return node;
}

function renderStrip(): HTMLElement {
  const list = el('ol', 'fig-strip');
  for (let i = 0; i < 31; i++) list.append(el('li', undefined, String(i)));
  return list;
}

const SIGNED_FIELDS = new Set(['id', 'pubkey', 'sig']);

function renderEvent(): HTMLElement {
  const pre = el('pre', 'fig-event');
  const entries = Object.entries(ZAP_REQUEST);
  pre.append('{\n');
  entries.forEach(([key, value], i) => {
    const shown = key === 'tags' ? '[ … ]' : JSON.stringify(value);
    pre.append('  "', el('span', SIGNED_FIELDS.has(key) ? 'fig-event__key fig-event__key--em' : 'fig-event__key', key));
    pre.append(`": ${shown}${i < entries.length - 1 ? ',' : ''}\n`);
  });
  pre.append('}');
  return pre;
}

function renderList(items: string[]): HTMLElement {
  const list = el('ol', 'fig-list');
  items.forEach((item, i) => {
    const li = el('li', undefined, item);
    li.style.setProperty('--i', String(i));
    list.append(li);
  });
  sizeHint(list, items);
  return list;
}

export function renderFigure(spec: Figure): HTMLElement {
  const node = el('div', `fig fig--${spec.kind}`);
  if (spec.kind === 'flow') node.append(renderFlow(spec.rows));
  else if (spec.kind === 'math') node.append(renderMath(spec.lines));
  else if (spec.kind === 'curve') node.append(renderRealCurve(spec.stage));
  else if (spec.kind === 'grid') {
    node.append(renderGrid(spec));
    if (spec.lines) node.append(renderMath(spec.lines));
  } else if (spec.kind === 'strip') node.append(renderStrip());
  else if (spec.kind === 'event') node.append(renderEvent());
  else node.append(renderList(spec.items));
  if (spec.note) node.append(el('p', 'fig-note', spec.note));
  return node;
}
