import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import PageShell from "@/components/layout/PageShell";
import RocketArt from "@/components/icons/games/RocketArt";
import MinesIcon from "@/components/icons/games/MinesArt";
import UpgradeIcon from "@/components/icons/games/Helmet";

const GAMES = [
  {
    title: "Мины",
    hint: "Открывай клетки, забирай",
    icon: MinesIcon,
    path: "/mines",
    art: "minesArt",
  },
  {
    title: "Апгрейд",
    hint: "Подарок дороже в 1.5–10 раз",
    icon: UpgradeIcon,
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
