# zap-flow-visualizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static site (Vite + TypeScript + CSS, pnpm) that visualizes NIP-57 Lightning Zap flow as a manually-stepped sequence diagram (Step0–Step10) for web engineers unfamiliar with Nostr/Bitcoin, and deploy it to GitHub Pages at `https://hakkadaikon.github.io/zap-flow-visualizer/`.

**Architecture:** Three layers: `domain` (pure data — actors, step definitions, term glossary), `application` (`SequencePlayer` state machine with no DOM dependency), `ui` (DOM rendering that observes the player and renders lanes/arrows/payload panel/progress dots). No framework; vanilla TypeScript + DOM APIs.

**Tech Stack:** Vite, TypeScript, CSS, pnpm, Vitest, GitHub Actions (Pages deploy).

**Spec:** `docs/superpowers/specs/2026-12-06-zap-flow-visualizer-design.md`

## Global Constraints

- Package manager is pnpm; `pnpm-lock.yaml` must be committed.
- `.npmrc` sets `engine-strict=true` and `auto-install-peers=false`.
- CI runs `pnpm audit --audit-level=high` as a gate (non-zero exit fails the job).
- `package.json` includes a `pnpm.overrides` block (may start empty `{}`) as the designated place for future vulnerability pins.
- Vite `base` is `/zap-flow-visualizer/`.
- No framework (React, etc.) — vanilla TypeScript + DOM only.
- No network calls, no private keys, no live Zap sending — fixed scenario only, data sourced from the Step対応表 in the spec.
- `SequencePlayer` has no automatic/timed advancement — manual `next`/`prev`/`goTo` only.
- GitHub Actions deploy workflow uses minimal permissions: `contents: read`, `pages: write`, `id-token: write`, triggered on push to `main`.
- `termRefs` on a `StepDefinition` is an explicit list of `TermId`s — no automatic payload-key-to-term linking.

## Review Focus

- `SequencePlayer.goTo()`/`next()`/`prev()` called at or past the array boundaries (index < 0 or > last) must not throw and must clamp instead of wrapping — a careless `(index + 1) % length` would silently wrap to Step0 and confuse the "progress" feeling the UX goal depends on.
- A `StepDefinition` whose `termRefs` references a `TermId` not present in the glossary must be caught by a data-integrity test, not surface as `undefined` text in the rendered panel.
- The 11 Gist steps (Step0–Step10) must all be present, in order, with no gaps/duplicates in `order` — a data test must assert `steps.length === 11` and `order` values are `0..10` with no repeats, since this is the one thing the whole site is built to show correctly.
- Rendering the payload panel for a step with no `payload` (if any step lacks one) must not throw — must render an empty/omitted payload section gracefully.
- The final "summary" view (verification-failure table + cryptographic chain diagram) must only appear after reaching the last step (`atEnd`), not be reachable or visible mid-sequence, since it depends on having seen the full chain first.

---

## Task 1: Project scaffold, pnpm security config, and CI skeleton

**Files:**
- Create: `package.json`
- Create: `.npmrc`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `.gitignore`
- Create: `index.html`
- Create: `src/main.ts` (placeholder `console.log('zap-flow-visualizer')`)
- Create: `.github/workflows/deploy.yml`
- Create: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: nothing (first task).
- Produces: a working `pnpm install`, `pnpm build`, `pnpm test`, `pnpm audit` toolchain that every later task builds on. `vite.config.ts` exports `base: '/zap-flow-visualizer/'`.

- [ ] **Step 1: Scaffold the Vite vanilla-TS project**

Run: `pnpm create vite@latest . -- --template vanilla-ts` is interactive and will complain the dir is non-empty (it has `docs/`); instead create the files by hand per the list above, modeled on the `vanilla-ts` template's default output (`index.html`, `src/main.ts`, `src/style.css`, `tsconfig.json`).

- [ ] **Step 2: Write `package.json`**

Include: `"name": "zap-flow-visualizer"`, `"private": true`, `"type": "module"`, scripts `dev`, `build` (`tsc && vite build`), `preview`, `test` (`vitest run`), `test:watch` (`vitest`), devDependencies `vite`, `typescript`, `vitest`, `jsdom`, `@vitest/coverage-v8` at their current latest versions (`pnpm add -D <pkg>` to resolve exact versions — do not hand-pick version numbers). Add a top-level `"pnpm": { "overrides": {} }` block.

- [ ] **Step 3: Write `.npmrc`**

```
engine-strict=true
auto-install-peers=false
```

- [ ] **Step 4: Write `vite.config.ts`**

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/zap-flow-visualizer/',
  test: {
    environment: 'jsdom',
  },
});
```

(Exact `test` config shape depends on the installed Vitest/Vite version's recommended integration — follow its docs; the required value is `base: '/zap-flow-visualizer/'` and `environment: 'jsdom'`.)

- [ ] **Step 5: Install dependencies and verify toolchain**

Run: `pnpm install`
Expected: lockfile `pnpm-lock.yaml` created, no errors.

Run: `pnpm build`
Expected: succeeds, `dist/` produced.

- [ ] **Step 6: Write `.github/workflows/ci.yml`**

Triggered on `push` and `pull_request` to any branch. Steps: checkout, setup pnpm, setup node (use `node-version: 24`), `pnpm install --frozen-lockfile`, `pnpm audit --audit-level=high`, `pnpm test`, `pnpm build`.

- [ ] **Step 7: Write `.github/workflows/deploy.yml`**

Triggered on `push` to `main`. Permissions: `contents: read`, `pages: write`, `id-token: write`. Steps: checkout, setup pnpm, setup node, `pnpm install --frozen-lockfile`, `pnpm build`, upload `dist/` via `actions/upload-pages-artifact`, deploy via `actions/deploy-pages`.

- [ ] **Step 8: Commit**

```bash
git init
git add package.json .npmrc tsconfig.json vite.config.ts .gitignore index.html src/main.ts .github/workflows/deploy.yml .github/workflows/ci.yml pnpm-lock.yaml
git commit -m "chore: scaffold vite+ts project with pnpm security config and CI"
```

---

## Task 2: Domain layer — actors, terms glossary, step data

**Files:**
- Create: `src/domain/actors.ts`
- Create: `src/domain/terms.ts`
- Create: `src/domain/steps.ts`
- Test: `src/domain/steps.test.ts`

**Interfaces:**
- Consumes: nothing beyond the Step対応表 in the spec (`docs/superpowers/specs/2026-12-06-zap-flow-visualizer-design.md`).
- Produces:
  - `type ActorId = 'sender' | 'wos' | 'relays'` and `const ACTORS: Record<ActorId, { id: ActorId; label: string }>` from `actors.ts`.
  - `type TermId = string` and `const TERMS: Record<TermId, { label: string; explanation: string }>` from `terms.ts`.
  - `interface StepDefinition { id: string; order: number; title: string; actorFrom: ActorId | 'system'; actorTo: ActorId | 'system'; plainSummary: string; payload?: unknown; termRefs?: TermId[] }` and `const STEPS: StepDefinition[]` (length 11, `order` 0..10) from `steps.ts`. Also exports `const SUMMARY: { verificationFailures: { check: string; meaning: string }[]; chainDiagramSteps: string[] }` holding the Step10 failure-pattern table content and the chain-diagram description, for the final summary view (Task 4).

- [ ] **Step 1: Write the failing data-integrity tests**

```ts
// src/domain/steps.test.ts
import { describe, it, expect } from 'vitest';
import { STEPS, SUMMARY } from './steps';
import { TERMS } from './terms';

describe('STEPS', () => {
  it('has exactly 11 steps (Step0 through Step10)', () => {
    expect(STEPS).toHaveLength(11);
  });

  it('has order values 0..10 with no gaps or duplicates', () => {
    const orders = STEPS.map((s) => s.order).sort((a, b) => a - b);
    expect(orders).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('has unique ids', () => {
    const ids = new Set(STEPS.map((s) => s.id));
    expect(ids.size).toBe(STEPS.length);
  });

  it('every termRef points to an existing glossary entry', () => {
    for (const step of STEPS) {
      for (const ref of step.termRefs ?? []) {
        expect(TERMS[ref], `missing term "${ref}" referenced by ${step.id}`).toBeDefined();
      }
    }
  });

  it('every step has a non-empty plain-language summary', () => {
    for (const step of STEPS) {
      expect(step.plainSummary.length).toBeGreaterThan(0);
    }
  });
});

describe('SUMMARY', () => {
  it('lists the known verification failure checks', () => {
    expect(SUMMARY.verificationFailures.length).toBeGreaterThanOrEqual(5);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/domain/steps.test.ts`
Expected: FAIL with "Cannot find module './steps'" (or similar).

- [ ] **Step 3: Implement `src/domain/actors.ts`**

Define `ActorId` as `'sender' | 'wos' | 'relays'` with labels: `sender` = "送金者クライアント", `wos` = "ウォレットサービス (WoS)", `relays` = "Nostr リレー群" (exact Japanese copy may be refined by the implementer; these three actor lanes are fixed per the spec's lane design).

- [ ] **Step 4: Implement `src/domain/terms.ts`**

Populate `TERMS` with entries for at minimum: `kind`, `nostr-event`, `lud16`, `lnurl-pay`, `bolt11`, `description-hash`, `zap-request`, `zap-receipt`, `relay`, `signature`. Each entry's `explanation` is written for a web engineer with no Nostr/Bitcoin background (plain language first, technical term second), sourced only from NIP-57 (`https://github.com/nostr-protocol/nips/blob/master/57.md`) and, where Lightning-specific, BOLT specs (`https://github.com/lightning/bolts`) — no blog/secondary sources.

- [ ] **Step 5: Implement `src/domain/steps.ts`**

Populate `STEPS` with the 11 entries per the Step対応表 in the spec (Step0 metadata fetch through Step10 verification-failure summary), each with `actorFrom`/`actorTo` matching the spec's description of who sends what to whom at that step, a `plainSummary` in the "what's happening in plain terms" voice the UX goal calls for, and `payload` populated with the real example JSON/request lines quoted in the Gist for steps that have one (Step2's kind:9734 event, Step3's callback GET request, Step5's BOLT11 response, Step7's kind:9735 event). Populate `SUMMARY.verificationFailures` with the 5 rows from the Gist's Step10 table (signature invalid / pubkey mismatch / kind:9734 signature invalid / description_hash mismatch / amount mismatch) and `SUMMARY.chainDiagramSteps` with a short ordered list of labels summarizing the cryptographic chain (9734 → hash/copy/bolt11 description_hash → 9735 → verification match).

- [ ] **Step 6: Run tests to verify they pass**

Run: `pnpm test src/domain/steps.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/domain
git commit -m "feat: add domain layer with actors, term glossary, and step data"
```

---

## Task 3: Application layer — SequencePlayer state machine

**Files:**
- Create: `src/application/sequence-player.ts`
- Test: `src/application/sequence-player.test.ts`

**Interfaces:**
- Consumes: `STEPS` from `src/domain/steps.ts` (only its `length`, via constructor parameter — the player is generic over step count, taking `totalSteps: number` and not importing domain data directly, so it stays independently testable).
- Produces:
  - `type PlayerStatus = 'atStart' | 'inProgress' | 'atEnd'`
  - `class SequencePlayer { constructor(totalSteps: number); get currentIndex(): number; get status(): PlayerStatus; next(): void; prev(): void; goTo(index: number): void; subscribe(listener: (index: number, status: PlayerStatus) => void): () => void }`
  - `subscribe` returns an unsubscribe function; `next`/`prev`/`goTo` notify all subscribers synchronously after any actual index change (no notification if the call was a clamped no-op, e.g. `next()` when already `atEnd`).

- [ ] **Step 1: Write the failing tests**

```ts
// src/application/sequence-player.test.ts
import { describe, it, expect, vi } from 'vitest';
import { SequencePlayer } from './sequence-player';

describe('SequencePlayer', () => {
  it('starts at index 0 with status atStart', () => {
    const player = new SequencePlayer(11);
    expect(player.currentIndex).toBe(0);
    expect(player.status).toBe('atStart');
  });

  it('advances with next() and reaches atEnd at the last index', () => {
    const player = new SequencePlayer(3);
    player.next();
    expect(player.currentIndex).toBe(1);
    expect(player.status).toBe('inProgress');
    player.next();
    expect(player.currentIndex).toBe(2);
    expect(player.status).toBe('atEnd');
  });

  it('clamps next() at the last index instead of wrapping', () => {
    const player = new SequencePlayer(2);
    player.next();
    player.next();
    player.next();
    expect(player.currentIndex).toBe(1);
    expect(player.status).toBe('atEnd');
  });

  it('clamps prev() at index 0 instead of going negative', () => {
    const player = new SequencePlayer(3);
    player.prev();
    expect(player.currentIndex).toBe(0);
    expect(player.status).toBe('atStart');
  });

  it('goTo() ignores out-of-range indices', () => {
    const player = new SequencePlayer(3);
    player.goTo(99);
    expect(player.currentIndex).toBe(0);
    player.goTo(-1);
    expect(player.currentIndex).toBe(0);
  });

  it('goTo() moves to a valid index and updates status', () => {
    const player = new SequencePlayer(3);
    player.goTo(2);
    expect(player.currentIndex).toBe(2);
    expect(player.status).toBe('atEnd');
  });

  it('notifies subscribers on a real change and not on a clamped no-op', () => {
    const player = new SequencePlayer(2);
    const listener = vi.fn();
    player.subscribe(listener);
    player.next();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(1, 'atEnd');
    player.next();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('unsubscribe stops further notifications', () => {
    const player = new SequencePlayer(3);
    const listener = vi.fn();
    const unsubscribe = player.subscribe(listener);
    unsubscribe();
    player.next();
    expect(listener).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/application/sequence-player.test.ts`
Expected: FAIL with "Cannot find module './sequence-player'".

- [ ] **Step 3: Implement `SequencePlayer` in `src/application/sequence-player.ts`**

Status derives from `currentIndex` vs `totalSteps - 1`: `0` → `atStart`, `totalSteps - 1` → `atEnd`, otherwise `inProgress` (if `totalSteps` is 1, index 0 is both atStart and atEnd — resolve by treating it as `atEnd` taking precedence, matching the "reached the end" semantics the Review Focus item depends on).

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test src/application/sequence-player.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/application
git commit -m "feat: add SequencePlayer state machine"
```

---

## Task 4: UI layer — lane view, message arrow, payload panel, progress dots, summary view

**Files:**
- Create: `src/ui/render/lane-view.ts`
- Create: `src/ui/render/message-arrow.ts`
- Create: `src/ui/render/payload-panel.ts`
- Create: `src/ui/render/progress-dots.ts`
- Create: `src/ui/render/summary-view.ts`
- Create: `src/ui/observer.ts`
- Test: `src/ui/render/lane-view.test.ts`
- Test: `src/ui/render/payload-panel.test.ts`
- Test: `src/ui/render/progress-dots.test.ts`
- Test: `src/ui/render/summary-view.test.ts`
- Test: `src/ui/observer.test.ts`

**Interfaces:**
- Consumes: `StepDefinition`, `ACTORS`, `TERMS`, `STEPS`, `SUMMARY` from `src/domain/*`; `SequencePlayer`, `PlayerStatus` from `src/application/sequence-player.ts`.
- Produces:
  - `function renderLaneView(container: HTMLElement, steps: StepDefinition[], currentIndex: number): void` — renders the 3 actor lanes and highlights the active step's arrow (delegates arrow drawing to `message-arrow.ts`'s `function renderMessageArrow(container: HTMLElement, step: StepDefinition): void`).
  - `function renderPayloadPanel(container: HTMLElement, step: StepDefinition): void` — renders `plainSummary`, the resolved `termRefs` (label + explanation from `TERMS`), and `payload` as pretty-printed JSON if present, or omits that section if `payload` is undefined.
  - `function renderProgressDots(container: HTMLElement, total: number, currentIndex: number): void`.
  - `function renderSummaryView(container: HTMLElement, summary: typeof SUMMARY): void` — renders the verification-failure table and chain-diagram steps; only ever called by `observer.ts` when status is `atEnd`.
  - `function initObserver(root: HTMLElement, player: SequencePlayer, steps: StepDefinition[], summary: typeof SUMMARY): () => void` — wires `player.subscribe` to call the four render functions above (summary view only rendered/visible when `player.status === 'atEnd'`, hidden otherwise), returns the unsubscribe function.

- [ ] **Step 1: Write the failing tests for `payload-panel.ts` (data-shape-sensitive, write first)**

```ts
// src/ui/render/payload-panel.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { renderPayloadPanel } from './payload-panel';
import type { StepDefinition } from '../../domain/steps';

describe('renderPayloadPanel', () => {
  let container: HTMLElement;
  beforeEach(() => {
    container = document.createElement('div');
  });

  it('renders the plain summary text', () => {
    const step: StepDefinition = { id: 's', order: 0, title: 't', actorFrom: 'sender', actorTo: 'wos', plainSummary: 'hello world' };
    renderPayloadPanel(container, step);
    expect(container.textContent).toContain('hello world');
  });

  it('renders payload JSON when present', () => {
    const step: StepDefinition = { id: 's', order: 0, title: 't', actorFrom: 'sender', actorTo: 'wos', plainSummary: 'x', payload: { amount: 10000 } };
    renderPayloadPanel(container, step);
    expect(container.textContent).toContain('10000');
  });

  it('does not throw and omits payload section when payload is absent', () => {
    const step: StepDefinition = { id: 's', order: 0, title: 't', actorFrom: 'sender', actorTo: 'wos', plainSummary: 'x' };
    expect(() => renderPayloadPanel(container, step)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/ui/render/payload-panel.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `renderPayloadPanel` in `src/ui/render/payload-panel.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test src/ui/render/payload-panel.test.ts`
Expected: PASS.

- [ ] **Step 5: Write, verify-fail, implement, verify-pass for `progress-dots.ts`**

Test asserts: `renderProgressDots(container, 11, 3)` produces 11 dot elements and the 4th (index 3) has an "active" marker (class or attribute — implementer's choice, but test must assert on something observable, e.g. `container.querySelectorAll('.dot.active')` has length 1 at the correct position).

- [ ] **Step 6: Write, verify-fail, implement, verify-pass for `message-arrow.ts`**

Test asserts: `renderMessageArrow(container, step)` with `actorFrom: 'sender', actorTo: 'wos'` produces an element whose text/attributes identify both actors (e.g. via `data-from`/`data-to` attributes or textContent containing both actor labels).

- [ ] **Step 7: Write, verify-fail, implement, verify-pass for `lane-view.ts`**

Test asserts: `renderLaneView(container, STEPS, 0)` produces exactly 3 lane elements (one per `ACTORS` entry) and calls through to render the arrow for the step at `currentIndex` (assert the arrow's from/to attributes match `STEPS[0]`).

- [ ] **Step 8: Write, verify-fail, implement, verify-pass for `summary-view.ts`**

Test asserts: `renderSummaryView(container, SUMMARY)` renders one row per `SUMMARY.verificationFailures` entry (assert row count matches) and includes each `chainDiagramSteps` label in the output.

- [ ] **Step 9: Write the failing tests for `observer.ts`**

```ts
// src/ui/observer.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { initObserver } from './observer';
import { SequencePlayer } from '../application/sequence-player';
import { STEPS, SUMMARY } from '../domain/steps';

describe('initObserver', () => {
  let root: HTMLElement;
  beforeEach(() => {
    root = document.createElement('div');
    root.innerHTML = `
      <div id="lanes"></div>
      <div id="payload"></div>
      <div id="dots"></div>
      <div id="summary"></div>
    `;
  });

  it('does not render the summary view before reaching the last step', () => {
    const player = new SequencePlayer(STEPS.length);
    initObserver(root, player, STEPS, SUMMARY);
    const summaryEl = root.querySelector('#summary') as HTMLElement;
    expect(summaryEl.hidden).toBe(true);
  });

  it('reveals the summary view only once the player reaches atEnd', () => {
    const player = new SequencePlayer(STEPS.length);
    initObserver(root, player, STEPS, SUMMARY);
    for (let i = 0; i < STEPS.length - 1; i++) player.next();
    const summaryEl = root.querySelector('#summary') as HTMLElement;
    expect(summaryEl.hidden).toBe(false);
  });

  it('unsubscribe stops DOM updates', () => {
    const player = new SequencePlayer(STEPS.length);
    const unsubscribe = initObserver(root, player, STEPS, SUMMARY);
    unsubscribe();
    const dotsBefore = (root.querySelector('#dots') as HTMLElement).innerHTML;
    player.next();
    expect((root.querySelector('#dots') as HTMLElement).innerHTML).toBe(dotsBefore);
  });
});
```

Root element is expected (by this task's own render functions and this test) to contain child elements with ids `lanes`, `payload`, `dots`, `summary` — `main.ts` (Task 5) is responsible for providing them in `index.html`/generated markup.

- [ ] **Step 10: Run tests to verify they fail**

Run: `pnpm test src/ui/observer.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 11: Implement `initObserver` in `src/ui/observer.ts`**

Subscribes to `player`; on each notification, calls `renderLaneView`, `renderPayloadPanel` (for `steps[currentIndex]`), `renderProgressDots`, and toggles `summary`'s `hidden` attribute based on `status === 'atEnd'`, calling `renderSummaryView` when revealing it. Also performs one initial render synchronously at call time (so the view is correct before any `next()`/`prev()` call), consistent with the first test expecting `#summary` to already be `hidden` right after `initObserver`.

- [ ] **Step 12: Run tests to verify they pass**

Run: `pnpm test src/ui/observer.test.ts`
Expected: PASS.

- [ ] **Step 13: Run the full test suite**

Run: `pnpm test`
Expected: all tests across Tasks 2–4 PASS.

- [ ] **Step 14: Commit**

```bash
git add src/ui
git commit -m "feat: add UI render layer and observer wiring"
```

---

## Task 5: Entry point, HTML structure, CSS, and manual wiring of next/prev controls

**Files:**
- Modify: `index.html`
- Modify: `src/main.ts`
- Create: `src/style.css`
- Delete/modify: any Vite template boilerplate left from Task 1 no longer needed.

**Interfaces:**
- Consumes: `initObserver` from `src/ui/observer.ts`; `SequencePlayer` from `src/application/sequence-player.ts`; `STEPS`, `SUMMARY` from `src/domain/steps.ts`.
- Produces: the runnable app — no further task depends on this one's exports (it's the leaf).

- [ ] **Step 1: Write `index.html`**

Include: a short intro section (site purpose, 1–2 sentences, written so the "what this does" lands in the first few seconds per the UX goal), containers with ids `lanes`, `payload`, `dots`, `summary` (`summary` starts with `hidden` attribute), and "次へ" (next) / "前へ" (prev) buttons with ids `next-btn` / `prev-btn`. Link `src/main.ts` as a module script.

- [ ] **Step 2: Write `src/main.ts`**

On `DOMContentLoaded` (or top-level, since Vite defers module scripts): construct `new SequencePlayer(STEPS.length)`, call `initObserver(document.body, player, STEPS, SUMMARY)`, bind `next-btn`/`prev-btn` click handlers to `player.next()`/`player.prev()`.

- [ ] **Step 3: Write `src/style.css`**

Lane layout (3 columns/rows for the actors), arrow animation (CSS transition on step change — e.g. a short slide/fade acknowledging the spec's "進んだ感" requirement), progress dots styling (active dot visually distinct), responsive basic layout. Link it from `index.html` or import in `main.ts`.

- [ ] **Step 4: Manual verification**

Run: `pnpm dev`
Expected: dev server starts; manually confirm in a browser that clicking "次へ"/"前へ" moves through all 11 steps, the payload panel updates, progress dots track position, and the summary view appears only after the last step. (This is a manual UI check per project convention — `pnpm test` does not cover visual/interactive confirmation.)

- [ ] **Step 5: Run full build and test suite**

Run: `pnpm build && pnpm test`
Expected: both succeed with no errors.

- [ ] **Step 6: Commit**

```bash
git add index.html src/main.ts src/style.css
git commit -m "feat: wire entry point, controls, and styling"
```

---

## Task 6: GitHub repository creation and Pages deployment verification

**Files:**
- None created; this task operates `gh` CLI and verifies the live deploy.

**Interfaces:**
- Consumes: the committed repository from Tasks 1–5.
- Produces: a public GitHub repository `zap-flow-visualizer` with GitHub Pages serving the built site.

- [ ] **Step 1: Confirm with the user before creating the public repository**

This is a hard-to-reverse, externally-visible action (publishing a new public repo under the user's account) — confirm the repo name (`zap-flow-visualizer`, already agreed) and that pushing now is wanted, before running any `gh repo create` or `git push`.

- [ ] **Step 2: Create the GitHub repository**

Run: `gh repo create zap-flow-visualizer --public --source=. --remote=origin`
Expected: repository created, `origin` remote added.

- [ ] **Step 3: Push the main branch**

Run: `git push -u origin main`
Expected: push succeeds.

- [ ] **Step 4: Enable GitHub Pages (Actions source)**

Run: `gh api repos/{owner}/zap-flow-visualizer/pages -X POST -f build_type=workflow` (or via `gh` Pages settings if the API call requires different syntax for the installed `gh` version — verify with `gh api repos/{owner}/zap-flow-visualizer/pages` after).
Expected: Pages enabled with `workflow` build type so `deploy.yml` can publish.

- [ ] **Step 5: Verify the deploy workflow runs and succeeds**

Run: `gh run list --workflow=deploy.yml --limit 1` then `gh run watch <run-id>` (or check status directly).
Expected: latest run status is `completed`/`success`.

- [ ] **Step 6: Verify the published site is reachable**

Fetch `https://hakkadaikon.github.io/zap-flow-visualizer/` and confirm it returns the built page (title, intro text present).

- [ ] **Step 7: Report the final URL to the user**

No commit for this task (no local file changes) — report completion and the live URL.

---

## Self-Review Notes

- **Spec coverage:** Step対応表 → Task 2 (steps.ts). StepDefinition type → Task 2. SequencePlayer spec (manual-only, 3 statuses, clamping) → Task 3. pnpm security (lockfile, `.npmrc`, audit gate, overrides) → Task 1. Deploy settings (base path, dist, Actions trigger) → Task 1 + Task 6. UI/UX goals (intro, progress feedback, plain-language-first) → Task 5. Summary view placement (end-of-flow, same page) → Task 4/5. TDD for domain/application/ui → Tasks 2–4. All spec sections are covered.
- **Review Focus coverage:** clamping → Task 3 tests. Missing `termRefs` entries → Task 2 test. 11-step integrity → Task 2 test. Payload-less rendering → Task 4 payload-panel test. Summary-view-only-at-end → Task 4 observer test + Task 5 manual check.
- **Type consistency checked:** `ActorId`, `TermId`, `StepDefinition`, `PlayerStatus`, `SequencePlayer` method names (`next`/`prev`/`goTo`/`subscribe`/`currentIndex`/`status`) are used identically across Tasks 2, 3, and 4.

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-06-zap-flow-visualizer.md`. Tasks 1–5 have straightforward, mostly-independent interfaces defined up front (domain → application → ui → entry point), and Task 6 is operational (repo/deploy) rather than code. A shipped mistake here is low-cost (a static demo site, not production infra), and the interfaces between tasks are fully pinned in this plan already.
