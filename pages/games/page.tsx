import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import WebApp from "@/lib/telegram";
import constant from "@/constants";
import { usePlayer } from "@/lib/demo/player";
import { rollOutcome, SMALL_WIN } from "@/lib/games/odds";

const BETA_START = Number.POSITIVE_INFINITY;

type GameId = "hub" | "coin" | "mines" | "plinko" | "upgrade";

const GAMES: Array<{
  id: GameId;
  title: string;
  emoji: string;
  hint: string;
  online: number;
  tint: string;
  badge?: string;
  soon?: boolean;
}> = [
  {
    id: "upgrade",
    title: "Апгрейд",
    emoji: "⬆️",
    hint: "Дороже в 1.5–10 раз",
    online: 458,
    tint: "linear-gradient(160deg,#0f3323,#04120d)",
  },
  {
    id: "coin",
    title: "Монетка",
    emoji: "🪙",
    hint: "50 на 50, удвоение",
    online: 159,
    tint: "linear-gradient(160deg,#123a24,#05140f)",
  },
  {
    id: "mines",
    title: "Мины",
    emoji: "💣",
    hint: "Открывай клетки",
    online: 66,
    tint: "linear-gradient(160deg,#0c2e1f,#04120d)",
  },
  {
    id: "plinko",
    title: "Plinko",
    emoji: "🔻",
    hint: "Шарик и множители",
    online: 22,
    tint: "linear-gradient(160deg,#10331f,#04120e)",
  },
  {
    id: "hub",
    title: "Рейс",
    emoji: "🏁",
    hint: "Множитель растёт",
    online: 106,
    tint: "linear-gradient(160deg,#0d2f22,#04110c)",
    soon: true,
  },
  {
    id: "hub",
    title: "Шторм",
    emoji: "🌪",
    hint: "Краш-игра",
    online: 23,
    tint: "linear-gradient(160deg,#123623,#04120e)",
    soon: true,
  },
  {
    id: "hub",
    title: "Особняк",
    emoji: "🏚",
    hint: "Шаги по этажам",
    online: 27,
    tint: "linear-gradient(160deg,#0e2f1e,#04110c)",
    soon: true,
  },
  {
    id: "hub",
    title: "Gift Merge",
    emoji: "🧩",
    hint: "Слияние подарков",
    online: 27,
    tint: "linear-gradient(160deg,#103522,#04110d)",
    badge: "PvP",
    soon: true,
  },
  {
    id: "hub",
    title: "Арена",
    emoji: "⚔️",
    hint: "PvP-дуэли",
    online: 14,
    tint: "linear-gradient(160deg,#0f3320,#04110c)",
    badge: "PvP",
    soon: true,
  },
  {
    id: "hub",
    title: "Блэкджек",
    emoji: "🃏",
    hint: "21 очко",
    online: 21,
    tint: "linear-gradient(160deg,#113824,#05130e)",
    soon: true,
  },
];

const BETS = [50, 100, 250, 500];

const userId = WebApp.initDataUnsafe?.user?.id;
const KEY = `gifter_beta_${userId ?? "guest"}`;

const loadBeta = () => Number.POSITIVE_INFINITY;

const fmt = (value: number) =>
  Number.isFinite(value) ? String(value) : "∞";

const Games: React.FC = () => {
  const [balance, setBalance] = useState(loadBeta);
  const [view, setView] = useState<GameId>("hub");
  const [drops, setDrops] = useState<Array<{ name: string; item: string; price: number }>>([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(KEY, String(balance));
    } catch {
      /* noop */
    }
  }, [balance]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`${constant.API_URL}/api/drops/recent`);
        const data = await res.json();
        if (alive && data?.ok && Array.isArray(data.drops)) setDrops(data.drops);
      } catch {
        /* noop */
      }
    };
    void load();
    const timer = window.setInterval(load, 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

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

        <div className={styles.balanceCard}>
          <div className={styles.balanceMain}>
            <small>Бета-баланс</small>
            <strong>★ {fmt(balance)}</strong>
          </div>
          <button
            type="button"
            className={styles.topupBtn}
            onClick={() => navigate("/topup")}
          >
            Пополнить
          </button>
          <button
            type="button"
            className={styles.reset}
            onClick={() => setBalance(BETA_START)}
          >
            Сброс
          </button>
        </div>

        <div className={styles.ticker}>
          <span className={styles.tickerLabel}>LIVE</span>
          <div className={styles.tickerTrack}>
            {drops.length ? (
              drops.map((drop, index) => (
                <span key={index} className={styles.tickerItem}>
                  <b>{drop.name}</b> · {drop.item} · ★{drop.price}
                </span>
              ))
            ) : (
              <span className={styles.tickerItem}>Ждём выигрышей…</span>
            )}
          </div>
        </div>

        {view === "hub" ? (
          <>
            <div className={styles.sectionHead}>
              <h2>Игры</h2>
              <span>{GAMES.filter((g) => !g.soon).length} доступно</span>
            </div>

            <div className={styles.grid}>
              {GAMES.map((game) => (
                <button
                  key={`${game.id}-${game.title}`}
                  type="button"
                  className={`${styles.card} ${game.soon ? styles.cardSoon : ""}`}
                  style={{ background: game.tint }}
                  disabled={game.soon}
                  onClick={() => setView(game.id)}
                >
                  {game.badge && <span className={styles.cardBadge}>{game.badge}</span>}
                  <span className={styles.cardEmoji}>{game.emoji}</span>
                  <strong>{game.title}</strong>
                  <small>{game.hint}</small>
                  <span className={styles.online}>
                    {game.soon ? "скоро" : `${game.online} играют`}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className={styles.play}>
            <button
              type="button"
              className={styles.back}
              onClick={() => setView("hub")}
            >
              ← Все игры
            </button>

            {view === "coin" && <Coin balance={balance} setBalance={setBalance} />}
            {view === "mines" && <Mines balance={balance} setBalance={setBalance} />}
            {view === "plinko" && <Plinko balance={balance} setBalance={setBalance} />}
            {view === "upgrade" && (
              <Upgrade balance={balance} setBalance={setBalance} />
            )}
          </div>
        )}
      </div>

      <div className={styles.bottomNav}>
        {[
          { label: "Игры", icon: "🎮", path: "/games" },
          { label: "Кейсы", icon: "🎁", path: "/store" },
          { label: "Задания", icon: "📋", path: "/tasks" },
          { label: "Бонусы", icon: "💎", path: "/topup" },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            className={
              item.path === "/games" ? styles.navItemActive : styles.navItem
            }
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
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
    const kind = rollOutcome();
    const win = kind === "lose" ? (side === "heads" ? "tails" : "heads") : side;
    const ok = kind !== "lose";
    const payout = kind === "small" ? Math.round(bet * SMALL_WIN) : bet * 2;
    setBalance((value) => value - bet + (ok ? payout : 0));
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

const Mines: React.FC<{
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
}> = ({ balance, setBalance }) => {
  const [bet, setBet] = useState(100);
  const [minesCount, setMinesCount] = useState(3);
  const [active, setActive] = useState(false);
  const [mineSet, setMineSet] = useState<number[]>([]);
  const [opened, setOpened] = useState<number[]>([]);
  const [lost, setLost] = useState(false);
  const [fateSafe, setFateSafe] = useState(0);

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
    if (bet > balance) return;
    setBalance((value) => value - bet);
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
    setBalance((value) => value + Math.round(bet * multiplier));
    setActive(false);
  };

  return (
    <div className={styles.mines}>
      <div className={styles.minesTop}>
        <span className={styles.minesChip}>×{multiplier.toFixed(2)} ★{bet}</span>
        <span className={styles.minesChipGhost}>
          ×{nextMultiplier.toFixed(2)} ★{bet}
        </span>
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
              {isMine ? <Bomb /> : isOpened ? <Diamond /> : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.segment}>
        <span className={styles.segmentActive}>Звёздами</span>
        <span className={styles.segmentMuted}>Подарком</span>
      </div>

      <div className={styles.betBox}>
        <div className={styles.betValue}>
          <span className={styles.betStar}>★</span> {fmt(bet)}
        </div>
        <div className={styles.betQuick}>
          <button type="button" onClick={() => setBet(Math.max(50, Math.round(bet / 2)))}>½</button>
          <button type="button" onClick={() => setBet(Math.min(balance, bet * 2))}>2×</button>
          <button type="button" onClick={() => setBet(Math.min(5000, Math.floor(balance)))}>МАКС</button>
        </div>
      </div>

      <div className={styles.minesRow}>
        <button
          type="button"
          className={styles.minesStep}
          onClick={() => setMinesCount(Math.max(1, minesCount - 1))}
        >
          −
        </button>
        <span className={styles.minesCount}>💣 {minesCount}</span>
        <button
          type="button"
          className={styles.minesStep}
          onClick={() => setMinesCount(Math.min(24, minesCount + 1))}
        >
          +
        </button>
        <span className={styles.modeChip}>Ручная</span>
        <span className={styles.modeChipMuted}>Авто</span>
      </div>

      {!active ? (
        <button className={styles.startBtn} type="button" onClick={start}>
          Начать игру
        </button>
      ) : (
        <button className={styles.startBtn} type="button" onClick={cashOut}>
          Забрать ★{Math.round(bet * multiplier)}
        </button>
      )}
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
    const kind = rollOutcome();
    const mult = kind === "lose" ? 0.2 : kind === "small" ? SMALL_WIN : 3;
    const index = PLINKO_SLOTS.indexOf(mult);
    setBalance((value) => value - bet + Math.round(bet * mult));
    setResult(mult);
    setSlot(index >= 0 ? index : Math.floor(Math.random() * PLINKO_SLOTS.length));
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
      {result !== null && <div className={styles.result}>Выпало ×{result}</div>}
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
  const { items } = usePlayer();
  const [bet, setBet] = useState(100);
  const [target, setTarget] = useState(2);
  const [message, setMessage] = useState("");
  const [win, setWin] = useState<boolean | null>(null);
  const [missing, setMissing] = useState<number | null>(null);
  const [mode, setMode] = useState<"stars" | "nft">("stars");
  const [nftUid, setNftUid] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle] = useState(0);

  const chance = 0.9 / target;
  const payout = Math.round(bet * target);
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * Math.min(1, chance);

  const nft = items.find((item) => item.uid === nftUid);
  const stake = mode === "nft" && nft ? nft.price : bet;

  const run = () => {
    if (spinning) return;
    if (mode === "stars" && bet > balance) return;
    const kind = rollOutcome();
    const success = kind !== "lose";
    // Land inside the filled arc on a win and just past its edge on a loss.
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
        const prize =
          kind === "small" ? Math.round(stake * SMALL_WIN) : Math.round(stake * target);
        setBalance((value) => value + prize - (mode === "stars" ? stake : 0));
        setMessage(
          kind === "small" ? `Небольшой плюс: +${prize}★` : `Успех! +${prize}★`
        );
      } else {
        if (mode === "stars") setBalance((value) => value - stake);
        setMissing(gap);
        setMessage(`Не хватило ${gap.toFixed(1)}%`);
      }
    }, 2100);
  };

  return (
    <div className={styles.up}>
      <div className={styles.upDial}>
        <svg viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            className={styles.dialTrack}
            strokeWidth="12"
            fill="none"
          />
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
        <div className={styles.dialCenter}>
          <span>×{target}</span>
          <small>цель</small>
        </div>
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
          className={mode === "nft" ? styles.segmentActive : styles.segmentMuted}
          onClick={() => setMode("nft")}
        >
          Подарком
        </button>
      </div>

      {mode === "nft" && (
        <div className={styles.nftRow}>
          {items.length ? (
            items.slice(0, 12).map((item) => (
              <button
                key={item.uid}
                type="button"
                className={nftUid === item.uid ? styles.nftActive : styles.nft}
                onClick={() => setNftUid(item.uid)}
              >
                {item.image ? <img src={item.image} alt={item.name} /> : <span>🎁</span>}
                <small>★{item.price}</small>
              </button>
            ))
          ) : (
            <span className={styles.tickerItem}>В инвентаре пока пусто</span>
          )}
        </div>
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

      <button
        className={styles.upButton}
        type="button"
        onClick={run}
        disabled={spinning || (mode === "stars" ? bet > balance : !nft)}
      >
        {spinning ? "Крутим…" : "Улучшить"}
        <small>
          шанс {(chance * 100).toFixed(1)}% · ★{Math.round(stake * target)}
          {mode === "nft" ? " · бета: подарок не списывается" : ""}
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
    </div>
  );
};

const Bomb: React.FC = () => (
  <svg viewBox="0 0 100 100" className={styles.bomb} aria-hidden="true">
    <circle cx="46" cy="62" r="27" fill="#16171d" stroke="#050608" strokeWidth="5" />
    <circle cx="46" cy="62" r="21" fill="#23242c" opacity="0.75" />
    <ellipse cx="37" cy="51" rx="6" ry="9" fill="#ffffff" opacity="0.85" />
    <ellipse cx="33" cy="66" rx="3" ry="4.5" fill="#ffffff" opacity="0.6" />
    <path
      d="M64 44 C72 35 70 26 62 21"
      fill="none"
      stroke="#0a0a0d"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M64 44 C72 35 70 26 62 21"
      fill="none"
      stroke="#c9a06a"
      strokeWidth="5"
      strokeLinecap="round"
    />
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
