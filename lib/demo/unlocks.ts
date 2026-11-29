const KEY = "gifter_unlocks";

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

export const PROMO_CODE = "GIFTSTAR";
