export function renderProgressDots(container: HTMLElement, total: number, currentIndex: number): void {
  container.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    dot.className = i === currentIndex ? 'dot active' : 'dot';
    container.appendChild(dot);
  }
}
