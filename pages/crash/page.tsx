import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { usePlayer, addStars, spendStars } from "@/lib/demo/player";
import { useCrashGame } from "@/lib/demo/crashStore";

const Crash: React.FC = () => {
  const { balance } = usePlayer();
  const { phase, multiplier, countdown, samples, history } = useCrashGame();
  const [bet, setBet] = useState(100);
  const [activeBet, setActiveBet] = useState<number | null>(null);

  useEffect(() => {
    if (phase === "betting") setActiveBet(null);
  }, [phase]);

  const max = Math.max(...samples, 2);
  const points = samples
    .map((value, index) => {
      const x = (index / Math.max(samples.length - 1, 1)) * 100;
      const y = 100 - ((value - 1) / (max - 1)) * 92;
      return `${x},${Math.max(4, y)}`;
    })
    .join(" ");

  const placeBet = () => {
    if (phase !== "betting" || activeBet !== null) return;
    if (!spendStars(bet)) return;
    setActiveBet(bet);
  };

  const cashOut = () => {
    if (activeBet === null || phase !== "running") return;
    addStars(activeBet * multiplier);
    setActiveBet(null);
  };

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.history}>
          {history.map((value, index) => (
            <span key={index} className={value >= 2 ? styles.big : styles.small}>
              {value.toFixed(2)}x
            </span>
          ))}
        </div>

        <div className={styles.chart}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="crashFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#37c871" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#37c871" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline points={`0,100 ${points} 100,100`} fill="url(#crashFill)" stroke="none" />
            <polyline points={points} fill="none" stroke="#37c871" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className={phase === "running" ? styles.multiplier : styles.multiplierCrashed}>
            {multiplier.toFixed(2)}x
          </div>

          {phase === "betting" && (
            <div className={styles.crashInfo}>
              <span className={styles.crashed}>CRASHED</span>
              <span className={styles.nextRound}>
                Ставки: {countdown} с до старта
              </span>
            </div>
          )}
        </div>

        <div className={styles.betPanel}>
          <div className={styles.betHeader}>
            <span>Ставка</span>
            <strong>{activeBet ?? bet} ★</strong>
          </div>
          <div className={styles.betInputRow}>
            <input
              className={styles.betInput}
              type="number"
              min={1}
              inputMode="numeric"
              value={bet}
              disabled={phase !== "betting"}
              onChange={(event) =>
                setBet(Math.max(1, Number(event.target.value) || 1))
              }
              placeholder="Своя сумма"
            />
            <button
              className={styles.betHalf}
              type="button"
              disabled={phase !== "betting"}
              onClick={() => setBet((value) => Math.max(1, Math.round(value / 2)))}
            >
              ½
            </button>
            <button
              className={styles.betDouble}
              type="button"
              disabled={phase !== "betting"}
              onClick={() => setBet((value) => value * 2)}
            >
              ×2
            </button>
          </div>
          <div className={styles.quickRow}>
            {[100, 250, 500, 1000].map((value) => (
              <button
                key={value}
                type="button"
                className={bet === value ? styles.quickActive : styles.quick}
                onClick={() => setBet(value)}
                disabled={phase !== "betting"}
              >
                {value}
              </button>
            ))}
          </div>
          {activeBet !== null && phase === "running" ? (
            <button className={styles.cashOut} type="button" onClick={cashOut}>
              Забрать · {(activeBet * multiplier).toFixed(0)} ★
            </button>
          ) : (
            <button
              className={styles.place}
              type="button"
              onClick={placeBet}
              disabled={phase !== "betting" || activeBet !== null}
            >
              {phase !== "betting"
                ? "Игра идёт — ставки закрыты"
                : activeBet !== null
                ? "Ставка принята"
                : "Поставить"}
            </button>
          )}
          <div className={styles.balance}>Баланс: {balance} ★</div>
        </div>
      </div>
    </div>
  );
};

export default Crash;
