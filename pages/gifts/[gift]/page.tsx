import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.scss";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import TopBar from "@/components/layout/TopBar";
import { useNavigate, useParams } from "react-router-dom";
import { poolFor } from "@/lib/demo/prizes";
import constant from "@/constants";
import WebApp from "@/lib/telegram";
import { shareReferral } from "@/lib/referral";
import {
  activatePromo,
  checkSubscription,
  reportDrop,
} from "@/lib/serverApi";
import {
  cooldownLeft,
  startCooldown,
  formatCooldown,
} from "@/lib/demo/cooldowns";
import {
  addItems,
  sellItem,
  spendStars,
  canSellItem,
  syncFromServer,
  usePlayer,
  freeTopupNeeded,
  registerFreeCase,
  INVITES_TO_UNLOCK,
  type PlayerItem,
} from "@/lib/demo/player";
import {
  isCaseUnlocked,
  unlockCase,
  isPromoUsed,
  markPromoUsed,
  clearPromoUsed,
} from "@/lib/demo/unlocks";

interface Item {
  id: string;
  name: string;
  price: number;
  image?: string;
  color?: string;
}

const GiftThumb: React.FC<{ gift: Item; size: string }> = ({ gift, size }) =>
  gift.image ? (
    <img
      src={gift.image}
      alt={gift.name}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#8fb3cc"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M3 12h18M12 8v13" />
    </svg>
  );

// Old bookmarks/links from the previous catalog.
const LEGACY_SLUGS: Record<string, string> = {
  "farm-case": "kakashki",
  "flex-case": "meloch",
  "fresh-case": "vice-city",
  "regular-case": "nuar",
  "elite-case": "babakh",
  "pride-case": "chernaya-pyatnitsa",
  "vision-case": "ulybki",
  "star-case": "emodzi",
  "rgb-castle-case": "cirk",
};

const SingleGift: React.FC = () => {
  const { giftData, isLoading } = useLoadGift();
  const [count, setCount] = useState(1);
  const [fast, setFast] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [started, setStarted] = useState(false);
  const [rows, setRows] = useState<{ cells: Item[]; offset: number }[]>([]);
  const [wonItems, setWonItems] = useState<PlayerItem[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [notice, setNotice] = useState("");
  const [gate, setGate] = useState<null | "subscribe" | "promo">(null);
  const [heroSrc, setHeroSrc] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [cooldownMs, setCooldownMs] = useState(0);
  const [promoUsed, setPromoUsed] = useState(false);
  const [withdrawGate, setWithdrawGate] = useState(false);
  const [gateTopup, setGateTopup] = useState<number | null>(null);
  const [checkingSub, setCheckingSub] = useState(false);
  const [, setUnlockTick] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [spinId, setSpinId] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const navigate = useNavigate();
  const { gift: giftSlug } = useParams<{ gift: string }>();
  const { topup, freeOpened, invites } = usePlayer();
  const requiredTopup = freeTopupNeeded(freeOpened);

  useEffect(() => {
    if (giftSlug && LEGACY_SLUGS[giftSlug]) {
      navigate(`/gifts/${LEGACY_SLUGS[giftSlug]}`, { replace: true });
    }
  }, [giftSlug, navigate]);

  // Invites are counted on the server, so refresh them before deciding whether
  // a gift from a free case can already be sold or withdrawn.
  useEffect(() => {
    void syncFromServer();
  }, []);

  const cooldownHours =
    giftData?.cooldownHours ??
    (giftData?.unlock === "subscribe" ? constant.FREE_CASE_COOLDOWN_HOURS : 0);

  useEffect(() => {
    if (giftData?.unlock === "promo") {
      setPromoUsed(isPromoUsed(giftData.slug));
    }
  }, [giftData]);

  useEffect(() => {
    if (!giftData || !cooldownHours) {
      setCooldownMs(0);
      return;
    }
    const update = () => setCooldownMs(cooldownLeft(giftData.slug));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [giftData, cooldownHours]);

  useLoadPage();

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const heroCandidates = useMemo(() => {
    if (!giftData) return [];
    const list = [
      giftData.caseImage,
      giftData.image,
      ...poolFor(giftData.slug)
        .slice(0, 3)
        .map((prize) => prize.image),
    ].filter(Boolean) as string[];
    return [...new Set(list)];
  }, [giftData]);

  useEffect(() => {
    if (!heroCandidates.length) return;
    let cancelled = false;
    const timers: number[] = [];

    const load = (index: number, attempt: number) => {
      if (cancelled) return;
      if (index >= heroCandidates.length) {
        setHeroSrc(null);
        return;
      }
      const base = heroCandidates[index];
      const url =
        attempt === 0
          ? base
          : `${base}${base.includes("?") ? "&" : "?"}retry=${attempt}`;
      const probe = new Image();
      probe.onload = () => {
        if (!cancelled) setHeroSrc(url);
      };
      probe.onerror = () => {
        if (cancelled) return;
        if (attempt < 3) {
          timers.push(
            window.setTimeout(() => load(index, attempt + 1), 250 * (attempt + 1))
          );
        } else {
          load(index + 1, 0);
        }
      };
      probe.src = url;
    };

    load(0, 0);
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [heroCandidates]);

  const casePool = useMemo<Item[]>(() => {
    if (!giftData) return [];
    const pool = poolFor(giftData.slug);
    return pool.length ? pool : [giftData];
  }, [giftData]);

  const WIN_INDEX = 28;
  const CELL = 72;
  const GAP = 4;

  const itemPool = useMemo(
    () => [...casePool].sort((a, b) => a.price - b.price),
    [casePool]
  );

  const pickPrize = (): Item => {
    if (giftData?.daily) {
      const roll = Math.random() * 100;
      const value = roll < 90 ? 2 : roll < 99 ? 3 : roll < 99.99 ? 4 : 100;
      const found = itemPool.find((prize) => prize.price === value);
      if (found) return found;
    }

    const pool = [...itemPool].sort((a, b) => a.price - b.price);
    if (!pool.length) return giftData as Item;

    // Admin account: drops are biased to always pay out more than the case costs.
    const isAdmin =
      String(WebApp.initDataUnsafe?.user?.id ?? "") === String(constant.ADMIN_ID);
    if (isAdmin && giftData) {
      if (giftData.price > 0) {
        const profit = pool
          .filter((prize) => prize.price >= giftData.price * 1.25)
          .sort((a, b) => a.price - b.price);
        if (profit.length) {
          return profit[Math.floor(Math.random() * Math.min(2, profit.length))];
        }
      } else if (giftData.price === 0) {
        const nfts = pool
          .filter((prize) => prize.price >= 250)
          .sort((a, b) => a.price - b.price);
        if (nfts.length && Math.random() < 0.5) {
          return nfts[Math.floor(Math.random() * Math.min(2, nfts.length))];
        }
      }
    }

    // Cases with hand-written odds use them as-is (percentages in case order).
    if (giftData?.odds?.length === casePool.length) {
      let oddsRoll = Math.random() * 100;
      for (let index = 0; index < casePool.length; index += 1) {
        oddsRoll -= giftData.odds[index];
        if (oddsRoll <= 0) return casePool[index];
      }
      return casePool[casePool.length - 1];
    }

    // Solve exponential weights so the expected return is ~75% of the case
    // price. Expensive NFTs stay possible, but their chance is tiny.
    const target = giftData && giftData.price > 0 ? giftData.price * 0.75 : 200;
    const min = pool[0].price;
    if (target <= min) return pool[0];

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

    let lambda = 0;
    if (expected(0) > target) {
      let hi = 1;
      let guard = 0;
      while (expected(hi) > target && guard < 40) {
        hi *= 2;
        guard += 1;
      }
      let lo = 0;
      for (let step = 0; step < 40; step += 1) {
        const mid = (lo + hi) / 2;
        if (expected(mid) > target) lo = mid;
        else hi = mid;
      }
      lambda = hi;
    }

    const weights = pool.map((prize) =>
      Math.exp(-lambda * (prize.price - min))
    );

    // Free cases: 90% goes to Bear/Heart (45% each when both are present).
    // The remaining 10% goes to cheap star prizes, while collectible NFTs
    // (250★ and above) have a fixed 0.0001% chance each — practically never.
    if (giftData && giftData.price === 0) {
      const specials = pool.filter(
        (prize) => prize.name === "Bear" || prize.name === "Heart"
      );
      if (specials.length) {
        if (Math.random() < 0.9) {
          return specials[Math.floor(Math.random() * specials.length)];
        }
        const rest = pool.filter(
          (prize) => prize.name !== "Bear" && prize.name !== "Heart"
        );
        const nft = rest.filter((prize) => prize.price >= 250);
        const cheap = rest.filter((prize) => prize.price < 250);

        if (nft.length && Math.random() < nft.length * 0.000001) {
          return nft[Math.floor(Math.random() * nft.length)];
        }

        if (cheap.length) {
          const cheapWeights = cheap.map((prize) =>
            Math.exp(-lambda * (prize.price - min))
          );
          const cheapTotal = cheapWeights.reduce(
            (sum, weight) => sum + weight,
            0
          );
          let cheapRoll = Math.random() * cheapTotal;
          for (let index = 0; index < cheap.length; index += 1) {
            cheapRoll -= cheapWeights[index];
            if (cheapRoll <= 0) return cheap[index];
          }
          return cheap[0];
        }

        if (rest.length) return rest[0];
      }
    }

    // Paid cases: 70% of drops are below the case price (no recoup), 20% give
    // up to +30%, 9% give up to +100%, 1% goes to the top prizes.
    if (giftData && giftData.price > 0) {
      const price = giftData.price;
      const buckets = [
        { share: 0.7, items: pool.filter((prize) => prize.price < price) },
        {
          share: 0.2,
          items: pool.filter(
            (prize) => prize.price >= price && prize.price < price * 1.3
          ),
        },
        {
          share: 0.09,
          items: pool.filter(
            (prize) => prize.price >= price * 1.3 && prize.price <= price * 2
          ),
        },
        { share: 0.01, items: pool.filter((prize) => prize.price > price * 2) },
      ].filter((bucket) => bucket.items.length > 0);

      if (buckets.length) {
        const shareTotal = buckets.reduce(
          (sum, bucket) => sum + bucket.share,
          0
        );
        let bucketRoll = Math.random();
        for (const bucket of buckets) {
          bucketRoll -= bucket.share / shareTotal;
          if (bucketRoll <= 0) {
            const bucketWeights = bucket.items.map((prize) =>
              Math.exp(-lambda * (prize.price - min))
            );
            const bucketTotal = bucketWeights.reduce(
              (sum, weight) => sum + weight,
              0
            );
            let rollInBucket = Math.random() * bucketTotal;
            for (let index = 0; index < bucket.items.length; index += 1) {
              rollInBucket -= bucketWeights[index];
              if (rollInBucket <= 0) return bucket.items[index];
            }
            return bucket.items[0];
          }
        }
      }
    }

    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let roll = Math.random() * total;
    for (let index = 0; index < pool.length; index += 1) {
      roll -= weights[index];
      if (roll <= 0) return pool[index];
    }
    return pool[0];
  };

  const buildCells = (total: number) => {
    const source = casePool.length ? casePool : [giftData as Item];
    const out: Item[] = [];
    while (out.length < total) {
      const deck = [...source];
      for (let i = deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      out.push(...deck);
    }
    return out.slice(0, total);
  };

  useEffect(() => {
    if (!casePool.length) return;
    setRows(
      Array.from({ length: Math.max(1, count) }, () => ({
        cells: buildCells(50),
        offset: 0,
      }))
    );
  }, [casePool]);

  const spin = () => {
    if (!casePool.length || spinning) return false;

    const spinCount =
      giftData?.unlock || giftData?.daily ? 1 : Math.max(1, count);
    const cost = price * spinCount;
    if (cost > 0 && !spendStars(cost)) {
      setNotice("Недостаточно звёзд");
      window.setTimeout(() => setNotice(""), 2000);
      return false;
    }
    setNotice("");

    if (giftData && cooldownHours > 0) {
      startCooldown(giftData.slug, cooldownHours);
      setCooldownMs(cooldownHours * 60 * 60 * 1000);
    }
    if (giftData?.unlock === "promo") {
      markPromoUsed(giftData.slug);
      setPromoUsed(true);
    }

    const picked = Array.from({ length: spinCount }, pickPrize);
    const nextRows = picked.map((winner) => {
      const cells = buildCells(50);
      cells[WIN_INDEX] = winner;
      return { cells, offset: 0 };
    });

    setWonItems([]);
    setShowResult(false);
    setRevealed(0);
    setRows(nextRows);
    setSpinning(true);
    setSpinId((value) => value + 1);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const width = rowRef.current?.clientWidth ?? 360;
        const base = WIN_INDEX * (CELL + GAP) + 5 + CELL / 2 - width / 2;
        setRows((prev) =>
          prev.map((row) => ({
            ...row,
            offset: -base,
          }))
        );
      });
    });

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setShowResult(true);
      setRevealed(picked.length);
      const personalCase = giftData?.slug === "heart-case";
      const created = addItems(
        picked.map((gift) => ({
          id: gift.id,
          name: gift.name,
          price: gift.price,
          image: gift.image,
          locked: giftData?.unlock === "subscribe" || personalCase,
          topupRequired: personalCase ? 25 : undefined,
        }))
      );
      setWonItems(created);
      if (giftData) {
        void reportDrop(
          giftData.slug,
          picked.map((gift) => ({ name: gift.name, price: gift.price }))
        );
      }
      if (giftData?.unlock === "subscribe") registerFreeCase();
    }, fast ? 1800 : 3900);
    return true;
  };

  const handleOpen = () => {
    if (!giftData || spinning) return;
    if (cooldownHours > 0 && cooldownMs > 0) return;
    if (giftData.unlock === "promo" && promoUsed) {
      setGate("promo");
      setPromoError("");
      return;
    }
    if (giftData.unlock && !isCaseUnlocked(giftData.slug)) {
      setGate(giftData.unlock);
      setPromoError("");
      return;
    }
    if (spin()) setStarted(true);
  };

  const confirmUnlock = async () => {
    if (!giftData) return;

    if (giftData.unlock === "subscribe") {
      setCheckingSub(true);
      const result = await checkSubscription();
      setCheckingSub(false);
      if (!result?.subscribed) {
        setPromoError("Ты ещё не подписан на канал");
        return;
      }
      setPromoError("");
    }

    if (giftData.unlock === "promo") {
      const result = await activatePromo(promoInput);
      if (!result?.ok) {
        setPromoError(result?.error || "Не удалось активировать промокод");
        return;
      }
      if (result.stars) {
        await syncFromServer();
        setPromoError("");
        setGate(null);
        setNotice(`Промокод активирован: +${result.stars}★`);
        window.setTimeout(() => setNotice(""), 3000);
        return;
      }
      clearPromoUsed(giftData.slug);
      setPromoUsed(false);
      setPromoError("");
    }
    unlockCase(giftData.slug);
    setUnlockTick((value) => value + 1);
    setGate(null);
    if (spin()) setStarted(true);
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingState}>Загрузка...</div>
      </div>
    );
  }

  if (!giftData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorState}>Кейс не найден</div>
      </div>
    );
  }

  const { price, totalAvailable, sold } = giftData;
  const progress = Math.min(100, (sold / Math.max(totalAvailable, 1)) * 100);

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <div className={styles.topRow}>
          <button className={styles.back} type="button" onClick={() => navigate(-1)}>
            ←
          </button>
          <TopBar />
        </div>

        {!started ? (
          <div className={styles.heroCase}>
            {heroSrc ? (
              <img
                className={styles.heroImg}
                src={heroSrc}
                alt={giftData.name}
                decoding="sync"
              />
            ) : (
              <div className={styles.heroFallback}>
                <span>{giftData.name}</span>
              </div>
            )}
            <h1 className={styles.heroTitle}>{giftData.name}</h1>
            {giftData.unlock && (
              <span className={styles.unlockBadge}>
                {giftData.unlock === "promo"
                  ? "Бесплатно · по промокоду"
                  : "Бесплатно · за подписку"}
              </span>
            )}
            <div className={styles.heroActions}>
              <button
                className={styles.openBtn}
                type="button"
                onClick={handleOpen}
                disabled={cooldownHours > 0 && cooldownMs > 0}
              >
                {giftData.unlock === "promo" && promoUsed
                  ? "Ввести другой промокод"
                  : cooldownHours > 0 && cooldownMs > 0
                  ? `Открыть через ${formatCooldown(cooldownMs)}`
                  : giftData.unlock
                  ? !isCaseUnlocked(giftData.slug)
                    ? giftData.unlock === "promo"
                      ? "Ввести промокод"
                      : "Открыть по подписке"
                    : "Открыть бесплатно"
                  : `Открыть за ${giftData.price * count} ★`}
              </button>
            </div>
            {!giftData.unlock && !giftData.daily && (
              <div className={styles.heroCounts}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={count === value ? styles.countActive : styles.count}
                    onClick={() => setCount(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            )}
            {notice && <div className={styles.notice}>{notice}</div>}
          </div>
        ) : (
          <>
        <div className={styles.rowsWrap}>
          {rows.map((row, rowIndex) => (
            <div
              className={styles.rowViewport}
              key={`${spinId}-${count}-${rowIndex}`}
              ref={rowIndex === 0 ? rowRef : undefined}
            >
              <div
                className={styles.rowTrack}
                style={{
                  transform: `translateX(${row.offset}px)`,
                  transitionDuration: fast ? "1.6s" : "3.6s",
                }}
              >
                {row.cells.map((gift, index) => (
                  <div
                    className={`${styles.rowCell} ${
                      showResult && revealed > rowIndex && index === WIN_INDEX
                        ? styles.rowCellWin
                        : ""
                    }`}
                    key={index}
                  >
                    <GiftThumb gift={gift} size="2.2rem" />
                    <span>★ {gift.price}</span>
                  </div>
                ))}
              </div>
              <div className={styles.rowMarker} />
            </div>
          ))}
        </div>

        {showResult && !spinning ? (
          wonItems.length === 0 && (giftData.unlock || giftData.daily) ? (
            <div className={styles.resultStatus}>
              {cooldownHours > 0 && cooldownMs > 0
                ? `Следующее открытие через ${formatCooldown(cooldownMs)}`
                : promoUsed
                ? "Промокод использован"
                : "Готово"}
            </div>
          ) : (
          <div className={styles.resultBar}>
            <div className={styles.resultList}>
              {wonItems.map((gift) => (
                <div className={styles.resultSummary} key={gift.uid}>
                  <GiftThumb gift={gift} size="1.9rem" />
                  <div className={styles.resultInfo}>
                    <strong>{gift.name}</strong>
                    <small>★ {gift.price}</small>
                  </div>
                  {canSellItem(gift) ? (
                    <button
                      className={styles.resultSell}
                      type="button"
                      onClick={() => {
                        sellItem(gift.uid);
                        setWonItems((list) =>
                          list.filter((entry) => entry.uid !== gift.uid)
                        );
                      }}
                    >
                      Продать
                    </button>
                  ) : (
                    <button
                      className={styles.resultWithdraw}
                      type="button"
                      onClick={() => {
                        setGateTopup(gift.topupRequired ?? requiredTopup);
                        setWithdrawGate(true);
                      }}
                    >
                      Вывести
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className={styles.resultButtons}>
              {!giftData.unlock &&
                !giftData.daily &&
                wonItems.some((gift) => canSellItem(gift)) && (
                <button
                  className={styles.sellAllButton}
                  type="button"
                  onClick={() => {
                    wonItems.forEach((gift) => {
                      if (canSellItem(gift)) sellItem(gift.uid);
                    });
                    setWonItems((list) =>
                      list.filter((gift) => !canSellItem(gift))
                    );
                  }}
                >
                  Продать всё
                </button>
              )}
              {cooldownHours === 0 && giftData.unlock !== "promo" && (
                <button
                  className={styles.againButton}
                  type="button"
                  onClick={spin}
                >
                  Открыть ещё раз
                </button>
              )}
            </div>
          </div>
          )
        ) : (
          <button
            className={styles.spinButton}
            type="button"
            onClick={spin}
            disabled={spinning}
          >
            <span>
              {spinning
                ? "Открываем кейс..."
                : giftData.unlock
                ? "Открыть бесплатно"
                : `Открыть кейс · ★ ${price * count}`}
            </span>
            <small>
              {sold}/{totalAvailable}
            </small>
            <span
              className={styles.spinProgress}
              style={{ width: `${progress}%` }}
            />
          </button>
        )}

        {notice && <div className={styles.notice}>{notice}</div>}

        <div className={styles.controls}>
          {!giftData.unlock && !giftData.daily && (
            <div className={styles.counts}>
              {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={count === value ? styles.countActive : styles.count}
                disabled={spinning}
                onClick={() => {
                  setCount(value);
                  setWonItems([]);
                  setRevealed(0);
                  setShowResult(false);
                  setRows(
                    Array.from({ length: value }, () => ({
                      cells: buildCells(50),
                      offset: 0,
                    }))
                  );
                }}
              >
                {value}
              </button>
            ))}
            </div>
          )}
          <div className={styles.controlToggles}>
            <label className={styles.check}>
              <input type="checkbox" checked={fast} onChange={(event) => setFast(event.target.checked)} />
              <span>Быстро</span>
            </label>
          </div>
        </div>
          </>
        )}

        <div className={styles.sectionTitle}>Что может выпасть</div>
        <div className={styles.poolList}>
          {[...casePool]
            .sort((a, b) => b.price - a.price)
            .map((gift) => (
              <div className={styles.poolRow} key={gift.id}>
                <span className={styles.poolIcon}>
                  <GiftThumb gift={gift} size="1.9rem" />
                </span>
                <div className={styles.poolInfo}>
                  <strong>{gift.name}</strong>
                </div>
                <span className={styles.poolPrice}>★ {gift.price}</span>
              </div>
            ))}
        </div>
      </div>

      {withdrawGate && (
        <div className={styles.demoOverlay} onClick={() => setWithdrawGate(false)}>
          <div
            className={styles.gateModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.demoHead}>
              <span>Вывод подарка</span>
              <button
                className={styles.demoClose}
                type="button"
                onClick={() => setWithdrawGate(false)}
              >
                ×
              </button>
            </div>
            <p className={styles.gateText}>
              Подарок из бесплатного кейса нельзя продать — только вывести.
            </p>
            <div className={styles.inviteProgress}>
              <span
                style={{
                  width: `${Math.min(100, (invites / INVITES_TO_UNLOCK) * 100)}%`,
                }}
              />
            </div>
            <div className={styles.inviteCount}>
              {invites}/{INVITES_TO_UNLOCK} друзей
            </div>
            <button className={styles.gateButton} type="button" onClick={shareReferral}>
              Пригласить
            </button>
            <p className={styles.gateText}>
              И один раз пополнить баланс на {gateTopup ?? requiredTopup}★.
            </p>
            <div className={styles.inviteProgress}>
              <span
                style={{
                  width: `${Math.min(100, (topup / (gateTopup ?? requiredTopup)) * 100)}%`,
                }}
              />
            </div>
            <div className={styles.inviteCount}>
              {topup}/{gateTopup ?? requiredTopup}★
            </div>
            <button
              className={styles.gateButton}
              type="button"
              onClick={() => navigate("/topup")}
            >
              Пополнить
            </button>
          </div>
        </div>
      )}

      {gate && (
        <div className={styles.demoOverlay} onClick={() => setGate(null)}>
          <div
            className={styles.gateModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.demoHead}>
              <span>
                {gate === "promo" ? "Промокод" : "Кейс для подписчиков"}
              </span>
              <button
                className={styles.demoClose}
                type="button"
                onClick={() => setGate(null)}
              >
                ×
              </button>
            </div>

            {gate === "promo" ? (
              <>
                <p className={styles.gateText}>
                  Введи промокод, чтобы открыть кейс бесплатно.
                </p>
                <input
                  className={styles.gateInput}
                  value={promoInput}
                  onChange={(event) => {
                    setPromoInput(event.target.value);
                    setPromoError("");
                  }}
                  placeholder="Промокод"
                />
                {promoError && (
                  <span className={styles.gateError}>{promoError}</span>
                )}
              </>
            ) : (
              <>
                <p className={styles.gateText}>
                  Подпишись на канал, чтобы открыть этот кейс бесплатно.
                </p>
                <div className={styles.gateChannel}>
                  <span>GiftStar</span>
                  <a
                    className={styles.gateOpenLink}
                    href={constant.TELEGRAM_CHANNEL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Открыть
                  </a>
                </div>
                {promoError && (
                  <span className={styles.gateError}>{promoError}</span>
                )}
              </>
            )}

            <button
              className={styles.gateButton}
              type="button"
              onClick={confirmUnlock}
              disabled={checkingSub}
            >
              {gate === "promo"
                ? "Открыть кейс"
                : checkingSub
                ? "Проверяем…"
                : "Проверить подписку"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleGift;
