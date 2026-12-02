export type Outcome = "lose" | "small" | "big";

/**
 * House-weighted outcome: 70% loss, 20% small profit, 10% big profit.
 */
export const rollOutcome = (): Outcome => {
  const roll = Math.random();
  if (roll < 0.7) return "lose";
  if (roll < 0.9) return "small";
  return "big";
};

export const SMALL_WIN = 1.2;
