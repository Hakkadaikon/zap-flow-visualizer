// The slide sentences live in docs/signatures/script.md so the reviewed script is the page's only copy.
export type Slide = { id: string; text: string };
export type Chapter = { title: string; slides: Slide[] };

export const textWidth = (text: string) => [...text].reduce((sum, c) => sum + (c.charCodeAt(0) < 128 ? 0.5 : 1), 0);

export function parseScript(markdown: string): Chapter[] {
  const chapters: Chapter[] = [];
  for (const line of markdown.split('\n')) {
    const chapter = /^### \d+\. (.+)$/.exec(line);
    if (chapter) chapters.push({ title: chapter[1], slides: [] });
    const slide = /^- `([\w-]+)` ― (.+)$/.exec(line);
    if (slide) chapters.at(-1)!.slides.push({ id: slide[1], text: slide[2] });
  }
  return chapters;
}
