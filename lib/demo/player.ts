import { useSyncExternalStore } from "react";
import { prizes, starPrizes } from "./prizes";
import WebApp from "@/lib/telegram";
import {
  getServerState,
  serverCredit,
  serverSpend,
} from "@/lib/serverApi";

export interface PlayerItem {
  uid: string;
  id: string;
  name: string;
  price: number;
  image?: string;
  locked?: boolean;
  topupRequired?: number;
  withdrawRequested?: boolean;
}

export interface PlayerState {
  balance: number;
  items: PlayerItem[];
  invites: number;
  received: number;
  tasks: string[];
  topup: number;
  freeOpened: number;
}

export const INVITES_TO_UNLOCK = 5;
// Each opened free case raises the top-up needed to withdraw its gifts:
// first case — 25★, second — 50★, third — 75★ and so on.
export const FREE_TOPUP_STEP = 25;
export const TOPUP_TO_WITHDRAW = 25;

export const freeTopupNeeded = (freeOpened: number) =>
  FREE_TOPUP_STEP * Math.max(1, freeOpened);

const USER_ID = WebApp.initDataUnsafe?.user?.id;
const KEY = `gifter_player_v3_${USER_ID ?? "guest"}`;
const START_BALANCE = 0;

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
          invites: typeof parsed.invites === "number" ? parsed.invites : 0,
          received:
            typeof parsed.received === "number"
              ? parsed.received
              : parsed.items.length,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          topup: typeof parsed.topup === "number" ? parsed.topup : 0,
          freeOpened:
            typeof parsed.freeOpened === "number" ? parsed.freeOpened : 0,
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
  return {
    balance: START_BALANCE,
    items: [],
    invites: 0,
    received: 0,
    tasks: [],
    topup: 0,
    freeOpened: 0,
  };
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

export const syncFromServer = async () => {
  const data = await getServerState();
  if (!data) return false;
  update({
    balance: data.balance,
    received: data.received,
    invites: data.invites,
    tasks: data.tasks,
    topup: data.topup ?? 0,
  });
  return true;
};

export const applyServerState = (patch: Partial<PlayerState>) => {
  update(patch);
};

export const addStars = (amount: number) => {
  if (amount <= 0) return;
  update({ balance: state.balance + Math.round(amount) });
  void serverCredit(amount).then((res) => {
    if (res) update({ balance: res.balance });
  });
};

export const spendStars = (amount: number) => {
  if (amount <= 0 || state.balance < amount) return false;
  update({ balance: state.balance - Math.round(amount) });
  void serverSpend(amount).then((res) => {
    if (res) update({ balance: res.balance });
    else void syncFromServer();
  });
  return true;
};

export const addItems = (items: Omit<PlayerItem, "uid">[]) => {
  if (!items.length) return [] as PlayerItem[];
  const now = Date.now();
  const created = items.map((item, index) => ({
    ...item,
    uid: `${now}-${index}-${Math.random().toString(36).slice(2, 8)}`,
  }));
  update({
    items: [...created, ...state.items],
    received: state.received + created.length,
  });
  return created;
};

// Gifts from free (subscription) cases cannot be sold at all: they can only be
// withdrawn, and withdrawal requires a 25★ top-up. The `locked` flag marks them.
export const isFreeCaseGift = (item: PlayerItem) => Boolean(item.locked);

export const canSellItem = (item: PlayerItem) => !item.locked;

export const isItemLocked = () => false;

export const sellItem = (uid: string) => {
  const item = state.items.find((entry) => entry.uid === uid);
  if (!item || !canSellItem(item)) return false;
  update({
    items: state.items.filter((entry) => entry.uid !== uid),
    balance: state.balance + item.price,
  });
  void serverCredit(item.price).then((res) => {
    if (res) update({ balance: res.balance });
  });
  return true;
};

export const claimTask = (taskId: string, reward: number) => {
  if (state.tasks.includes(taskId)) return false;
  update({
    tasks: [...state.tasks, taskId],
    balance: state.balance + Math.max(0, Math.round(reward)),
  });
  return true;
};

export const removeItem = (uid: string) => {
  const item = state.items.find((entry) => entry.uid === uid);
  if (!item) return false;
  update({ items: state.items.filter((entry) => entry.uid !== uid) });
  return true;
};

export const markWithdrawRequested = (uid: string) => {
  update({
    items: state.items.map((item) =>
      item.uid === uid ? { ...item, withdrawRequested: true } : item
    ),
  });
};

export const registerFreeCase = () => {
  update({ freeOpened: state.freeOpened + 1 });
};

export const addInvite = () => {
  if (state.invites >= INVITES_TO_UNLOCK) return;
  update({ invites: Math.min(INVITES_TO_UNLOCK, state.invites + 1) });
};

export const resetPlayer = () => {
  state = {
    balance: START_BALANCE,
    items: [],
    invites: 0,
    received: 0,
    tasks: [],
    topup: 0,
    freeOpened: 0,
  };
  save();
  emit();
};
