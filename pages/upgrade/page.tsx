import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { usePlayer, spendStars, addStars } from "@/lib/demo/player";

const BETS = [50, 100, 250, 500];

const Upgrade: React.FC = () => {
  const { balance } = usePlayer();
  const navigate = useNavigate();
  const [bet, setBet] = useState(100);
  const [target, setTarget] = useState(2);
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle] = useState(0);
  const [message, setMessage] = useState("");
  const [win, setWin] = useState<boolean | null>(null);
  const [missing, setMissing] = useState<number | null>(null);
  const [error, setError] = useState("");

  const chance = 0.9 / target;
  const payout = Math.round(bet * target);
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * Math.min(1, chance);

  const run = () => {
    if (spinning) return;
    setError("");
    if (bet > balance) {
      setError("Недостаточно звёзд");
      return;
    }
    if (!spendStars(bet)) {
      setError("Недостаточно звёзд");
      return;
    }
    const success = Math.random() < chance;
    const gap = success ? Math.random() * 18 : 6 + Math.random() * 22;
    const landing = chance * 360 + gap;
    setSpinning(true);
    setWin(null);
    setMissing(null);
    setMessage("");
    setAngle((value) => value + 360 * 3 + landing);
    window.setTimeout(() => {
      setSpinning(false);
      setWin(success);
      if (success) {
        addStars(payout);
        setMessage(`Успех! +${payout}★`);
      } else {
        setMissing(gap);
        setMessage(`Не хватило ${gap.toFixed(1)}%`);
      }
    }, 2100);
  };

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />
        <button type="button" className={styles.back} onClick={() => navigate("/store")}>
          ← Назад
        </button>

        <div className={styles.up}>
          <div className={styles.upDial}>
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="100" r={radius} className={styles.dialTrack} strokeWidth="12" fill="none" />
              <circle
                cx="100"
                cy="100"
                r={radius}
                className={styles.dialFill}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${filled} ${circumference}`}
                transform="rotate(-90 100 100)"
              />
            </svg>
            <div
              className={styles.needle}
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d="M12 38 H55 V22 L90 50 L55 78 V62 H12 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className={styles.dialCenter}>
              <span>×{target}</span>
              <small>цель</small>
            </div>
            <div className={styles.dialMarker} />
          </div>

          <div className={styles.chance}>Шанс {(chance * 100).toFixed(1)}%</div>

          <div className={styles.upCards}>
            <div className={styles.upCard}>
              <small>Ваша ставка</small>
              <strong>★ {bet}</strong>
            </div>
            <div className={styles.upArrow}>→</div>
            <div className={styles.upCard}>
              <small>Хочу получить</small>
              <strong>★ {payout}</strong>
            </div>
          </div>

          <div className={styles.row}>
            {[1.5, 2, 4, 8, 10].map((mult) => (
              <button
                key={mult}
                type="button"
                className={target === mult ? styles.chipActive : styles.chip}
                onClick={() => setTarget(mult)}
              >
                ×{mult}
              </button>
            ))}
          </div>

          <div className={styles.sliderRow}>
            <span>Множитель</span>
            <input
              type="range"
              min={1.5}
              max={10}
              step={0.5}
              value={target}
              onChange={(event) => setTarget(Number(event.target.value))}
              className={styles.slider}
            />
            <b>×{target}</b>
          </div>

          <div className={styles.row}>
            {BETS.map((value) => (
              <button
                key={value}
                type="button"
                className={bet === value ? styles.chipActive : styles.chip}
                disabled={value > balance}
                onClick={() => setBet(value)}
              >
                {value}
              </button>
            ))}
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            className={styles.upButton}
            type="button"
            onClick={run}
            disabled={spinning || bet > balance}
          >
            {spinning ? "Крутим…" : "Улучшить"}
            <small>
              шанс {(chance * 100).toFixed(1)}% · ★{payout}
            </small>
          </button>

          {message && (
            <div className={win ? styles.resultWin : styles.resultLose}>
              {message}
              {win === false && missing !== null && (
                <span className={styles.nearMiss}>
                  цель была {(chance * 100).toFixed(1)}% — стрелка остановилась на{" "}
                  {(chance * 100 + missing).toFixed(1)}%
                </span>
              )}
            </div>
          )}

          <div className={styles.balanceLine}>Баланс: ★ {balance}</div>
        </div>
      </div>
    </div>
  );
};

export default Upgrade;
