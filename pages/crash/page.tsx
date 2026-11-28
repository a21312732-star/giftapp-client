import React, { useEffect, useRef, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { usePlayer, addStars, spendStars } from "@/lib/demo/player";

interface Player {
  id: number;
  name: string;
  bet: number;
  multiplier?: number;
}

const initialPlayers: Player[] = [
  { id: 1, name: "@holy", bet: 100 },
  { id: 2, name: "@raccoon", bet: 250, multiplier: 1.51 },
  { id: 3, name: "@milky", bet: 50 },
  { id: 4, name: "@stonk", bet: 1000, multiplier: 2.04 },
];

type Phase = "betting" | "running";

const Crash: React.FC = () => {
  const { balance } = usePlayer();
  const [phase, setPhase] = useState<Phase>("betting");
  const [multiplier, setMultiplier] = useState(1);
  const [countdown, setCountdown] = useState(10);
  const [history, setHistory] = useState<number[]>([
    1.67, 2.6, 1.1, 2.33, 2.6, 3.9, 1.9, 2.3, 1.06, 1.14, 1.59, 1.83,
  ]);
  const [samples, setSamples] = useState<number[]>([1]);
  const [bet, setBet] = useState(100);
  const [activeBet, setActiveBet] = useState<number | null>(null);
  const crashAt = useRef(1.6);

  const startRound = () => {
    crashAt.current = Number((1 + Math.pow(Math.random(), 2.3) * 4).toFixed(2));
    setMultiplier(1);
    setSamples([1]);
    setPhase("running");
  };

  // betting window between rounds
  useEffect(() => {
    if (phase !== "betting") return;

    const id = window.setInterval(() => {
      setCountdown((value) => {
        if (value <= 1) {
          window.clearInterval(id);
          startRound();
          return 0;
        }
        return value - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [phase]);

  // running round
  useEffect(() => {
    if (phase !== "running") return;

    const id = window.setInterval(() => {
      setMultiplier((prev) => {
        const next = Number((prev + 0.018 + prev * 0.007).toFixed(2));
        if (next >= crashAt.current) {
          window.clearInterval(id);
          setPhase("betting");
          setCountdown(10);
          setHistory((list) => [crashAt.current, ...list].slice(0, 20));
          setActiveBet(null);
          return crashAt.current;
        }
        setSamples((list) => [...list, next]);
        return next;
      });
    }, 120);

    return () => window.clearInterval(id);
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
            <button
              type="button"
              className={styles.cashOut}
              onClick={cashOut}
            >
              Забрать · {(activeBet * multiplier).toFixed(0)} ★
            </button>
          ) : (
            <button
              type="button"
              className={styles.place}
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

        <div className={styles.players}>
          <div className={styles.playersHead}>
            <span>Игроки раунда</span>
            <span className={styles.hash}>Честная игра · Hash 363056…1966e</span>
          </div>
          {initialPlayers.map((player) => (
            <div className={styles.player} key={player.id}>
              <span className={styles.playerAvatar}>{player.name.slice(1, 3).toUpperCase()}</span>
              <div className={styles.playerInfo}>
                <strong>{player.name}</strong>
                <small>{player.bet} ★</small>
              </div>
              <span className={player.multiplier ? styles.playerWin : styles.playerLive}>
                {player.multiplier ? `+${player.multiplier}x` : "В игре"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Crash;
