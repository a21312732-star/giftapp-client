import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.scss";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import TopBar from "@/components/layout/TopBar";
import { useNavigate } from "react-router-dom";
import { poolFor, prizes as allPrizes } from "@/lib/demo/prizes";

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

const SingleGift: React.FC = () => {
  const { giftData, isLoading } = useLoadGift();
  const [count, setCount] = useState(1);
  const [fast, setFast] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [cells, setCells] = useState<Item[]>([]);
  const [winIndexes, setWinIndexes] = useState<number[]>([]);
  const [offset, setOffset] = useState(0);
  const [winners, setWinners] = useState<Item[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [spinId, setSpinId] = useState(0);
  const [stars, setStars] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const revealRef = useRef<number | undefined>(undefined);
  const navigate = useNavigate();

  useLoadPage();

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (revealRef.current) window.clearTimeout(revealRef.current);
    },
    []
  );

  const prizes = useMemo<Item[]>(() => {
    if (!giftData) return [];
    const pool = poolFor(giftData.slug);
    return pool.length ? pool : [giftData];
  }, [giftData]);

  const mainPrize = prizes[0];
  const otherPrizes = prizes.slice(1);

  const COLS = 7;
  const ROWS = 30;
  const TARGET_ROW = 15;

  const randomPrize = () => {
    const index =
      prizes.length - 1 - Math.floor(Math.pow(Math.random(), 2) * prizes.length);
    return prizes[Math.max(0, index)];
  };

  const buildCells = (total: number) => {
    const source = allPrizes.length ? allPrizes : prizes;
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
    if (!prizes.length) return;
    setCells(buildCells(COLS * ROWS));
    setWinIndexes([]);
  }, [prizes]);

  const spin = () => {
    if (!prizes.length || spinning) return;

    const picked = Array.from({ length: Math.max(1, count) }, randomPrize);
    const nextCells = buildCells(COLS * ROWS);
    const startCol = Math.max(
      0,
      Math.min(COLS - picked.length, 3 - Math.floor((picked.length - 1) / 2))
    );
    const indexes: number[] = [];
    picked.forEach((prize, index) => {
      const cellIndex = TARGET_ROW * COLS + startCol + index;
      nextCells[cellIndex] = prize;
      indexes.push(cellIndex);
    });
    setWinIndexes(indexes);

    setWinners(picked);
    setShowResult(false);
    setRevealed(0);
    setCells(nextCells);
    setOffset(0);
    setSpinning(true);
    setSpinId((value) => value + 1);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const node = viewportRef.current;
        const width = node?.clientWidth ?? 360;
        const height = node?.clientHeight ?? 240;
        const gap = 4;
        const tile = (width - gap * (COLS - 1) - 8) / COLS;
        const rowHeight = tile + gap;
        const jitter = Math.round((Math.random() - 0.5) * (tile * 0.4));
        const target =
          -((TARGET_ROW + 0.5) * rowHeight - height / 2) + jitter;
        setOffset(target);
      });
    });

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setShowResult(true);

      let countShown = 1;
      setRevealed(1);
      const revealNext = () => {
        if (countShown >= picked.length) return;
        countShown += 1;
        setRevealed(countShown);
        revealRef.current = window.setTimeout(revealNext, 420);
      };
      revealRef.current = window.setTimeout(revealNext, 420);
    }, fast ? 1800 : 3900);
  };

  const sellPrize = () => {
    if (spinning || !winners.length) return;
    const total = winners.reduce((sum, gift) => sum + gift.price, 0);
    setStars((value) => value + total);
    setWinners([]);
    setWinIndexes([]);
    setRevealed(0);
    setShowResult(false);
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
          <TopBar stars={stars} />
        </div>

        <div className={styles.gridViewport} ref={viewportRef} key={spinId}>
          <div
            className={styles.gridTrack}
            style={{
              transform: `translateY(${offset}px)`,
              transitionDuration: fast ? "1.6s" : "3.6s",
            }}
          >
            {cells.map((gift, index) => (
              <div
                className={`${styles.cell} ${
                  winIndexes.slice(0, revealed).includes(index)
                    ? styles.cellWin
                    : ""
                }`}
                key={index}
              >
                <GiftThumb gift={gift} size="2.4rem" />
                <span>★ {gift.price}</span>
              </div>
            ))}
          </div>
          <div className={styles.markerTop} />
          <div className={styles.markerBottom} />
        </div>

        <div className={styles.pickedRow}>
          {(winners.length ? winners : cells.slice(0, 3))
            .slice(0, 3)
            .map((gift, index) => (
              <div className={styles.pickedCard} key={`${gift.id}-${index}`}>
                <span className={styles.pickedCheck} />
                <GiftThumb gift={gift} size="2.6rem" />
                <span className={styles.pickedPrice}>★ {gift.price}</span>
              </div>
            ))}
        </div>

        {showResult && !spinning ? (
          <div className={styles.resultBar}>
            <div className={styles.resultList}>
              {winners.slice(0, Math.max(1, revealed)).map((gift, index) => (
                <div className={styles.resultSummary} key={`${gift.id}-${index}`}>
                  <GiftThumb gift={gift} size="1.9rem" />
                  <div className={styles.resultInfo}>
                    <strong>{gift.name}</strong>
                    <small>★ {gift.price}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.resultButtons}>
              <button
                className={styles.sellButton}
                type="button"
                onClick={sellPrize}
              >
                Продать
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
                : demoMode
                ? "Продолжить в демо"
                : `Испытай удачу · ★ ${price}`}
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

        <div className={styles.controls}>
          <div className={styles.counts}>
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
          <label className={styles.check}>
            <input type="checkbox" checked={fast} onChange={(event) => setFast(event.target.checked)} />
            <span>Быстро</span>
          </label>
        </div>

        <div className={styles.demoRow}>
          <button
            type="button"
            className={demoMode ? styles.switchOn : styles.switchOff}
            onClick={() => setDemoMode((value) => !value)}
            aria-label="Демо режим"
          >
            <span />
          </button>
          <span>Демо режим</span>
        </div>

        <div className={styles.sectionTitle}>Главный приз</div>
        <div className={styles.mainPrize}>
          <span className={styles.thumb}>
            <GiftThumb gift={mainPrize ?? giftData} size="2rem" />
          </span>
          <div className={styles.prizeInfo}>
            <strong>{mainPrize?.name ?? "Приз"}</strong>
            <small>★ {mainPrize?.price ?? price}</small>
          </div>
        </div>

        <div className={styles.sectionTitle}>Остальные призы</div>
        <div className={styles.prizeList}>
          {otherPrizes.map((gift) => (
            <div className={styles.prizeRow} key={gift.id}>
              <span className={styles.thumbSmall}>
                <GiftThumb gift={gift} size="1.7rem" />
              </span>
              <div className={styles.prizeInfo}>
                <strong>{gift.name}</strong>
                <small>★ {gift.price}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SingleGift;
