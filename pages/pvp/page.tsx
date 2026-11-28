import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { usePlayer, spendStars } from "@/lib/demo/player";

const players = [
  { id: 1, name: "ароса", bet: 1, chance: 33, color: "#f2547d" },
  { id: 2, name: "@holy", bet: 1, chance: 33, color: "#4a9df2" },
  { id: 3, name: "@milky", bet: 1, chance: 34, color: "#f2a33c" },
];

const PvP: React.FC = () => {
  const [seconds, setSeconds] = useState(11);
  const [rotation, setRotation] = useState(0);
  const [bet, setBet] = useState(1);
  const [joined, setJoined] = useState(false);
  const { balance } = usePlayer();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((value) => (value <= 1 ? 15 : value - 1));
    }, 1000);
    const spin = window.setInterval(() => {
      setRotation((value) => value + 1.5);
    }, 40);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(spin);
    };
  }, []);

  const join = () => {
    if (joined) return;
    if (!spendStars(bet)) return;
    setJoined(true);
  };

  const bank = players.reduce((sum, player) => sum + player.bet, 0) + (joined ? bet : 0);

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.bankRow}>
          <span className={styles.bankPill}>БАНК ★ {bank}</span>
          <span className={styles.playersPill}>{players.length + (joined ? 1 : 0)} игроков</span>
        </div>

        <div className={styles.wheelWrap}>
          <div className={styles.wheelGlow} />
          <div className={styles.wheel} style={{ transform: `rotate(${rotation}deg)` }} />
          <div className={styles.wheelCenter}>
            <strong>{seconds}</strong>
            <span>до старта</span>
          </div>
          <div className={styles.pointer}>▼</div>
        </div>

        <div className={styles.betPanel}>
          <div className={styles.betRow}>
            <span className={styles.betLabel}>★ Звёзды</span>
            <input
              className={styles.betInput}
              value={bet}
              onChange={(event) => setBet(Number(event.target.value) || 0)}
            />
            <button className={styles.place} type="button" onClick={join}>
              {joined ? "В игре" : "Поставить"}
            </button>
          </div>
          <button className={styles.giftsButton} type="button">
            + Поставить подарки
          </button>
          <div className={styles.balance}>Баланс: {balance} ★</div>
        </div>

        <div className={styles.playersBlock}>
          <div className={styles.playersHead}>
            <span>1 игроков</span>
            <span className={styles.hash}>ROLL #9336091</span>
          </div>
          {[{ id: 0, name: "Вы", bet: joined ? bet : 0, chance: joined ? 34 : 0, color: "#37b24d" }, ...players].map((player) => (
            <div className={styles.player} key={player.id}>
              <span className={styles.avatar} style={{ background: `${player.color}33`, color: player.color }}>
                {player.name.slice(0, 2).toUpperCase()}
              </span>
              <div className={styles.playerInfo}>
                <strong>{player.name}</strong>
                <small>{player.bet} ★</small>
              </div>
              <div className={styles.chance}>
                <span>{player.chance}%</span>
                <div className={styles.chanceBar}>
                  <div
                    className={styles.chanceFill}
                    style={{ width: `${player.chance}%`, background: player.color }}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className={styles.fair}>🔒 Честная игра · Hash 363056…1966e</div>
        </div>
      </div>
    </div>
  );
};

export default PvP;
