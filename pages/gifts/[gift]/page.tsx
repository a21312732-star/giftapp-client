import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import { Gift } from "@/types/types";
import { useLoadGift } from "./hooks/useLoadGift";
import { useLoadPage } from "./hooks/useLoadPage";
import { fetchGifts } from "@/lib/fetch/gifts";
import TopBar from "@/components/layout/TopBar";
import { useNavigate } from "react-router-dom";

const SingleGift: React.FC = () => {
  const { giftData, isLoading } = useLoadGift();
  const [allGifts, setAllGifts] = useState<Gift[]>([]);
  const [count, setCount] = useState(1);
  const [fast, setFast] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [result, setResult] = useState<Gift | null>(null);
  const navigate = useNavigate();

  useLoadPage();

  useEffect(() => {
    fetchGifts(setAllGifts);
  }, []);

  const prizes = useMemo(() => {
    if (!giftData) return allGifts;
    return [giftData, ...allGifts.filter((item) => item.id !== giftData.id)];
  }, [giftData, allGifts]);

  const previews = prizes.slice(0, 3);
  const otherPrizes = prizes.slice(1);

  const spin = () => {
    if (!prizes.length) return;
    const index = Math.floor(Math.pow(Math.random(), 2) * prizes.length);
    setResult(prizes[index]);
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

  const { name, price, currency, totalAvailable, sold, color } = giftData;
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

        <div className={styles.previews}>
          {previews.map((gift) => (
            <div className={styles.preview} key={gift.id}>
              <span
                className={styles.previewThumb}
                style={{ background: `${gift.color}22`, color: gift.color }}
              >
                🎁
              </span>
              <span className={styles.previewPrice}>★ {gift.price}</span>
            </div>
          ))}
        </div>

        <button className={styles.spinButton} type="button" onClick={spin}>
          <span>
            Испытай удачу · {price} {currency}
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
          <span className={styles.thumb} style={{ background: `${color}22`, color }}>
            🎁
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
              <span className={styles.thumbSmall} style={{ background: `${gift.color}22`, color: gift.color }}>
                🎁
              </span>
              <div className={styles.prizeInfo}>
                <strong>{gift.name}</strong>
                <small>★ {gift.price}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div className={styles.overlay} onClick={() => setResult(null)}>
          <div className={styles.resultCard} onClick={(event) => event.stopPropagation()}>
            <div className={styles.resultGlow} />
            <span className={styles.resultThumb} style={{ background: `${result.color}22`, color: result.color }}>
              🎁
            </span>
            <h3>{result.name}</h3>
            <p>★ {result.price}</p>
            <button className={styles.resultButton} type="button" onClick={() => setResult(null)}>
              Забрать
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleGift;
