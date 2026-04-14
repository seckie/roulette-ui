## 1. Project scaffold

- [ ] 1.1 Initialize a Vite + React + TypeScript project at the repo root (package.json, vite.config.ts, tsconfig.json, index.html, src/main.tsx, src/App.tsx)
- [ ] 1.2 Add a basic `npm run dev` / `npm run build` workflow and confirm a blank App renders in the browser
- [ ] 1.3 Commit `.gitignore` entries for `node_modules/` and `dist/` (extend the existing `.gitignore`)

## 2. Items form and input parsing

- [ ] 2.1 Add a controlled `<textarea>` for items with a short helper ("one item per line") and a Start button next to it
- [ ] 2.2 Implement `parseItems(raw: string): string[]` that splits on newlines, trims, drops empty lines, preserves order
- [ ] 2.3 Implement `sanitizeItem(raw: string): string`: trim, strip C0/C1 control chars (except `\t`/`\n`) and zero-width chars (U+200B/200C/200D/FEFF), collapse internal whitespace, truncate to 64 code points with `…` on truncation
- [ ] 2.4 Pipe every parsed line through `sanitizeItem`, drop results that reduce to empty, and deduplicate by sanitized value preserving order
- [ ] 2.5 Apply defaults: if the sanitized list is empty (including whitespace-only input), substitute `["A","B","C","D"]`
- [ ] 2.6 Block spin and show an inline error when exactly one non-empty item is present ("enter at least 2 items")
- [ ] 2.7 Render item labels only as React text children (no `dangerouslySetInnerHTML`, no user input in `href`/`src`/`style`/event attributes)
- [ ] 2.8 Disable the textarea while a spin is in progress or the highlight is playing

## 3. Wheel rendering

- [ ] 3.1 Create a `<Wheel items={string[]} rotationDeg={number} highlightIndex={number|null} />` SVG component
- [ ] 3.2 Compute equal-angle sectors and render each as an SVG `<path>` inside a rotating `<g>`
- [ ] 3.3 Render each item's label along the radius of its sector; truncate with ellipsis based on sector angle
- [ ] 3.4 Alternate/assign distinct sector fill colors derived from a small palette (stable per index)
- [ ] 3.5 Draw a fixed pointer/marker at the top of the wheel outside the rotating group

## 4. Spin state machine

- [ ] 4.1 Implement a reducer with phases `idle | spinning | highlighting` and actions `START`, `STOP`, `HIGHLIGHT_DONE`
- [ ] 4.2 On `START`: freeze items, pick the winner via `crypto.getRandomValues` with rejection sampling for uniformity
- [ ] 4.3 Compute target rotation: `baseTurns * 360 + offsetForWinner(index, n)` so the winner lands under the pointer
- [ ] 4.4 Apply `transform: rotate(...)` with `transition: transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)` on the rotating `<g>`
- [ ] 4.5 Listen for `transitionend` to dispatch `STOP`; verify stop time falls within 4.5–5.5 s of Start
- [ ] 4.6 Ignore Start clicks when phase is not `idle`

## 5. Highlight and result

- [ ] 5.1 Add a `highlight` CSS class with keyframes (scale pulse 1 → 1.06 → 1 plus `drop-shadow` glow) lasting ~1000 ms
- [ ] 5.2 On `STOP`, apply `highlight` to the winning sector and fade the winner's label into a dedicated result area
- [ ] 5.3 Listen for `animationend` on the highlight to dispatch `HIGHLIGHT_DONE`, ensuring total highlight ≥ 800 ms
- [ ] 5.4 On `HIGHLIGHT_DONE`: re-enable the Start button and the items textarea

## 6. Accessibility and reduced motion

- [ ] 6.1 Detect `prefers-reduced-motion: reduce`; shorten rotation to ~500 ms and replace the pulse with a static outline
- [ ] 6.2 Give the Start button a descriptive `aria-label` that reflects its current disabled/enabled state
- [ ] 6.3 Announce the result text via an `aria-live="polite"` region so screen readers hear the winner

## 7. Verification

- [ ] 7.1 Manual test: empty form → spinning renders A/B/C/D; result is one of them
- [ ] 7.2 Manual test: whitespace-only form → same default behavior as empty
- [ ] 7.3 Manual test: one-item input → spin blocked with inline error
- [ ] 7.4 Manual test: 3, 8, and 20 custom items → segments render correctly; labels truncate as sectors shrink
- [ ] 7.5 Manual test: time a spin from click to stop — between 4.5 and 5.5 seconds
- [ ] 7.6 Manual test: repeated spins (≥ 20) across a 4-item wheel produce each item at least once (rough uniformity check)
- [ ] 7.7 Manual test: clicking Start mid-spin has no effect; form is disabled during spin + highlight
- [ ] 7.8 Manual test: with `prefers-reduced-motion` enabled (devtools), spin is short and no pulse plays, but the result still renders
- [ ] 7.9 Manual test: entering `<script>alert(1)</script>` and `<img src=x onerror=alert(1)>` as items renders them as inert text on the wheel and in the result area, with no alert firing and no broken layout
- [ ] 7.10 Manual test: an item containing zero-width or control characters is rendered as its visible characters only; an item consisting solely of such characters is dropped
- [ ] 7.11 Manual test: an item longer than 64 code points is truncated with a trailing `…`; duplicates that sanitize to the same value appear only once on the wheel
