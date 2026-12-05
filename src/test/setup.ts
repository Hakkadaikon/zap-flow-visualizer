// jsdom has no layout engine and omits scrollIntoView, which every target browser provides.
Element.prototype.scrollIntoView ??= () => {};
