import { useSyncExternalStore } from "react";
import { addStars } from "./player";

export interface PvpParticipant {
  id: string;
  name: string;
  bet: number;
}

export interface PvpState {
  phase: "waiting" | "spinning";
  countdown: number;
  participants: PvpParticipant[];
  winner?: { name: string; amount: number };
}

const ROUND_SECONDS = 15;

let state: PvpState = {
  phase: "waiting",
  countdown: ROUND_SECONDS,
  participants: [],
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const set = (patch: Partial<PvpState>) => {
  state = { ...state, ...patch };
  emit();
};

const settleRound = () => {
  const bank = state.participants.reduce((sum, player) => sum + player.bet, 0);
  if (!state.participants.length) {
    set({ phase: "waiting", countdown: ROUND_SECONDS });
    return;
  }

  const total = bank || 1;
  let roll = Math.random() * total;
  let winner = state.participants[0];
  for (const player of state.participants) {
    roll -= player.bet;
    if (roll <= 0) {
      winner = player;
      break;
    }
  }

  addStars(bank);
  set({
    phase: "waiting",
    countdown: ROUND_SECONDS,
    winner: { name: winner.name, amount: bank },
  });

  window.setTimeout(() => {
    set({ participants: [], winner: undefined });
  }, 3000);
};

let started = false;
const startTimer = () => {
  if (started || typeof window === "undefined") return;
  started = true;

  window.setInterval(() => {
    if (!state.participants.length) {
      if (state.countdown !== ROUND_SECONDS) {
        set({ countdown: ROUND_SECONDS, phase: "waiting" });
      }
      return;
    }

    if (state.countdown <= 1) {
      settleRound();
    } else {
      set({ countdown: state.countdown - 1, phase: "spinning" });
    }
  }, 1000);
};

startTimer();

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSnapshot = () => state;

export const usePvpGame = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const joinPvp = (participant: PvpParticipant) => {
  if (state.participants.some((player) => player.id === participant.id)) return;
  set({ participants: [...state.participants, participant], phase: "spinning" });
};
