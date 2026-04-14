# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Vite dev server (http://localhost:5173)
npm run build      # tsc -b && vite build — type-check then build to dist/
npm run preview    # serve the production build locally
npx tsc -b         # type-check only (no build)
```

There is no test runner, linter, or formatter configured yet. Manual verification scenarios for each spec live in the archived change under `openspec/changes/archive/<date>-<change>/tasks.md` § 7.

## Architecture

Single-page Vite + React 18 + TypeScript app. Client-only — no backend, no persistence, no routing. Strict TS (`noUnusedLocals`/`noUnusedParameters`), `react-jsx`, bundler module resolution.

The app is one screen split across three concerns that talk through a small reducer:

- **`src/items.ts`** — pure input pipeline: `parseItems` (split/trim), `sanitizeItem` (strip C0/C1 + zero-width chars, collapse whitespace, truncate to 64 code points with `…`), and `prepareItems` which wires them together, dedupes sanitized labels, and substitutes `DEFAULT_ITEMS = ["A","B","C","D"]` when the result is empty. All user input that reaches the DOM MUST go through `prepareItems` (or `sanitizeItem` for live previews).
- **`src/random.ts`** — `uniformIndex(n)` uses `crypto.getRandomValues` with rejection sampling to avoid modulo bias. This is the only randomness source; do not replace with `Math.random()`.
- **`src/App.tsx`** — owns the state machine with phases `idle → spinning → highlighting → idle` via `useReducer`. On Start it picks the winner, computes the final rotation as `currentRotation + BASE_TURNS*360 + deltaToAlignWinnerUnderPointer`, and hands off to the wheel. The reducer ignores `START` unless phase is `idle`, so clicks during spin/highlight are no-ops. `usePrefersReducedMotion()` swaps the 5 s spin for ~500 ms when the user prefers reduced motion.
- **`src/Wheel.tsx`** — stateless SVG renderer. Equal-angle sectors as `<path>` elements inside a single rotating `<g>`; the spin is a CSS `transition: transform 5s cubic-bezier(...)` driven by the `rotationDeg` prop. `onTransitionEnd` (filtered to `propertyName === "transform"`) dispatches `STOP`; the winning sector then runs a keyframe pulse animation whose `onAnimationEnd` dispatches `HIGHLIGHT_DONE`. Labels are rendered as SVG `<text>` children only — never `dangerouslySetInnerHTML` or user input in `href`/`src`/`style`/event attributes.

Key invariant: the winner is chosen *before* the spin and the rotation angle is computed to land that winner under the top pointer. `rotationDeg` monotonically increases (stored in a `useRef`) so successive spins keep rotating in the same direction without visual snap-back.

## OpenSpec workflow

This repo uses [openspec](https://www.npmjs.com/package/openspec) (schema: `spec-driven`). Main specs live at `openspec/specs/<capability>/spec.md`. In-flight proposals live under `openspec/changes/<name>/` with `proposal.md`, `design.md`, `specs/<capability>/spec.md` (delta), and `tasks.md`. Completed changes are moved to `openspec/changes/archive/YYYY-MM-DD-<name>/` and their delta spec promoted into `openspec/specs/`.

Slash commands drive the lifecycle: `/opsx:propose` scaffolds a change, `/opsx:apply` implements tasks, `/opsx:archive` moves the change and syncs specs. When adding or changing behavior, update the relevant spec first (either the main spec directly or via a new change proposal) — spec requirements use `SHALL`/`MUST` and `#### Scenario:` blocks with exactly four hashtags.
