import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import PageShell from "@/components/layout/PageShell";
import RocketArt from "@/components/icons/games/RocketArt";
import minesArt from "@/assets/games/mines-art-clean.webp";
import upgradeArt from "@/assets/games/upgrade-art-clean.webp";

const GAMES = [
  {
    title: "Мины",
    hint: "Открывай клетки, забирай",
    img: minesArt,
    path: "/mines",
    art: "minesArt",
  },
  {
    title: "Апгрейд",
    hint: "Подарок дороже в 1.5–10 раз",
    img: upgradeArt,
    path: "/upgrade",
    art: "upgradeArt",
  },
  {
    title: "Краш",
    hint: "Забери до взрыва",
    icon: RocketArt,
    path: "/crash",
    art: "crashArt",
  },
];

const Games: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell>
        <TopBar />

        <div className={styles.head}>
          <h2>Игры</h2>
          <span>3 игры</span>
        </div>

        <div className={styles.grid}>
          {GAMES.map((game) => {
            const Icon = game.icon;
            return (
            <button
              key={game.title}
              type="button"
              className={`${styles.card} ${game.path ? "" : styles.soon}`}
              disabled={!game.path}
              onClick={() => game.path && navigate(game.path)}
            >
              <span className={`${styles.art} ${styles[game.art]}`}>
                {game.img ? (
                  <img src={game.img} alt={game.title} />
                ) : Icon ? (
                  <Icon />
                ) : null}
              </span>
              <strong>{game.title}</strong>
              <small>{game.hint}</small>
            </button>
            );
          })}
        </div>
    </PageShell>
  );
};
export default Games;
