## Why

The repository is currently empty of any application code and needs a first, playable feature. A configurable roulette UI delivers the core user-facing experience: users supply their own choices, spin, and see a fair random pick — useful on its own (decision helper) and the foundation later features (bets, history) will build on.

## What Changes

- Introduce a web-based roulette UI with a wheel whose segments come from user-supplied items.
- Provide a text-field form where the user enters any number of items (one per line or comma-separated) that populate the wheel.
- When the form is empty on spin, the wheel falls back to four default items: `A`, `B`, `C`, `D`.
- Add a `Start` button that triggers a wheel rotation lasting roughly 5 seconds before automatically easing to a stop.
- After the wheel stops, play a highlight animation on the selected segment that clearly draws the user's attention (e.g., pulsing, zoom, or glow).
- Render the selected item's label after the highlight completes.

## Capabilities

### New Capabilities
- `roulette-game-ui`: User-configurable wheel items, spin control with ~5s auto-stop, selection, and post-stop highlight animation.

### Modified Capabilities
<!-- None: no existing specs in this repo. -->

## Impact

- Adds a new frontend scaffold (package manifest, build config, HTML entry, source tree) to the currently empty repo.
- Introduces a dependency on a frontend framework/build tool (to be selected in design.md).
- No backend, persistence, or account systems are affected; this change is strictly client-side and ephemeral.
- Sets UI conventions (component layout, styling approach, randomness source, animation style) that later capabilities (betting, history, persistence) will extend.
