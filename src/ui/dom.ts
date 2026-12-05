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

export const stepLabel = (index: number) => `Step${index}`;

// Visual-only glyph (emoji, badge); the same information is given in text elsewhere.
export function decorative(className: string, text: string): HTMLSpanElement {
  const node = el('span', className, text);
  node.setAttribute('aria-hidden', 'true');
  return node;
}
