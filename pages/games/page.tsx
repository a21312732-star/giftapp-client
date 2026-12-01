import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import WebApp from "@/lib/telegram";

const BETA_START = 1000;

type GameId = "hub" | "coin" | "mines" | "plinko" | "upgrade";

const GAMES: Array<{
  id: GameId;
  title: string;
  emoji: string;
  hint: string;
  online: number;
  soon?: boolean;
}> = [
  { id: "coin", title: "Монетка", emoji: "🪙", hint: "50 на 50, удвоение", online: 159 },
  { id: "mines", title: "Мины", emoji: "💣", hint: "Открывай клетки, забирай", online: 66 },
  { id: "plinko", title: "Plinko", emoji: "🔻", hint: "Шарик и множители", online: 22 },
  { id: "upgrade", title: "Апгрейд", emoji: "⬆️", hint: "Дороже в 1.5–10 раз", online: 458 },
  { id: "hub", title: "Рейс", emoji: "🏁", hint: "Множитель растёт", online: 106, soon: true },
  { id: "hub", title: "Шторм", emoji: "🌪", hint: "Краш-игра", online: 23, soon: true },
  { id: "hub", title: "Особняк", emoji: "🏚", hint: "Шаги по этажам", online: 27, soon: true },
  { id: "hub", title: "Gift Merge", emoji: "🧩", hint: "Слияние подарков", online: 27, soon: true },
  { id: "hub", title: "Арена", emoji: "⚔️", hint: "PvP-дуэли", online: 14, soon: true },
  { id: "hub", title: "Блэкджек", emoji: "🃏", hint: "21 очко", online: 21, soon: true },
];

const BETS = [50, 100, 250, 500];

const userId = WebApp.initDataUnsafe?.user?.id;
const KEY = `gifter_beta_${userId ?? "guest"}`;

const loadBeta = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const value = Number(raw);
      if (Number.isFinite(value)) return value;
    }
  } catch {
    /* noop */
  }
  return BETA_START;
};

const Games: React.FC = () => {
  const [balance, setBalance] = useState(loadBeta);
  const [view, setView] = useState<GameId>("hub");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, String(balance));
    } catch {
      /* noop */
    }
  }, [balance]);

  const reset = () => setBalance(BETA_START);

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.betaBar}>
          <span className={styles.betaBadge}>БЕТА</span>
          <span>
            Виртуальные звёзды. Реальный баланс не тратится, вывод и продажа
            недоступны.
          </span>
        </div>

        <div className={styles.balanceRow}>
          <div>
            <small>Бета-баланс</small>
            <strong>★ {balance}</strong>
          </div>
          <button type="button" className={styles.reset} onClick={reset}>
            Сбросить
          </button>
        </div>

        {view === "hub" ? (
          <div className={styles.grid}>
            {GAMES.map((game) => (
              <button
                key={`${game.id}-${game.title}`}
                type="button"
                className={`${styles.card} ${game.soon ? styles.cardSoon : ""}`}
                disabled={game.soon}
                onClick={() => setView(game.id)}
              >
                <span className={styles.cardEmoji}>{game.emoji}</span>
                <strong>{game.title}</strong>
                <small>{game.hint}</small>
                <span className={styles.online}>
                  {game.soon ? "скоро" : `${game.online} играют`}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.play}>
            <button
              type="button"
              className={styles.back}
              onClick={() => setView("hub")}
            >
              ← Все игры
            </button>

            {view === "coin" && (
              <Coin balance={balance} setBalance={setBalance} />
            )}
            {view === "mines" && (
              <Mines balance={balance} setBalance={setBalance} />
            )}
            {view === "plinko" && (
              <Plinko balance={balance} setBalance={setBalance} />
            )}
            {view === "upgrade" && (
              <Upgrade balance={balance} setBalance={setBalance} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- Монетка ---------------- */

const Coin: React.FC<{
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
}> = ({ balance, setBalance }) => {
  const [bet, setBet] = useState(100);
  const [log, setLog] = useState<string[]>([]);

  const flip = (side: "heads" | "tails") => {
    if (bet > balance) return;
    const win = Math.random() < 0.5 ? "heads" : "tails";
    const ok = win === side;
    setBalance((value) => value - bet + (ok ? bet * 2 : 0));
    setLog((list) =>
      [
        `${ok ? "Выигрыш" : "Проигрыш"} · ${win === "heads" ? "орёл" : "решка"} · ★${bet}`,
        ...list,
      ].slice(0, 8)
    );
  };

  return (
    <div className={styles.panel}>
      <h2>Монетка</h2>
      <BetRow bet={bet} setBet={setBet} balance={balance} />
      <div className={styles.row}>
        <button className={styles.bigBtn} onClick={() => flip("heads")}>
          Орёл
        </button>
        <button className={styles.bigBtn} onClick={() => flip("tails")}>
          Решка
        </button>
      </div>
      <Log items={log} />
    </div>
  );
};

/* ---------------- Мины ---------------- */

const MINES = 3;

const Mines: React.FC<{
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
}> = ({ balance, setBalance }) => {
  const [bet, setBet] = useState(100);
  const [active, setActive] = useState(false);
  const [mineSet, setMineSet] = useState<number[]>([]);
  const [opened, setOpened] = useState<number[]>([]);
  const [lost, setLost] = useState(false);

  const multiplier = useMemo(() => {
    let m = 1;
    for (let i = 0; i < opened.length; i += 1) {
      m *= (25 - i) / (25 - MINES - i);
    }
    return m;
  }, [opened.length]);

  const start = () => {
    if (bet > balance) return;
    setBalance((value) => value - bet);
    const mines = new Set<number>();
    while (mines.size < MINES) mines.add(Math.floor(Math.random() * 25));
    setMineSet([...mines]);
    setOpened([]);
    setLost(false);
    setActive(true);
  };

  const pick = (index: number) => {
    if (!active || opened.includes(index)) return;
    if (mineSet.includes(index)) {
      setLost(true);
      setActive(false);
      setOpened((list) => [...list, index]);
      return;
    }
    setOpened((list) => [...list, index]);
  };

  const cashOut = () => {
    if (!active || !opened.length) return;
    setBalance((value) => value + Math.round(bet * multiplier));
    setActive(false);
  };

  return (
    <div className={styles.panel}>
      <h2>Мины</h2>
      <BetRow bet={bet} setBet={setBet} balance={balance} />
      <div className={styles.stats}>
        <span>Множитель: ×{multiplier.toFixed(2)}</span>
        <span>Мин: {MINES}</span>
      </div>
      <div className={styles.minesGrid}>
        {Array.from({ length: 25 }, (_, index) => {
          const isOpened = opened.includes(index);
          const isMine = lost && mineSet.includes(index);
          return (
            <button
              key={index}
              type="button"
              className={`${styles.mineCell} ${isOpened ? styles.mineSafe : ""} ${
                isMine ? styles.mineBomb : ""
              }`}
              onClick={() => pick(index)}
              disabled={!active || isOpened}
            >
              {isMine ? "💣" : isOpened ? "💎" : ""}
            </button>
          );
        })}
      </div>
      <div className={styles.row}>
        {!active ? (
          <button className={styles.bigBtn} onClick={start}>
            Играть
          </button>
        ) : (
          <button className={styles.bigBtn} onClick={cashOut}>
            Забрать ×{multiplier.toFixed(2)}
          </button>
        )}
      </div>
    </div>
  );
};

/* ---------------- Plinko ---------------- */

const PLINKO_SLOTS = [0.2, 0.5, 1, 1.5, 3, 1.5, 1, 0.5, 0.2];

const Plinko: React.FC<{
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
}> = ({ balance, setBalance }) => {
  const [bet, setBet] = useState(100);
  const [result, setResult] = useState<number | null>(null);
  const [slot, setSlot] = useState<number | null>(null);

  const drop = () => {
    if (bet > balance) return;
    const index = Math.floor(Math.random() * PLINKO_SLOTS.length);
    const mult = PLINKO_SLOTS[index];
    setBalance((value) => value - bet + Math.round(bet * mult));
    setResult(mult);
    setSlot(index);
  };

  return (
    <div className={styles.panel}>
      <h2>Plinko</h2>
      <BetRow bet={bet} setBet={setBet} balance={balance} />
      <div className={styles.plinko}>
        {PLINKO_SLOTS.map((mult, index) => (
          <span
            key={index}
            className={`${styles.slot} ${
              slot === index ? styles.slotActive : ""
            }`}
          >
            ×{mult}
          </span>
        ))}
      </div>
      {result !== null && (
        <div className={styles.result}>Выпало ×{result}</div>
      )}
      <button className={styles.bigBtn} type="button" onClick={drop}>
        Опустить шарик
      </button>
    </div>
  );
};

/* ---------------- Апгрейд ---------------- */

const Upgrade: React.FC<{
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
}> = ({ balance, setBalance }) => {
  const [bet, setBet] = useState(100);
  const [target, setTarget] = useState(2);
  const [message, setMessage] = useState("");

  const chance = 0.9 / target;

  const run = () => {
    if (bet > balance) return;
    const win = Math.random() < chance;
    setBalance((value) => value - bet + (win ? Math.round(bet * target) : 0));
    setMessage(
      win
        ? `Успех! +${Math.round(bet * target)}★`
        : `Не повезло, −${bet}★`
    );
  };

  return (
    <div className={styles.panel}>
      <h2>Апгрейд</h2>
      <BetRow bet={bet} setBet={setBet} balance={balance} />
      <div className={styles.row}>
        {[1.5, 2, 5, 10].map((mult) => (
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
      <div className={styles.stats}>
        <span>Шанс: {(chance * 100).toFixed(1)}%</span>
        <span>Выигрыш: ★{Math.round(bet * target)}</span>
      </div>
      <button className={styles.bigBtn} type="button" onClick={run}>
        Апгрейд
      </button>
      {message && <div className={styles.result}>{message}</div>}
    </div>
  );
};

/* ---------------- Общие ---------------- */

const BetRow: React.FC<{
  bet: number;
  setBet: (value: number) => void;
  balance: number;
}> = ({ bet, setBet, balance }) => (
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
);

const Log: React.FC<{ items: string[] }> = ({ items }) => (
  <div className={styles.log}>
    {items.map((item, index) => (
      <span key={index}>{item}</span>
    ))}
  </div>
);

export default Games;
