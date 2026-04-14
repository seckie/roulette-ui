import { useEffect, useReducer, useRef, useState } from "react";
import { Wheel } from "./Wheel";
import { DEFAULT_ITEMS, parseItems, prepareItems, sanitizeItem } from "./items";
import { uniformIndex } from "./random";

const SPIN_MS = 5000;
const SPIN_MS_REDUCED = 500;
const BASE_TURNS = 6;

type Phase = "idle" | "spinning" | "highlighting";

type State = {
  phase: Phase;
  items: string[];
  rotationDeg: number;
  winnerIndex: number | null;
  transitionMs: number;
};

type Action =
  | { type: "START"; items: string[]; winnerIndex: number; rotationDeg: number; transitionMs: number }
  | { type: "STOP" }
  | { type: "HIGHLIGHT_DONE" };

const INITIAL_STATE: State = {
  phase: "idle",
  items: [...DEFAULT_ITEMS],
  rotationDeg: 0,
  winnerIndex: null,
  transitionMs: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "START":
      if (state.phase !== "idle") return state;
      return {
        phase: "spinning",
        items: action.items,
        rotationDeg: action.rotationDeg,
        winnerIndex: action.winnerIndex,
        transitionMs: action.transitionMs,
      };
    case "STOP":
      if (state.phase !== "spinning") return state;
      return { ...state, phase: "highlighting" };
    case "HIGHLIGHT_DONE":
      if (state.phase !== "highlighting") return state;
      return { ...state, phase: "idle" };
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

export function App() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [rawInput, setRawInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const rotationRef = useRef(0);

  const isBusy = state.phase !== "idle";

  const previewItems = (() => {
    const parsed = parseItems(rawInput);
    if (parsed.length === 0) return [...DEFAULT_ITEMS];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const line of parsed) {
      const s = sanitizeItem(line);
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  })();

  const displayItems = isBusy ? state.items : previewItems.length > 0 ? previewItems : [...DEFAULT_ITEMS];

  function handleStart() {
    if (state.phase !== "idle") return;
    const parsed = parseItems(rawInput);
    const hasRealInput = parsed.length > 0;
    if (hasRealInput) {
      const items = prepareItems(rawInput);
      if (items.length < 2) {
        setError("Please enter at least 2 items.");
        return;
      }
      beginSpin(items);
    } else {
      beginSpin(prepareItems(""));
    }
  }

  function beginSpin(items: string[]) {
    setError(null);
    const n = items.length;
    const winner = uniformIndex(n);
    const segment = 360 / n;
    const currentMod = ((rotationRef.current % 360) + 360) % 360;
    const targetPointer = 360 - (winner * segment + segment / 2);
    const delta = ((targetPointer - currentMod) % 360 + 360) % 360;
    const transitionMs = reducedMotion ? SPIN_MS_REDUCED : SPIN_MS;
    const finalRotation = rotationRef.current + BASE_TURNS * 360 + delta;
    rotationRef.current = finalRotation;
    dispatch({
      type: "START",
      items,
      winnerIndex: winner,
      rotationDeg: finalRotation,
      transitionMs,
    });
  }

  const winnerLabel =
    state.winnerIndex !== null && state.phase !== "idle"
      ? state.items[state.winnerIndex]
      : null;

  return (
    <main className="app">
      <h1>Roulette</h1>

      <section className="controls">
        <label htmlFor="items" className="items-label">
          Items (one per line)
        </label>
        <textarea
          id="items"
          className="items-input"
          rows={6}
          placeholder={"A\nB\nC\nD"}
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (error) setError(null);
          }}
          disabled={isBusy}
          aria-describedby={error ? "items-error" : undefined}
        />
        {error && (
          <p id="items-error" className="error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          className="start-button"
          onClick={handleStart}
          disabled={isBusy}
          aria-label={isBusy ? "Spin in progress" : "Start the roulette spin"}
        >
          {isBusy ? "Spinning…" : "Start"}
        </button>
      </section>

      <section className="wheel-area">
        <Wheel
          items={displayItems}
          rotationDeg={state.rotationDeg}
          highlightIndex={state.phase === "highlighting" ? state.winnerIndex : null}
          transitionMs={state.phase === "spinning" ? state.transitionMs : 0}
          onTransitionEnd={() => dispatch({ type: "STOP" })}
          onHighlightEnd={() => dispatch({ type: "HIGHLIGHT_DONE" })}
          reducedMotion={reducedMotion}
        />
      </section>

      <section className="result" aria-live="polite">
        {winnerLabel && state.phase === "highlighting" && (
          <p className="result-label">Winner: {winnerLabel}</p>
        )}
      </section>
    </main>
  );
}
