import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.scss";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import TopBar from "@/components/layout/TopBar";
import { useNavigate, useParams } from "react-router-dom";
import { poolFor } from "@/lib/demo/prizes";
import { addItems, sellItem, spendStars, type PlayerItem } from "@/lib/demo/player";
import {
  isCaseUnlocked,
  unlockCase,
  PROMO_CODE,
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
    <span>🎁</span>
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
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoRows, setDemoRows] = useState<Item[]>([]);
  const [demoOffset, setDemoOffset] = useState(0);
  const [demoWinner, setDemoWinner] = useState<Item | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [rows, setRows] = useState<{ cells: Item[]; offset: number }[]>([]);
  const [wonItems, setWonItems] = useState<PlayerItem[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [notice, setNotice] = useState("");
  const [gate, setGate] = useState<null | "subscribe" | "promo">(null);
  const [heroSrc, setHeroSrc] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [, setUnlockTick] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [spinId, setSpinId] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const navigate = useNavigate();
  const { gift: giftSlug } = useParams<{ gift: string }>();

  useEffect(() => {
    if (giftSlug && LEGACY_SLUGS[giftSlug]) {
      navigate(`/gifts/${LEGACY_SLUGS[giftSlug]}`, { replace: true });
    }
  }, [giftSlug, navigate]);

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
    () =>
      casePool
        .filter((prize) => !prize.id.startsWith("star_"))
        .sort((a, b) => a.price - b.price),
    [casePool]
  );

  const starPool = useMemo(
    () =>
      casePool
        .filter((prize) => prize.id.startsWith("star_"))
        .sort((a, b) => a.price - b.price),
    [casePool]
  );

  const pickPrize = (): Item => {
    // very rare jackpot from the most expensive items
    if (Math.random() < 0.0002) {
      const top = itemPool.slice(-8);
      return top[Math.floor(Math.random() * top.length)];
    }

    // cheap stars/NFTs are much more likely, expensive items are heavily cut
    const useStar = Math.random() < 0.6;
    const cheapItems = itemPool.slice(0, Math.max(1, Math.ceil(itemPool.length * 0.65)));
    const pool = useStar && starPool.length ? starPool : cheapItems;
    const index = Math.floor(Math.pow(Math.random(), 3.2) * pool.length);
    return pool[Math.min(pool.length - 1, index)];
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

    const spinCount = giftData?.unlock ? 1 : Math.max(1, count);
    const cost = price * spinCount;
    if (cost > 0 && !spendStars(cost)) {
      setNotice("Недостаточно звёзд");
      window.setTimeout(() => setNotice(""), 2000);
      return false;
    }
    setNotice("");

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
      const created = addItems(
        picked.map((gift) => ({
          id: gift.id,
          name: gift.name,
          price: gift.price,
          image: gift.image,
        }))
      );
      setWonItems(created);
    }, fast ? 1800 : 3900);
    return true;
  };

  const startDemo = () => {
    setDemoOpen(true);
    runDemo();
  };

  const runDemo = () => {
    const winner = pickPrize();
    const cells = buildCells(40);
    cells[WIN_INDEX] = winner;
    setDemoRows(cells);
    setDemoOffset(0);
    setDemoWinner(null);
    setDemoBusy(true);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const width = rowRef.current?.clientWidth ?? 360;
        const base = WIN_INDEX * (CELL + GAP) + 5 + CELL / 2 - width / 2;
        setDemoOffset(-base);
      });
    });

    window.setTimeout(() => {
      setDemoBusy(false);
      setDemoWinner(winner);
    }, 3400);
  };

  const handleOpen = () => {
    if (!giftData || spinning) return;
    if (giftData.unlock && !isCaseUnlocked(giftData.slug)) {
      setGate(giftData.unlock);
      setPromoError("");
      return;
    }
    if (spin()) setStarted(true);
  };

  const confirmUnlock = () => {
    if (!giftData) return;
    if (giftData.unlock === "promo") {
      if (promoInput.trim().toUpperCase() !== PROMO_CODE) {
        setPromoError("Неверный промокод");
        return;
      }
    }
    unlockCase(giftData.slug);
    setUnlockTick((value) => value + 1);
    setGate(null);
    if (spin()) setStarted(true);
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingState}>Loading...</div>
      </div>
    );
  }

  if (!giftData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorState}>Gift not found</div>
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
              <button className={styles.demoBtn} type="button" onClick={startDemo}>
                Демо
              </button>
              <a className={styles.compBtn} href="#pool">
                Состав
              </a>
              <button
                className={styles.openBtn}
                type="button"
                onClick={handleOpen}
              >
                {giftData.unlock
                  ? !isCaseUnlocked(giftData.slug)
                    ? giftData.unlock === "promo"
                      ? "Ввести промокод"
                      : "Открыть по подписке"
                    : "Открыть бесплатно"
                  : `Открыть за ${giftData.price} ★`}
              </button>
            </div>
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
          <div className={styles.resultBar}>
            <div className={styles.resultList}>
              {wonItems.map((gift) => (
                <div className={styles.resultSummary} key={gift.uid}>
                  <GiftThumb gift={gift} size="1.9rem" />
                  <div className={styles.resultInfo}>
                    <strong>{gift.name}</strong>
                    <small>★ {gift.price}</small>
                  </div>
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
                </div>
              ))}
            </div>
            <div className={styles.resultButtons}>
              <button
                className={styles.sellAllButton}
                type="button"
                onClick={() => {
                  wonItems.forEach((gift) => sellItem(gift.uid));
                  setWonItems([]);
                }}
              >
                Продать всё
              </button>
              <button
                className={styles.againButton}
                type="button"
                onClick={spin}
              >
                Крутить ещё раз
              </button>
            </div>
          </div>
        ) : (
          <button
            className={styles.spinButton}
            type="button"
            onClick={spin}
            disabled={spinning}
          >
            <span>
              {spinning
                ? "Открываем..."
                : giftData.unlock
                ? "Открыть бесплатно"
                : `Испытай удачу · ★ ${price * count}`}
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
          {!giftData.unlock && (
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
          <label className={styles.check}>
            <input type="checkbox" checked={fast} onChange={(event) => setFast(event.target.checked)} />
            <span>Быстро</span>
          </label>
        </div>
          </>
        )}

        <div id="pool" className={styles.sectionTitle}>
          Что может выпасть
        </div>
        <div className={styles.poolGrid}>
          {[...casePool]
            .sort((a, b) => b.price - a.price)
            .map((gift) => (
              <div className={styles.poolCard} key={gift.id}>
                <GiftThumb gift={gift} size="2.2rem" />
                <span className={styles.poolName}>{gift.name}</span>
                <span className={styles.poolPrice}>★ {gift.price}</span>
              </div>
            ))}
        </div>
      </div>

      {demoOpen && (
        <div className={styles.demoOverlay} onClick={() => setDemoOpen(false)}>
          <div
            className={styles.demoModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.demoHead}>
              <span>Демо · {giftData.name}</span>
              <button
                className={styles.demoClose}
                type="button"
                onClick={() => setDemoOpen(false)}
              >
                ×
              </button>
            </div>

            <div className={styles.rowViewport} ref={rowRef}>
              <div
                className={styles.rowTrack}
                style={{
                  transform: `translateX(${demoOffset}px)`,
                  transitionDuration: "3.2s",
                }}
              >
                {demoRows.map((gift, index) => (
                  <div className={styles.rowCell} key={index}>
                    <GiftThumb gift={gift} size="2.2rem" />
                    <span>★ {gift.price}</span>
                  </div>
                ))}
              </div>
              <div className={styles.rowMarker} />
            </div>

            <div className={styles.demoBottom}>
              <span className={styles.demoResult}>
                {demoWinner
                  ? `${demoWinner.name} · ★ ${demoWinner.price}`
                  : demoBusy
                  ? "Крутим..."
                  : ""}
              </span>
              <button
                className={styles.demoAgain}
                type="button"
                onClick={runDemo}
                disabled={demoBusy}
              >
                Ещё раз
              </button>
            </div>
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
                  Введи промокод, чтобы открыть кейс бесплатно. Демо-код:{" "}
                  <strong>{PROMO_CODE}</strong>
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
              <p className={styles.gateText}>
                Подпишись на канал Gifter, чтобы открыть этот кейс бесплатно.
                После подписки нажми кнопку ниже.
              </p>
            )}

            <button
              className={styles.gateButton}
              type="button"
              onClick={confirmUnlock}
            >
              {gate === "promo" ? "Открыть кейс" : "Я подписался"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleGift;
