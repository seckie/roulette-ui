## Context

The repository is empty apart from an OpenSpec scaffold, so this change also establishes the project's frontend toolchain. The feature is entirely client-side: a user types items into a form, clicks Start, and after ~5 s of wheel rotation a highlight animation emphasizes the randomly chosen segment. Because later capabilities (betting, history, persistence) will layer onto this, the initial design should keep state simple and the rendering layer straightforward to extend.

## Goals / Non-Goals

**Goals:**
- Deliver a single-page UI with an items text form, a visible rotating wheel, a Start button, and a result display.
- Make wheel segments fully data-driven from the parsed items list so item count and labels can change between spins without code changes.
- Keep the spin duration, easing, and final alignment deterministic given a chosen winner so the visual stop matches the logical result.
- Produce a uniformly random selection per spin using a cryptographically-backed PRNG (`crypto.getRandomValues`) to avoid bias.
- Establish a small, idiomatic frontend scaffold (one framework, one build tool) that later features can extend without rework.

**Non-Goals:**
- No persistence of items or spin history across reloads (in-memory only).
- No betting, scoring, or multi-user features.
- No backend, auth, or network calls.
- No mobile-native packaging; a responsive web page is sufficient.
- No internationalization beyond what the user types; UI chrome is English-only for now.

## Decisions

### Framework and build tooling — Vite + React + TypeScript
A single-page app with a small component tree (form, wheel, result) fits React well, and Vite gives fast dev loops with zero-config TypeScript. TypeScript catches label/segment-index mistakes that are easy to make in a wheel renderer.

Alternatives considered:
- **Vanilla JS + no build**: lightest, but we'll want component reuse as betting/history land, and the wheel animation state is easier to manage with React hooks than manual DOM mutation.
- **Svelte / Vue**: both fine; React chosen for team familiarity and the broadest ecosystem for any future UI libraries.
- **Next.js**: overkill — no SSR, routing, or server features needed.

### Wheel rendering — SVG
The wheel is a set of labeled circular sectors that must animate rotation and highlight one sector. SVG lets us describe each sector declaratively as a `<path>` plus a `<text>`, apply CSS transforms for rotation, and target a single `<g>` by index for the highlight.

Alternatives considered:
- **Canvas**: more performant for hundreds of segments, but requires manual hit/label math and per-frame redraw for animation; we expect typical item counts in the single digits to low tens.
- **CSS `conic-gradient` + absolutely positioned labels**: slick for coloring but awkward to highlight a single wedge and to align labels along radii.

### Spin animation — CSS transform with cubic-bezier ease-out, duration 5 s
On Start, compute the winning index, compute the target rotation angle (multiple full turns + offset so the winner lands under the pointer), then set a single CSS `transform: rotate(...)` with `transition: transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)`. Listen for `transitionend` to kick off the highlight phase. This keeps the animation off the JS main thread and makes the stop position exact.

Alternatives considered:
- **requestAnimationFrame loop**: more control over easing curves, but unnecessary complexity for a fixed-duration ease-out.
- **Web Animations API**: nearly equivalent; CSS transitions are slightly simpler for a one-shot spin and easier to reset between spins.

### Randomness — `crypto.getRandomValues` with rejection sampling
Use `crypto.getRandomValues(new Uint32Array(1))` and reject values in the biased tail to get a uniform integer in `[0, n)`. This avoids the modulo-bias that `Math.floor(Math.random() * n)` can introduce and matches users' expectation that the roulette is fair.

Alternatives considered:
- **`Math.random()`**: fine statistically for this use, but `crypto.getRandomValues` costs us nothing extra and signals intent.

### Items form — textarea, one item per line
A `<textarea>` parsed by splitting on newlines and trimming whitespace is the most flexible and discoverable input method for arbitrary-length lists. Empty lines are dropped. If the resulting list is empty we substitute the defaults `["A","B","C","D"]`; if it contains exactly one item we block the spin with an inline error ("enter at least 2 items").

Alternatives considered:
- **Comma-separated single input**: less visually scannable for long lists and makes labels that contain commas awkward.
- **Dynamic list of `<input>` rows with +/- buttons**: richer UX but significant extra code for minimal gain at this stage.

### Input sanitization — text-only rendering via React + explicit normalization
All item labels flow through a single `sanitizeItem(raw: string): string` function before any state stores them. Sanitization steps, in order:
1. Trim leading/trailing whitespace.
2. Strip C0/C1 control characters (U+0000–U+001F except `\t`/`\n`, and U+007F) and zero-width characters (U+200B, U+200C, U+200D, U+FEFF).
3. Collapse internal whitespace runs to a single ASCII space.
4. Truncate to 64 Unicode code points (using `Array.from(str)` for correct handling of surrogate pairs), appending `…` if truncation occurred.

After sanitization we deduplicate by sanitized value while preserving input order.

For rendering, we rely on React's default text-node escaping: labels are placed inside `<text>` children and result `<span>` children, never into `dangerouslySetInnerHTML`, `innerHTML`, or any `href`/`src`/`style`/event-handler attribute. This reduces HTML-injection to the browser's text-node safety, which covers the `<script>` / `<img onerror>` style payloads called out in the spec.

Alternatives considered:
- **DOMPurify**: unnecessary dependency — we are never interpreting user input as HTML; text-node rendering plus the normalization above is sufficient and avoids shipping a sanitizer for markup we never emit.
- **Client-side allowlist of characters**: would reject legitimate Unicode labels (emoji, CJK, etc.); per-class stripping is more permissive without opening an injection vector.

### Highlight animation — CSS keyframe pulse on the winning sector + result text reveal
When the rotation transition ends, add a `highlight` class to the winning `<g>` that runs an 800–1200 ms keyframe animation (scale 1 → 1.06 → 1 combined with fill brightness / outer glow via `filter: drop-shadow`) and fade the result label into the result area. After the keyframes finish, re-enable the Start button and the items form.

### State model — single React reducer with phases
Model the UI as a small state machine with phases `idle → spinning → highlighting → idle`. A reducer rather than ad-hoc `useState` flags prevents impossible states like "spinning while form editable" and gives one obvious place to add later phases (e.g., `placing-bet`).

## Risks / Trade-offs

- [Long item lists produce unreadable segments] → Soft cap UX: keep the input itself unlimited but warn (not block) when items > 24; labels rotate along the radius and truncate with an ellipsis past a per-segment length derived from segment angle.
- [CSS transitions can be interrupted or glitch on tab-switch] → Ignore Start clicks while `phase !== 'idle'` and, on tab visibility change mid-spin, let the transition continue; if the browser pauses it, the `transitionend` handler still fires on resume and the logical result is unaffected.
- [Picking the winner before animating means the result is technically known for ~5 s in the DOM] → Acceptable: we only set the `transform` target, not any visible "winner" marker, before the wheel stops. A curious user opening devtools could peek, but this is a casual decision helper, not a gambling system.
- [Default fallback could mask genuine user intent to spin with one item] → Only empty/whitespace input triggers the defaults; a single non-empty item is treated as an error, not as "add three defaults to fill out the wheel".
- [Accessibility of a spinning visual] → Provide a `prefers-reduced-motion` path that shortens the rotation to ~500 ms and replaces the highlight pulse with a static outline plus result text, so the outcome remains accessible without motion.
- [Sanitization rules may silently drop what a user intended to type (e.g., an item that is only zero-width characters collapses to empty)] → After sanitization we re-apply the "≥ 2 items" check and the empty-list default; items that reduce to empty strings are dropped silently but the final list is validated, so the user never spins on an invisible segment.
