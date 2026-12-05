import type { StepDefinition } from '../domain/steps';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function requireElement<T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`Required element not found: ${selector}`);
  return node;
}

// The number comes from the id ('step-6-1' → 'Step6-1'), keeping the source Gist's numbering for sub-steps.
export const stepLabel = (step: Pick<StepDefinition, 'id'>) => `Step${step.id.replace(/^step-/, '')}`;

// Visual-only glyph (emoji, badge); the same information is given in text elsewhere.
export function decorative(className: string, text: string): HTMLSpanElement {
  const node = el('span', className, text);
  node.setAttribute('aria-hidden', 'true');
  return node;
}
