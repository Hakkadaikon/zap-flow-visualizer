import html from '../../index.html?raw';

// Loads the real index.html body so tests break if markup ids drift from the code.
export function loadIndexBody(): HTMLElement {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.body.innerHTML = parsed.body.innerHTML;
  return document.body;
}
