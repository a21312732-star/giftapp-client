import { casesData, type CasePrize } from "./casesData";

export type Prize = CasePrize;

// Every NFT/Telegram gift that appears in at least one case.
export const prizes: Prize[] = [
  ...new Map(
    casesData
      .flatMap((item) => item.prizes)
      .map((prize) => [prize.id, prize])
  ).values(),
];

export const starPrizes: Prize[] = [];

const MAX_WIN_MULTIPLIER = 3;
const FREE_CASE_LIMIT = 800;

/**
 * Only prizes up to 3x the case price can actually drop: no jackpots that
 * pay for dozens of openings. Free cases are capped at 800 stars.
 */
export const poolFor = (slug: string): Prize[] => {
  const item = casesData.find((entry) => entry.slug === slug);
  if (!item) return [];
  // Daily case uses its own fixed 2/3/4/100 star table.
  if (item.daily) return item.prizes;
  const limit =
    item.price > 0 ? item.price * MAX_WIN_MULTIPLIER : FREE_CASE_LIMIT;
  const allowed = item.prizes.filter((prize) => prize.price <= limit);
  if (allowed.length) return allowed;
  const cheapest = [...item.prizes].sort((a, b) => a.price - b.price)[0];
  return cheapest ? [cheapest] : [];
};

export const starName = (value: number) => {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return `${value} звезда`;
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
    return `${value} звезды`;
  }
  return `${value} звёзд`;
};
