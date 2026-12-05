import { describe, it, expect } from 'vitest';
import { startApp } from './app';
import { loadIndexBody } from './test/index-fixture';
import { STEPS } from './domain/steps';

describe('startApp', () => {
  it('wires the real page: clicking next advances the diagram and status', () => {
    const root = loadIndexBody();
    startApp(root);
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    expect(root.querySelector('#status')!.textContent).toContain('Step1 / Step10');
    expect(root.querySelectorAll('#diagram .seq__row')).toHaveLength(2);
  });

  it('jumps to a step when a rendered progress dot is clicked', () => {
    const root = loadIndexBody();
    startApp(root);
    root.querySelectorAll<HTMLButtonElement>('#dots button')[4].click();
    expect(root.querySelector('#status')!.textContent).toContain('Step4 /');
  });
});

describe('index.html', () => {
  const root = () => loadIndexBody();

  it('states the real number of steps and of Step6 sub-steps', () => {
    const top = new Set(STEPS.map((s) => s.id.split('-')[1])).size;
    const subs = STEPS.filter((s) => s.id.startsWith('step-6-')).length;
    const intro = root().querySelector('.intro')!.textContent!;
    expect(intro).toContain(`Step0〜Step${top - 2} の${top - 1}の手順`);
    expect(intro).toContain(`Step6-1〜Step6-${subs}`);
  });

  it('keeps the controls above the diagram so they do not drift as rows accumulate', () => {
    const controls = root().querySelector('.controls')!;
    expect(controls.compareDocumentPosition(document.querySelector('#diagram')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('wraps only the stage and panel in the 2-column workspace so the sticky panel stays inside it', () => {
    const workspace = root().querySelector('.workspace')!;
    expect([...workspace.children].map((c) => c.className)).toEqual(['stage', 'panel']);
  });
});
