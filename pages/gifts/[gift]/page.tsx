import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.scss";
import { Gift } from "@/types/types";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import { fetchGifts } from "@/lib/fetch/gifts";
import TopBar from "@/components/layout/TopBar";
import { useNavigate } from "react-router-dom";

const GiftThumb: React.FC<{ gift: Gift; size: string }> = ({ gift, size }) =>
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
  const [allGifts, setAllGifts] = useState<Gift[]>([]);
  const [count, setCount] = useState(1);
  const [fast, setFast] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [reel, setReel] = useState<Gift[]>([]);
  const [offset, setOffset] = useState(0);
  const [winners, setWinners] = useState<Gift[]>([]);
  const [showResult, setShowResult] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const navigate = useNavigate();

  useLoadPage();

  useEffect(() => {
    fetchGifts(setAllGifts);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const prizes = useMemo(() => {
    if (!giftData) return allGifts;
    return [giftData, ...allGifts.filter((item) => item.id !== giftData.id)];
  }, [giftData, allGifts]);

  const previews = prizes.slice(0, 6);
  const otherPrizes = prizes.slice(1);

  const randomPrize = () =>
    prizes[Math.floor(Math.pow(Math.random(), 2) * prizes.length)];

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

  const closeResult = () => {
    if (spinning) return;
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
          <TopBar />
        </div>

        {spinning ? (
          <div className={styles.reelViewport} ref={viewportRef}>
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
                  style={{ borderColor: `${gift.color}55` }}
                >
                  <span
                    className={styles.reelThumb}
                    style={{ background: `${gift.color}22`, color: gift.color }}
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
                  style={{ background: `${gift.color}22`, color: gift.color }}
                >
                  <GiftThumb gift={gift} size="1.9rem" />
                </span>
                <span className={styles.previewPrice}>★ {gift.price}</span>
              </div>
            ))}
          </div>
        )}

        <button
          className={styles.spinButton}
          type="button"
          onClick={spin}
          disabled={spinning}
        >
          <span>
            {spinning
              ? "Открываем..."
              : `Испытай удачу · ★ ${price}`}
          </span>
          <small>
            {sold}/{totalAvailable}
          </small>
          <span className={styles.spinProgress} style={{ width: `${progress}%` }} />
        </button>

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
            <GiftThumb gift={giftData} size="2rem" />
          </span>
          <div className={styles.prizeInfo}>
            <strong>{name}</strong>
            <small>★ {price}</small>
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

      {showResult && (
        <div className={styles.overlay} onClick={closeResult}>
          <div
            className={styles.reelModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.reelTitle}>Ваш приз</div>

            <div className={styles.resultList}>
              {winners.map((gift, index) => (
                <div className={styles.resultItem} key={`${gift.id}-${index}`}>
                  <span
                    className={styles.reelThumb}
                    style={{ background: `${gift.color}22`, color: gift.color }}
                  >
                    <GiftThumb gift={gift} size="2.3rem" />
                  </span>
                  <strong>{gift.name}</strong>
                  <small>★ {gift.price}</small>
                </div>
              ))}
              <div className={styles.resultActions}>
                <button
                  className={styles.primaryAction}
                  type="button"
                  onClick={() => setShowResult(false)}
                >
                  Забрать
                </button>
                <button
                  className={styles.secondaryAction}
                  type="button"
                  onClick={spin}
                >
                  Ещё раз
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleGift;
