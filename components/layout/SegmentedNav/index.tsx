import React from "react";
import { Link } from "react-router-dom";
import styles from "./styles.module.scss";

type Tab = "profile" | "history" | "rating";

const items: { id: Tab; label: string; to: string }[] = [
  { id: "profile", label: "Профиль", to: "/profile" },
  { id: "history", label: "История", to: "/recent" },
  { id: "rating", label: "Рейтинг", to: "/leaderboard" },
];

export const SegmentedNav: React.FC<{ active: Tab }> = ({ active }) => (
  <div className={styles.segmented}>
    {items.map((item) =>
      item.id === active ? (
        <span className={styles.active} key={item.id}>
          {item.label}
        </span>
      ) : (
        <Link className={styles.segment} to={item.to} key={item.id}>
          {item.label}
        </Link>
      )
    )}
  </div>
);

export default SegmentedNav;
