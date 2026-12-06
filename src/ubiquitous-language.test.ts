import { describe, it, expect } from 'vitest';
import glossary from '../docs/ubiquitous-language.md?raw';
import { startApp } from './app';
import { loadIndexBody } from './test/index-fixture';
import { STEPS } from './domain/steps';
import { startSignatures } from './signatures/app';
import signaturesHtml from '../signatures.html?raw';

// The last column of every glossary table row lists the wordings the site must not use.
const banned = glossary
  .split('\n')
  .filter((line) => line.startsWith('|') && !line.startsWith('|---'))
  .flatMap((line) => [...(line.split('|').at(-2) ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]));

// Every word a reader can see: the page on each step, with recorded event data (<pre>) left out.
function pageTexts(): string[] {
  const root = loadIndexBody();
  startApp(root);
  return STEPS.map(() => {
    const page = root.cloneNode(true) as HTMLElement;
    page.querySelectorAll('pre').forEach((pre) => pre.remove());
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    return page.textContent!;
  });
}

// The signatures page, slide by slide (the figures included).
function signatureTexts(): string[] {
  document.body.innerHTML = new DOMParser().parseFromString(signaturesHtml, 'text/html').body.innerHTML;
  startSignatures(document.body);
  const next = document.querySelector<HTMLButtonElement>('#next-btn')!;
  const texts = [document.body.textContent!];
  while (!next.disabled) {
    next.click();
    texts.push(document.body.textContent!);
  }
  return texts;
}

describe('ubiquitous language (docs/ubiquitous-language.md)', () => {
  const texts = [...pageTexts(), ...signatureTexts()];

  it('lists the wordings to avoid', () => {
    expect(banned).toContain('支払う側');
    expect(banned).toContain('チャンネル');
    expect(banned).toContain('ナンス');
  });

  it.each(banned)('never shows "%s" on any step', (word) => {
    for (const text of texts) expect(text).not.toContain(word);
  });
});
