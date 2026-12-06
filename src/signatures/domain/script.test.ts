import { describe, it, expect } from 'vitest';
import script from '../../../docs/signatures/script.md?raw';
import { parseScript, textWidth } from './script';

describe('parseScript', () => {
  it('reads chapters and slides from the "### n. title" and "- `id` ― text" lines', () => {
    const md = '# t\n\n## スライド\n\n### 1. はじめに\n\n- `a-1` ― 一つ目です。\n  - 図: x\n- `a-2` ― 二つ目です。\n\n### 2. 次\n\n- `b-1` ― 三つ目です。\n';
    expect(parseScript(md)).toEqual([
      { title: 'はじめに', slides: [{ id: 'a-1', text: '一つ目です。' }, { id: 'a-2', text: '二つ目です。' }] },
      { title: '次', slides: [{ id: 'b-1', text: '三つ目です。' }] },
    ]);
  });

  it('counts half-width characters as half', () => {
    expect(textWidth('ab漢字')).toBe(3);
  });
});

describe('docs/signatures/script.md', () => {
  const chapters = parseScript(script);
  const slides = chapters.flatMap((c) => c.slides);

  it('has 13 chapters and unique slide ids', () => {
    expect(chapters).toHaveLength(13);
    expect(new Set(slides.map((s) => s.id)).size).toBe(slides.length);
  });

  // The user's rule: one sentence per slide, two lines at most.
  it.each(slides.map((s) => [s.id, s.text]))('%s is one sentence of at most 44 characters', (_, text) => {
    expect(textWidth(text)).toBeLessThanOrEqual(44);
    expect(text.endsWith('。')).toBe(true);
    expect(text.slice(0, -1)).not.toMatch(/。/);
  });
});
