import { useSyncExternalStore } from "react";

export interface CrashState {
  phase: "betting" | "running";
  multiplier: number;
  countdown: number;
  samples: number[];
  history: number[];
}

let state: CrashState = {
  phase: "betting",
  multiplier: 1,
  countdown: 10,
  samples: [1],
  history: [1.67, 2.6, 1.1, 2.33, 2.6, 3.9, 1.9, 2.3, 1.06, 1.14, 1.59, 1.83],
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const set = (patch: Partial<CrashState>) => {
  state = { ...state, ...patch };
  emit();
};

let crashAt = 1.6;

const startRound = () => {
  crashAt = Number((1 + Math.pow(Math.random(), 2.3) * 4).toFixed(2));
  set({ phase: "running", multiplier: 1, samples: [1], countdown: 0 });
};

let started = false;
const startTimers = () => {
  if (started || typeof window === "undefined") return;
  started = true;

  window.setInterval(() => {
    if (state.phase !== "running") return;
    const next = Number(
      (state.multiplier + 0.018 + state.multiplier * 0.007).toFixed(2)
    );
    if (next >= crashAt) {
      set({
        phase: "betting",
        multiplier: crashAt,
        countdown: 10,
        history: [crashAt, ...state.history].slice(0, 20),
      });
    } else {
      set({ multiplier: next, samples: [...state.samples, next] });
    }
  }, 120);

  window.setInterval(() => {
    if (state.phase !== "betting") return;
    if (state.countdown <= 1) {
      startRound();
    } else {
      set({ countdown: state.countdown - 1 });
    }
  }, 1000);
};

startTimers();

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSnapshot = () => state;

export const useCrashGame = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
