# roulette-ui

A browser-based roulette wheel whose segments are driven by user-entered items. Type any items into the textarea, click **Start**, and after a ~5-second spin the selected item is highlighted. If the form is left empty, the wheel falls back to four default items: `A`, `B`, `C`, `D`.

## How to run

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically http://localhost:5173).

### Production build

```bash
npm run build
npm run preview
```
