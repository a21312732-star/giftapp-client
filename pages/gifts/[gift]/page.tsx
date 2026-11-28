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
  const [rows, setRows] = useState<{ cells: Item[]; offset: number }[]>([]);
  const [winners, setWinners] = useState<Item[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [spinId, setSpinId] = useState(0);
  const [stars, setStars] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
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

  const WIN_INDEX = 28;
  const CELL = 72;
  const GAP = 4;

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
    setRows(
      Array.from({ length: Math.max(1, count) }, () => ({
        cells: buildCells(50),
        offset: 0,
      }))
    );
  }, [prizes]);

  const spin = () => {
    if (!prizes.length || spinning) return;

    const picked = Array.from({ length: Math.max(1, count) }, randomPrize);
    const nextRows = picked.map((winner) => {
      const cells = buildCells(50);
      cells[WIN_INDEX] = winner;
      return { cells, offset: 0 };
    });

    setWinners(picked);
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
                ? `Продолжить в демо · ★ ${price * count}`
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

        <div className={styles.controls}>
          <div className={styles.counts}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={count === value ? styles.countActive : styles.count}
                disabled={spinning}
                onClick={() => {
                  setCount(value);
                  setWinners([]);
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
