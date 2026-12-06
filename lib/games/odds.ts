export type Outcome = "lose" | "small" | "big";

/**
 * House-weighted outcome: 70% loss, 20% small profit, 10% big profit.
 */
import WebApp from "@/lib/telegram";
import constant from "@/constants";

export const isAdminUser = () =>
  String(WebApp.initDataUnsafe?.user?.id ?? "") === String(constant.ADMIN_ID);

export const rollOutcome = (): Outcome => {
  const roll = Math.random();
  // Admin account: almost always a win, mostly big ones.
  if (isAdminUser()) {
    if (roll < 0.04) return "lose";
    if (roll < 0.6) return "small";
    return "big";
  }
  if (roll < 0.7) return "lose";
  if (roll < 0.9) return "small";
  return "big";
};

export const SMALL_WIN = 1.2;
