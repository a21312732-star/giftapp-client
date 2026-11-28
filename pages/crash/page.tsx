import React, { useEffect, useRef, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";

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

const Crash: React.FC = () => {
  const [multiplier, setMultiplier] = useState(1);
  const [running, setRunning] = useState(true);
  const [history, setHistory] = useState<number[]>([1.67, 2.6, 1.1, 2.33, 2.6, 3.9, 1.9, 2.3, 1.06, 1.14, 1.59, 1.83, 1.04, 1.91, 2.53, 1.63, 1.2, 1.11, 1.32, 1.93]);
  const [samples, setSamples] = useState<number[]>([1]);
  const [bet, setBet] = useState(100);
  const [activeBet, setActiveBet] = useState<number | null>(null);
  const [balance, setBalance] = useState(1000);
  const crashAt = useRef(2 + Math.random() * 6);

  useEffect(() => {
    if (!running) return;

    const id = window.setInterval(() => {
      setMultiplier((prev) => {
        const next = Number((prev + 0.02 + prev * 0.006).toFixed(2));
        if (next >= crashAt.current) {
          setRunning(false);
          setHistory((h) => [next, ...h].slice(0, 24));
          setActiveBet(null);
          window.setTimeout(() => {
            crashAt.current = 2 + Math.random() * 6;
            setMultiplier(1);
            setSamples([1]);
            setRunning(true);
          }, 2200);
          return next;
        }
        setSamples((s) => [...s, next]);
        return next;
      });
    }, 120);

    return () => window.clearInterval(id);
  }, [running]);

  const max = Math.max(...samples, 2);
  const points = samples
    .map((value, index) => {
      const x = (index / Math.max(samples.length - 1, 1)) * 100;
      const y = 100 - ((value - 1) / (max - 1)) * 92;
      return `${x},${Math.max(4, y)}`;
    })
    .join(" ");

  const placeBet = () => {
    if (!running || activeBet !== null) return;
    if (bet > balance) return;
    setBalance((b) => b - bet);
    setActiveBet(bet);
  };

  const cashOut = () => {
    if (activeBet === null) return;
    setBalance((b) => Math.round(b + activeBet * multiplier));
    setActiveBet(null);
  };

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar stars={balance} />

        <div className={styles.history}>
          {history.map((value, index) => (
            <span
              key={index}
              className={value >= 2 ? styles.big : styles.small}
            >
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
          <div className={running ? styles.multiplier : styles.multiplierCrashed}>
            {multiplier.toFixed(2)}x
          </div>
          {!running && <span className={styles.crashed}>CRASHED</span>}
        </div>

        <div className={styles.betPanel}>
          <div className={styles.betHeader}>
            <span>Ставка</span>
            <strong>{activeBet ?? bet} ★</strong>
          </div>
          <div className={styles.quickRow}>
            {[100, 250, 500, 1000].map((value) => (
              <button
                key={value}
                type="button"
                className={bet === value ? styles.quickActive : styles.quick}
                onClick={() => setBet(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={activeBet !== null ? styles.cashOut : styles.place}
            onClick={activeBet !== null ? cashOut : placeBet}
            disabled={!running && activeBet === null}
          >
            {activeBet !== null ? `Забрать · ${(activeBet * multiplier).toFixed(0)} ★` : "Поставить"}
          </button>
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
