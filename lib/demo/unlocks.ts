const KEY = "gifter_unlocks";
const USED_KEY = "gifter_promo_used";

const read = (): Record<string, boolean> => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

export const isCaseUnlocked = (slug: string) => Boolean(read()[slug]);

export const unlockCase = (slug: string) => {
  const map = read();
  map[slug] = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* noop */
  }
};

const readUsed = (): Record<string, boolean> => {
  try {
    const raw = window.localStorage.getItem(USED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

export const isPromoUsed = (slug: string) => Boolean(readUsed()[slug]);

export const clearPromoUsed = (slug: string) => {
  const map = readUsed();
  delete map[slug];
  try {
    window.localStorage.setItem(USED_KEY, JSON.stringify(map));
  } catch {
    /* noop */
  }
};

export const markPromoUsed = (slug: string) => {
  const map = readUsed();
  map[slug] = true;
  try {
    window.localStorage.setItem(USED_KEY, JSON.stringify(map));
  } catch {
    /* noop */
  }
};

