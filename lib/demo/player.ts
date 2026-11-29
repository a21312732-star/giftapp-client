import { useSyncExternalStore } from "react";
import { prizes, starPrizes } from "./prizes";

export interface PlayerItem {
  uid: string;
  id: string;
  name: string;
  price: number;
  image?: string;
}

export interface PlayerState {
  balance: number;
  items: PlayerItem[];
}

const KEY = "gifter_player_v2";
const START_BALANCE = 1000;

const PRICE_FIX: Record<string, number> = {
  Heart: 15,
  Champagne: 50,
};

// Asset URLs are hashed on every build, so resolve inventory images by name.
const IMAGE_BY_NAME = new Map(
  [...prizes, ...starPrizes].map((prize) => [prize.name, prize.image])
);

const load = (): PlayerState => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlayerState;
      if (typeof parsed.balance === "number" && Array.isArray(parsed.items)) {
        return {
          ...parsed,
          items: parsed.items.map((item) => ({
            ...item,
            price: PRICE_FIX[item.name] ?? item.price,
            image: IMAGE_BY_NAME.get(item.name) ?? item.image,
          })),
        };
      }
    }
  } catch {
    /* noop */
  }
  return { balance: START_BALANCE, items: [] };
};

let state: PlayerState = load();
const listeners = new Set<() => void>();

const save = () => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* noop */
  }
};

const emit = () => {
  listeners.forEach((listener) => listener());
};

const update = (patch: Partial<PlayerState>) => {
  state = { ...state, ...patch };
  save();
  emit();
};

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getSnapshot = () => state;

export const usePlayer = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const addStars = (amount: number) => {
  if (amount <= 0) return;
  update({ balance: state.balance + Math.round(amount) });
};

export const spendStars = (amount: number) => {
  if (amount <= 0 || state.balance < amount) return false;
  update({ balance: state.balance - Math.round(amount) });
  return true;
};

export const addItems = (items: Omit<PlayerItem, "uid">[]) => {
  if (!items.length) return [] as PlayerItem[];
  const now = Date.now();
  const created = items.map((item, index) => ({
    ...item,
    uid: `${now}-${index}-${Math.random().toString(36).slice(2, 8)}`,
  }));
  update({ items: [...created, ...state.items] });
  return created;
};

export const sellItem = (uid: string) => {
  const item = state.items.find((entry) => entry.uid === uid);
  if (!item) return;
  update({
    items: state.items.filter((entry) => entry.uid !== uid),
    balance: state.balance + item.price,
  });
};

export const resetPlayer = () => {
  state = { balance: START_BALANCE, items: [] };
  save();
  emit();
};
