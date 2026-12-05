import { describe, it, expect } from 'vitest';
import { startApp } from './app';
import { loadIndexBody } from './test/index-fixture';

describe('startApp', () => {
  it('wires the real page: clicking next advances the diagram and status', () => {
    const root = loadIndexBody();
    startApp(root);
    root.querySelector<HTMLButtonElement>('#next-btn')!.click();
    expect(root.querySelector('#status')!.textContent).toContain('Step1 / 10');
    expect(root.querySelectorAll('#diagram .seq__row')).toHaveLength(2);
  });
});
