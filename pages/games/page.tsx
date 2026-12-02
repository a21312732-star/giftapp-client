import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import PageShell from "@/components/layout/PageShell";
import MinesIcon from "@/components/icons/tabs/Mines";
import UpgradeIcon from "@/components/icons/tabs/Upgrade";
import CrashIcon from "@/components/icons/tabs/Crash";

const GAMES = [
  {
    title: "Мины",
    hint: "Открывай клетки, забирай",
    icon: MinesIcon,
    path: "/mines",
  },
  {
    title: "Апгрейд",
    hint: "Подарок дороже в 1.5–10 раз",
    icon: UpgradeIcon,
    path: "/upgrade",
  },
  {
    title: "Краш",
    hint: "Забери до взрыва",
    icon: CrashIcon,
    path: "/crash",
  },
  {
    title: "Плинко",
    hint: "Скоро",
    icon: CrashIcon,
    path: "",
  },
  {
    title: "Монетка",
    hint: "Скоро",
    icon: CrashIcon,
    path: "",
  },
  {
    title: "Слияние подарков",
    hint: "Скоро",
    icon: CrashIcon,
    path: "",
  },
];

const Games: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageShell>
        <TopBar />

        <div className={styles.head}>
          <h2>Игры</h2>
          <span>3 доступно</span>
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
              <span className={styles.emoji}><Icon /></span>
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
