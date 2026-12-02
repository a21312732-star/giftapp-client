import React, { useMemo, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import PageShell from "@/components/layout/PageShell";
import { usePlayer, spendStars, addStars } from "@/lib/demo/player";
import { rollOutcome } from "@/lib/games/odds";

const BETS = [50, 100, 250, 500];

const Mines: React.FC = () => {
  const { balance } = usePlayer();
  const [bet, setBet] = useState(100);
  const [custom, setCustom] = useState("");
  const [minesCount, setMinesCount] = useState(3);
  const [active, setActive] = useState(false);
  const [mineSet, setMineSet] = useState<number[]>([]);
  const [opened, setOpened] = useState<number[]>([]);
  const [lost, setLost] = useState(false);
  const [fateSafe, setFateSafe] = useState(0);
  const [error, setError] = useState("");

  const multiplier = useMemo(() => {
    let m = 1;
    for (let i = 0; i < opened.length; i += 1) {
      m *= (25 - i) / (25 - minesCount - i);
    }
    return m;
  }, [opened.length, minesCount]);

  const nextMultiplier = useMemo(() => {
    let m = 1;
    for (let i = 0; i < opened.length + 1; i += 1) {
      m *= (25 - i) / (25 - minesCount - i);
    }
    return m;
  }, [opened.length, minesCount]);

  const start = () => {
    setError("");
    if (bet > balance) {
      setError(`Недостаточно звёзд: нужно ★${bet}, на балансе ★${balance}`);
      return;
    }
    if (!spendStars(bet)) {
      setError(`Недостаточно звёзд: нужно ★${bet}, на балансе ★${balance}`);
      return;
    }
    const kind = rollOutcome();
    const safe =
      kind === "lose" ? 0 : kind === "small" ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 3);
    setFateSafe(safe);
    setMineSet([]);
    setOpened([]);
    setLost(false);
    setActive(true);
  };

  const pick = (index: number) => {
    if (!active || opened.includes(index)) return;
    if (opened.length >= fateSafe) {
      setMineSet([index]);
      setLost(true);
      setActive(false);
      setOpened((list) => [...list, index]);
      return;
    }
    setOpened((list) => [...list, index]);
  };

  const cashOut = () => {
    if (!active || !opened.length) return;
    addStars(Math.round(bet * multiplier));
    setActive(false);
  };

  return (
    <PageShell>
        <TopBar />

        <div className={styles.mines}>
          <div className={styles.minesTop}>
            <span className={styles.minesChip}>
              ×{multiplier.toFixed(2)} ★{bet}
            </span>
            <span className={styles.minesChipGhost}>
              ×{nextMultiplier.toFixed(2)} ★{bet}
            </span>
          </div>

          <div className={styles.grid}>
            {Array.from({ length: 25 }, (_, index) => {
              const isOpened = opened.includes(index);
              const isMine = lost && mineSet.includes(index);
              return (
                <button
                  key={index}
                  type="button"
                  className={`${styles.cell} ${isOpened ? styles.safe : ""} ${
                    isMine ? styles.bomb : ""
                  }`}
                  onClick={() => pick(index)}
                  disabled={!active || isOpened}
                >
                  {isMine ? <Bomb /> : isOpened ? <Diamond /> : ""}
                </button>
              );
            })}
          </div>

          <div className={styles.segment}>
            <span className={styles.segmentActive}>Звёздами</span>
            <span className={styles.segmentMuted}>Подарком</span>
          </div>

          <div className={styles.row}>
            {BETS.map((value) => (
              <button
                key={value}
                type="button"
                className={bet === value ? styles.chipActive : styles.chip}
                onClick={() => {
                  setBet(value);
                  setError("");
                }}
              >
                {value}
              </button>
            ))}
          </div>

          <input
            className={styles.input}
            inputMode="numeric"
            placeholder="Своя сумма, например 750"
            value={custom}
            onChange={(event) => {
              setCustom(event.target.value);
              const parsed = Math.floor(Number(event.target.value));
              if (Number.isFinite(parsed) && parsed > 0) setBet(parsed);
              setError("");
            }}
          />

          <div className={styles.minesRow}>
            <button
              type="button"
              className={styles.step}
              onClick={() => setMinesCount(Math.max(1, minesCount - 1))}
            >
              −
            </button>
            <span className={styles.count}>💣 {minesCount}</span>
            <button
              type="button"
              className={styles.step}
              onClick={() => setMinesCount(Math.min(24, minesCount + 1))}
            >
              +
            </button>
            <span className={styles.mode}>Ручная</span>
            <span className={styles.modeMuted}>Авто</span>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.balanceLine}>Баланс: ★ {balance}</div>

          {!active ? (
            <>
              <button
                className={styles.start}
                type="button"
                onClick={start}
                disabled={bet > balance}
              >
                Начать игру
              </button>
              {bet > balance && (
                <div className={styles.hint}>
                  Пополните баланс, чтобы играть
                </div>
              )}
            </>
          ) : (
            <button className={styles.start} type="button" onClick={cashOut}>
              Забрать ★{Math.round(bet * multiplier)}
            </button>
          )}

        </div>
    </PageShell>
  );
};
const Diamond: React.FC = () => (
  <svg viewBox="0 0 100 100" className={styles.diamond} aria-hidden="true">
    <path
      d="M8 36 L32 14 H68 L92 36 L50 88 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M8 36 H92" fill="none" stroke="currentColor" strokeWidth="5" />
    <path
      d="M32 14 L41 36 L50 88 M68 14 L59 36 L50 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
    />
  </svg>
);

const Bomb: React.FC = () => (
  <svg viewBox="0 0 100 100" className={styles.bombIcon} aria-hidden="true">
    <circle cx="46" cy="62" r="27" fill="#16171d" stroke="#050608" strokeWidth="5" />
    <circle cx="46" cy="62" r="21" fill="#23242c" opacity="0.75" />
    <ellipse cx="37" cy="51" rx="6" ry="9" fill="#ffffff" opacity="0.85" />
    <ellipse cx="33" cy="66" rx="3" ry="4.5" fill="#ffffff" opacity="0.6" />
    <path d="M64 44 C72 35 70 26 62 21" fill="none" stroke="#0a0a0d" strokeWidth="9" strokeLinecap="round" />
    <path d="M64 44 C72 35 70 26 62 21" fill="none" stroke="#c9a06a" strokeWidth="5" strokeLinecap="round" />
    <path
      d="M62 20 L76 8 L72 22 L88 18 L78 30 L92 34 L76 36 L80 50 L66 40 L60 52 L58 34 L44 36 L54 26 Z"
      fill="#e8241f"
    />
    <path
      d="M62 20 L71 13 L69 24 L80 21 L73 29 L83 32 L71 33 L74 43 L65 36 L61 45 L60 32 L50 33 L57 26 Z"
      fill="#ffd21f"
    />
  </svg>
);

export default Mines;
