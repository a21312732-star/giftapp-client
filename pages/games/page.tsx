import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";

const GAMES = [
  {
    title: "Мины",
    hint: "Открывай клетки, забирай",
    emoji: "💣",
    path: "/mines",
  },
  {
    title: "Апгрейд",
    hint: "Подарок дороже в 1.5–10 раз",
    emoji: "⬆️",
    path: "/upgrade",
  },
  {
    title: "Краш",
    hint: "Забери до взрыва",
    emoji: "📈",
    path: "/crash",
  },
  {
    title: "Plinko",
    hint: "Скоро",
    emoji: "🔻",
    path: "",
  },
  {
    title: "Монетка",
    hint: "Скоро",
    emoji: "🪙",
    path: "",
  },
  {
    title: "Gift Merge",
    hint: "Скоро",
    emoji: "🧩",
    path: "",
  },
];

const Games: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.head}>
          <h2>Игры</h2>
          <span>3 доступно</span>
        </div>

        <div className={styles.grid}>
          {GAMES.map((game) => (
            <button
              key={game.title}
              type="button"
              className={`${styles.card} ${game.path ? "" : styles.soon}`}
              disabled={!game.path}
              onClick={() => game.path && navigate(game.path)}
            >
              <span className={styles.emoji}>{game.emoji}</span>
              <strong>{game.title}</strong>
              <small>{game.hint}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Games;
