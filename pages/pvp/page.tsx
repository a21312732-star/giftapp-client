import React, { useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { usePlayer, spendStars } from "@/lib/demo/player";
import { usePvpGame, joinPvp } from "@/lib/demo/pvpStore";

const PvP: React.FC = () => {
  const { balance } = usePlayer();
  const { phase, countdown, participants, winner } = usePvpGame();
  const [bet, setBet] = useState(1);

  const joined = participants.some((player) => player.id === "me");
  const bank = participants.reduce((sum, player) => sum + player.bet, 0);
  const online = participants.length > 0;

  const join = () => {
    if (joined) return;
    if (!spendStars(bet)) return;
    joinPvp({ id: "me", name: "Вы", bet });
  };

  const total = bank || 1;

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.bankRow}>
          <span className={styles.bankPill}>БАНК ★ {bank}</span>
          <span className={styles.playersPill}>
            {online ? `Онлайн: ${participants.length}` : "Нет игроков онлайн"}
          </span>
        </div>

        <div className={styles.wheelWrap}>
          <div className={styles.wheelGlow} />
          <div className={styles.wheel} />
          <div className={styles.wheelCenter}>
            <strong>{online ? countdown : "—"}</strong>
            <span>{online ? "до старта" : "ожидание"}</span>
          </div>
          <div className={styles.pointer}>▼</div>
        </div>

        {winner && (
          <div className={styles.winnerBanner}>
            Победил {winner.name} · +{winner.amount} ★
          </div>
        )}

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
            <span>{participants.length} игроков</span>
            <span className={styles.hash}>
              {phase === "spinning" ? "Раунд идёт" : "ROLL #9336091"}
            </span>
          </div>

          {participants.length === 0 && (
            <div className={styles.emptyPlayers}>
              Пока никого нет онлайн — сделайте ставку, чтобы начать раунд
            </div>
          )}

          {participants.map((player) => (
            <div className={styles.player} key={player.id}>
              <span className={styles.avatar} style={{ background: "#37b24d33", color: "#37b24d" }}>
                {player.name.slice(0, 2).toUpperCase()}
              </span>
              <div className={styles.playerInfo}>
                <strong>{player.name}</strong>
                <small>{player.bet} ★</small>
              </div>
              <div className={styles.chance}>
                <span>{Math.round((player.bet / total) * 100)}%</span>
                <div className={styles.chanceBar}>
                  <div
                    className={styles.chanceFill}
                    style={{
                      width: `${Math.round((player.bet / total) * 100)}%`,
                      background: "#37b24d",
                    }}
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
