export type PlayerStatus = 'atStart' | 'inProgress' | 'atEnd';

export type PlayerListener = (index: number, status: PlayerStatus) => void;

export class SequencePlayer {
  #totalSteps: number;
  #currentIndex = 0;
  #listeners = new Set<PlayerListener>();

  constructor(totalSteps: number) {
    this.#totalSteps = totalSteps;
  }

  get totalSteps(): number {
    return this.#totalSteps;
  }

  get currentIndex(): number {
    return this.#currentIndex;
  }

  get status(): PlayerStatus {
    const lastIndex = this.#totalSteps - 1;
    if (this.#currentIndex >= lastIndex) return 'atEnd';
    if (this.#currentIndex <= 0) return 'atStart';
    return 'inProgress';
  }

  next(): void {
    this.goTo(this.#currentIndex + 1);
  }

  prev(): void {
    this.goTo(this.#currentIndex - 1);
  }

  goTo(index: number): void {
    if (index < 0 || index > this.#totalSteps - 1) return;
    if (index === this.#currentIndex) return;
    this.#currentIndex = index;
    for (const listener of this.#listeners) {
      listener(this.#currentIndex, this.status);
    }
  }

  subscribe(listener: PlayerListener): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }
}
