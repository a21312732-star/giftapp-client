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
const NFT_POOL = prizes.filter((prize) => prize.name.includes(" · "));

const slugSeed = (slug: string) =>
  [...slug].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);

/**
 * Cases from the reference sometimes have only Telegram gifts in the cheap
 * tiers. Add a few NFT prizes scaled to the case price so every case has
 * something collectible to chase without bringing back huge payouts.
 */
const withNfts = (slug: string, price: number, base: Prize[]): Prize[] => {
  if (!NFT_POOL.length) return base;
  const nftCount = base.filter((prize) => prize.name.includes(" · ")).length;
  if (nftCount >= 6) return base;

  const seed = slugSeed(slug);
  const used = new Set(base.map((prize) => prize.name));
  const extra: Prize[] = [];

  for (let i = 0; extra.length < 6 - nftCount && i < NFT_POOL.length * 2; i += 1) {
    const candidate = NFT_POOL[(seed + i * 7) % NFT_POOL.length];
    if (used.has(candidate.name)) continue;
    used.add(candidate.name);
    const scaled =
      price > 0
        ? Math.max(1, Math.round(price * (1.08 + extra.length * 0.08)))
        : 120 + extra.length * 80;
    extra.push({
      ...candidate,
      id: `${candidate.id}_${slug}_${extra.length}`,
      price: scaled,
    });
  }

  return [...base, ...extra];
};

export const poolFor = (slug: string): Prize[] => {
  const item = casesData.find((entry) => entry.slug === slug);
  if (!item) return [];
  // Daily case uses its own fixed 2/3/4/100 star table.
  if (item.daily) return item.prizes;
  const limit =
    item.price > 0 ? item.price * MAX_WIN_MULTIPLIER : FREE_CASE_LIMIT;
  const allowed = item.prizes.filter((prize) => prize.price <= limit);
  const base = allowed.length
    ? allowed
    : [([...item.prizes].sort((a, b) => a.price - b.price)[0] as Prize)].filter(Boolean);
  return withNfts(slug, item.price, base);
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
