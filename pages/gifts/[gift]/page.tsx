import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.scss";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import TopBar from "@/components/layout/TopBar";
import { useNavigate } from "react-router-dom";
import { poolFor } from "@/lib/demo/prizes";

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
  const [reel, setReel] = useState<Item[]>([]);
  const [offset, setOffset] = useState(0);
  const [winners, setWinners] = useState<Item[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [spinId, setSpinId] = useState(0);
  const [stars, setStars] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const navigate = useNavigate();

  useLoadPage();

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const prizes = useMemo<Item[]>(() => {
    if (!giftData) return [];
    const pool = poolFor(giftData.slug);
    return pool.length ? pool : [giftData];
  }, [giftData]);

  const mainPrize = prizes[0];
  const previews = prizes.slice(0, 6);
  const otherPrizes = prizes.slice(1);

  const randomPrize = () => {
    const index =
      prizes.length - 1 - Math.floor(Math.pow(Math.random(), 2) * prizes.length);
    return prizes[Math.max(0, index)];
  };

  const spin = () => {
    if (!prizes.length || spinning) return;

    const picked = Array.from({ length: Math.max(1, count) }, randomPrize);
    const targetIndex = 34;
    const fillers = Array.from({ length: 46 }, randomPrize);
    const nextReel = [
      ...fillers.slice(0, targetIndex),
      picked[0],
      ...fillers.slice(targetIndex),
    ];

    setWinners(picked);
    setShowResult(false);
    setReel(nextReel);
    setOffset(0);
    setSpinning(true);
    setSpinId((value) => value + 1);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const width = viewportRef.current?.clientWidth ?? 360;
        const itemWidth = 76;
        const jitter = Math.round((Math.random() - 0.5) * 34);
        const target =
          -(targetIndex * itemWidth + itemWidth / 2 - width / 2) + jitter;
        setOffset(target);
      });
    });

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setShowResult(true);
    }, fast ? 1800 : 3900);
  };

  const sellPrize = () => {
    if (spinning || !winners.length) return;
    const total = winners.reduce((sum, gift) => sum + gift.price, 0);
    setStars((value) => value + total);
    setWinners([]);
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

  const { name, price, totalAvailable, sold } = giftData;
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

        {spinning || showResult ? (
          <div className={styles.reelViewport} ref={viewportRef} key={spinId}>
            <div
              className={styles.reelTrack}
              style={{
                transform: `translateX(${offset}px)`,
                transitionDuration: fast ? "1.6s" : "3.6s",
              }}
            >
              {reel.map((gift, index) => (
                <div
                  className={styles.reelItem}
                  key={index}
                  style={{ borderColor: `${gift.color ?? "#4aa3ff"}55` }}
                >
                  <span
                    className={styles.reelThumb}
                    style={{ background: `${gift.color ?? "#4aa3ff"}22`, color: gift.color ?? "#4aa3ff" }}
                  >
                    <GiftThumb gift={gift} size="2.3rem" />
                  </span>
                  <small>★ {gift.price}</small>
                </div>
              ))}
            </div>
            <div className={styles.reelMarker} />
          </div>
        ) : (
          <div className={styles.previews}>
            {previews.map((gift) => (
              <div className={styles.preview} key={gift.id}>
                <span
                  className={styles.previewThumb}
                  style={{ background: `${gift.color ?? "#4aa3ff"}22`, color: gift.color ?? "#4aa3ff" }}
                >
                  <GiftThumb gift={gift} size="1.9rem" />
                </span>
                <span className={styles.previewPrice}>★ {gift.price}</span>
              </div>
            ))}
          </div>
        )}

        {showResult && !spinning ? (
          <div className={styles.resultBar}>
            <div className={styles.resultSummary}>
              <GiftThumb gift={winners[0]} size="2.2rem" />
              <div className={styles.resultInfo}>
                <strong>
                  {winners.length === 1
                    ? winners[0].name
                    : `${winners.length} приза`}
                </strong>
                <small>
                  ★ {winners.reduce((sum, gift) => sum + gift.price, 0)}
                </small>
              </div>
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
              {spinning ? "Открываем..." : `Испытай удачу · ★ ${price}`}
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
            <strong>{mainPrize?.name ?? name}</strong>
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
