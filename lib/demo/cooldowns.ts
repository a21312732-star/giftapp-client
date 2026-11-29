const KEY = "gifter_cooldowns";

const read = (): Record<string, number> => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

export const cooldownLeft = (slug: string) => {
  const end = read()[slug] ?? 0;
  return Math.max(0, end - Date.now());
};

export const startCooldown = (slug: string, hours: number) => {
  const map = read();
  map[slug] = Date.now() + hours * 60 * 60 * 1000;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* noop */
  }
};

export const formatCooldown = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(seconds).padStart(2, "0")}`;
};
