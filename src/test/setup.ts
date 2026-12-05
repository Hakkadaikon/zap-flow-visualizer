// jsdom has no layout engine and omits scrollIntoView and ResizeObserver, which every target browser provides.
Element.prototype.scrollIntoView ??= () => {};
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
