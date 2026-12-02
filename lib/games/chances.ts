import type { CaseDef, CasePrize } from "@/lib/demo/casesData";

const weights = (pool: CasePrize[], lambda: number, min: number) =>
  pool.map((prize) => Math.exp(-lambda * (prize.price - min)));

const solveLambda = (pool: CasePrize[], target: number) => {
  const min = pool[0].price;
  if (target <= min) return 0;
  const expected = (lambda: number) => {
    let sumW = 0;
    let sumP = 0;
    for (const prize of pool) {
      const w = Math.exp(-lambda * (prize.price - min));
      sumW += w;
      sumP += w * prize.price;
    }
    return sumP / sumW;
  };
  if (expected(0) <= target) return 0;
  let hi = 1;
  let guard = 0;
  while (expected(hi) > target && guard < 40) {
    hi *= 2;
    guard += 1;
  }
  let lo = 0;
  for (let i = 0; i < 40; i += 1) {
    const mid = (lo + hi) / 2;
    if (expected(mid) > target) lo = mid;
    else hi = mid;
  }
  return hi;
};

/**
 * Approximate drop chances per prize, mirroring the in-app roll logic.
 * Returns a map of prize id → percent.
 */
export const chancesFor = (def: CaseDef): Record<string, number> => {
  if (!def || !Array.isArray(def.prizes) || !def.prizes.length) return {};
  const pool = [...def.prizes].sort((a, b) => a.price - b.price);
  const result: Record<string, number> = {};
  if (!pool.length) return result;

  if (def.slug === "daily-case") {
    const fixed: Record<number, number> = { 2: 90, 3: 9, 4: 0.99, 100: 0.01 };
    pool.forEach((prize) => {
      result[prize.id] = fixed[prize.price] ?? 0;
    });
    return result;
  }

  if (def.odds?.length === def.prizes.length) {
    def.prizes.forEach((prize, index) => {
      result[prize.id] = def.odds![index];
    });
    return result;
  }

  const min = pool[0].price;
  const lambda = solveLambda(pool, def.price > 0 ? def.price * 0.75 : 200);

  if (def.price === 0) {
    const specials = pool.filter(
      (prize) => prize.name === "Bear" || prize.name === "Heart"
    );
    const rest = pool.filter(
      (prize) => prize.name !== "Bear" && prize.name !== "Heart"
    );
    if (specials.length) {
      const share = 90 / specials.length;
      specials.forEach((prize) => {
        result[prize.id] = share;
      });
      const restWeights = weights(rest, lambda, min);
      const total = restWeights.reduce((sum, w) => sum + w, 0);
      rest.forEach((prize, index) => {
        result[prize.id] = (10 * restWeights[index]) / total;
      });
      return result;
    }
  }

  // Paid cases: 70 / 20 / 9 / 1 buckets by price ratio.
  const buckets = [
    { share: 70, items: pool.filter((p) => p.price < def.price) },
    {
      share: 20,
      items: pool.filter((p) => p.price >= def.price && p.price < def.price * 1.3),
    },
    {
      share: 9,
      items: pool.filter(
        (p) => p.price >= def.price * 1.3 && p.price <= def.price * 2
      ),
    },
    { share: 1, items: pool.filter((p) => p.price > def.price * 2) },
  ].filter((bucket) => bucket.items.length);

  const totalShare = buckets.reduce((sum, bucket) => sum + bucket.share, 0);
  buckets.forEach((bucket) => {
    const bucketWeights = weights(bucket.items, lambda, min);
    const total = bucketWeights.reduce((sum, w) => sum + w, 0);
    bucket.items.forEach((prize, index) => {
      result[prize.id] =
        ((bucket.share / totalShare) * 100 * bucketWeights[index]) / total;
    });
  });

  return result;
};

export const formatChance = (value: number) => {
  if (!value) return "—";
  if (value >= 1) return `${value.toFixed(1)}%`;
  if (value >= 0.01) return `${value.toFixed(2)}%`;
  return "<0.01%";
};
