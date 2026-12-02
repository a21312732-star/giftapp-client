import React, { useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import PageShell from "@/components/layout/PageShell";
import {
  usePlayer,
  spendStars,
  addItems,
  removeItem,
} from "@/lib/demo/player";
import { prizes } from "@/lib/demo/prizes";
import { rollOutcome, SMALL_WIN } from "@/lib/games/odds";

const BETS = [50, 100, 250, 500];

const pickPrize = (value: number) => {
  const sorted = [...prizes].sort(
    (a, b) => Math.abs(a.price - value) - Math.abs(b.price - value)
  );
  const close = sorted.filter(
    (prize) => Math.abs(prize.price - value) <= Math.max(30, value * 0.2)
  );
  const pool = close.length ? close : sorted.slice(0, 4);
  return pool[Math.floor(Math.random() * Math.min(pool.length, 6))];
};

const Upgrade: React.FC = () => {
  const { balance, items } = usePlayer();
  const [bet, setBet] = useState(100);
  const [custom, setCustom] = useState("");
  const [mode, setMode] = useState<"stars" | "item">("stars");
  const [itemUid, setItemUid] = useState<string | null>(null);
  const [target, setTarget] = useState(2);
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle] = useState(0);
  const [message, setMessage] = useState("");
  const [win, setWin] = useState<boolean | null>(null);
  const [missing, setMissing] = useState<number | null>(null);
  const [error, setError] = useState("");

  const item = items.find((entry) => entry.uid === itemUid);
  const stake = mode === "item" && item ? item.price : bet;
  const chance = 0.9 / target;
  const payout = Math.round(stake * target);
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * Math.min(1, chance);

  const applyCustom = (value: string) => {
    setCustom(value);
    const parsed = Math.floor(Number(value));
    if (Number.isFinite(parsed) && parsed > 0) setBet(parsed);
  };

  const run = () => {
    if (spinning) return;
    setError("");
    if (mode === "stars") {
      if (bet <= 0) return;
      if (bet > balance) {
        setError(`Недостаточно звёзд: нужно ★${bet}, на балансе ★${balance}`);
        return;
      }
      if (!spendStars(bet)) {
        setError(`Недостаточно звёзд: нужно ★${bet}, на балансе ★${balance}`);
        return;
      }
    } else {
      if (!item) {
        setError("Выбери подарок");
        return;
      }
      if (!removeItem(item.uid)) {
        setError("Подарок не найден");
        return;
      }
      setItemUid(null);
    }

    const kind = rollOutcome();
    const success = kind !== "lose";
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
        const value =
          kind === "small" ? Math.round(stake * SMALL_WIN) : payout;
        const prize = pickPrize(value);
        addItems([
          {
            id: prize.id,
            name: prize.name,
            price: prize.price,
            image: prize.image,
          },
        ]);
        setMessage(
          kind === "small"
            ? `Небольшой плюс: ${prize.name} ★${prize.price}`
            : `Выпало: ${prize.name} ★${prize.price}`
        );
      } else {
        setMissing(gap);
        setMessage(`Не хватило ${gap.toFixed(1)}%`);
      }
    }, 2100);
  };

  const canRun =
    !spinning && (mode === "stars" ? bet > 0 && bet <= balance : Boolean(item));

  return (
    <PageShell>
        <TopBar />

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
            <div className={styles.needle} style={{ transform: `rotate(${angle}deg)` }}>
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
              <small>{mode === "item" ? "Ваш подарок" : "Ваша ставка"}</small>
              <strong>
                {mode === "item" ? item?.name ?? "—" : `★ ${bet}`}
              </strong>
            </div>
            <div className={styles.upArrow}>→</div>
            <div className={styles.upCard}>
              <small>Хочу получить</small>
              <strong>★ {payout}</strong>
            </div>
          </div>

          <div className={styles.segment}>
            <button
              type="button"
              className={mode === "stars" ? styles.segmentActive : styles.segmentMuted}
              onClick={() => setMode("stars")}
            >
              Звёздами
            </button>
            <button
              type="button"
              className={mode === "item" ? styles.segmentActive : styles.segmentMuted}
              onClick={() => setMode("item")}
            >
              Подарком
            </button>
          </div>

          {mode === "item" ? (
            <div className={styles.nftRow}>
              {items.length ? (
                items.slice(0, 12).map((entry) => (
                  <button
                    key={entry.uid}
                    type="button"
                    className={itemUid === entry.uid ? styles.nftActive : styles.nft}
                    onClick={() => setItemUid(entry.uid)}
                  >
                    {entry.image ? <img src={entry.image} alt={entry.name} /> : <span>🎁</span>}
                    <small>★{entry.price}</small>
                  </button>
                ))
              ) : (
                <span className={styles.empty}>В инвентаре пока пусто</span>
              )}
            </div>
          ) : (
            <>
              <div className={styles.row}>
                {BETS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={bet === value ? styles.chipActive : styles.chip}
                    onClick={() => {
                      setBet(value);
                      setCustom("");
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
                onChange={(event) => applyCustom(event.target.value)}
              />
            </>
          )}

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
              aria-label="Множитель"
            />
            <b>×{target}</b>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button className={styles.upButton} type="button" onClick={run} disabled={!canRun}>
            {spinning ? "Крутим…" : "Улучшить"}
            <small>
              шанс {(chance * 100).toFixed(1)}% · ★{payout}
            </small>
          </button>

          {mode === "stars" && bet > balance && (
            <div className={styles.hint}>Пополните баланс, чтобы играть</div>
          )}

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

          <div className={styles.balanceLine}>
            Баланс: ★ {balance} · подарков: {items.length}
          </div>
        </div>
    </PageShell>
  );
};
export default Upgrade;
