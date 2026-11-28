import React, { useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";

const starterTasks = [
  {
    emoji: "🎁",
    color: "#f2547d",
    title: "Открыть Gifter",
    subtitle: "Откройте приложение и заберите бесплатный кейс",
    reward: 1,
  },
  {
    emoji: "🔔",
    color: "#f2a33c",
    title: "Подписаться на канал",
    subtitle: "Подпишитесь и получите звезду",
    reward: 1,
  },
  {
    emoji: "👥",
    color: "#4a9df2",
    title: "Вступить в чат",
    subtitle: "Вступите в чат и получите звезду",
    reward: 1,
  },
  {
    emoji: "🎟️",
    color: "#37b24d",
    title: "Пригласить друга",
    subtitle: "Получите билет на промо-кейс",
    reward: 1,
  },
];

const dailyTasks = [
  { emoji: "📅", title: "Заходи 7 дней подряд", progress: 1, total: 7 },
  { emoji: "🎁", title: "Открой 15 кейсов", progress: 0, total: 15 },
  { emoji: "🚀", title: "Сыграй в краш 10 раз", progress: 0, total: 10 },
  { emoji: "⚔️", title: "Сыграй 5 раз в PvP", progress: 0, total: 5 },
];

const achievements = [
  { emoji: "🌱", title: "Вылупи питомца", progress: 1, total: 1, ready: true },
  { emoji: "🐸", title: "Вырасти питомца до лягушонка", progress: 0, total: 2, reward: 100 },
];

const Progress: React.FC<{ value: number; total: number }> = ({
  value,
  total,
}) => (
  <div className={styles.progress}>
    <div
      className={styles.progressFill}
      style={{ width: `${Math.min(100, (value / total) * 100)}%` }}
    />
  </div>
);

const Tasks: React.FC = () => {
  const [done, setDone] = useState<string[]>([]);

  const complete = (title: string) => {
    setDone((prev) => (prev.includes(title) ? prev : [...prev, title]));
  };

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <section className={styles.section}>
          <h2>Задания</h2>
          <div className={styles.panel}>
            {starterTasks.map((task) => (
              <div
                className={styles.row}
                key={task.title}
                onClick={() => complete(task.title)}
              >
                <span
                  className={styles.rowIcon}
                  style={{ background: `${task.color}22`, color: task.color }}
                >
                  {task.emoji}
                </span>
                <div className={styles.rowBody}>
                  <strong>{task.title}</strong>
                  <small>{task.subtitle}</small>
                </div>
                <span className={done.includes(task.title) ? styles.rewardDone : styles.reward}>
                  {done.includes(task.title) ? "✓" : `★ +${task.reward}`}
                </span>
                <span className={styles.chevron}>›</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>Задания дня</h2>
          <div className={styles.panel}>
            {dailyTasks.map((task) => (
              <div className={styles.row} key={task.title}>
                <span className={styles.rowIconGold}>{task.emoji}</span>
                <div className={styles.rowBody}>
                  <strong>{task.title}</strong>
                  <Progress value={task.progress} total={task.total} />
                  <small>
                    {task.progress}/{task.total}
                  </small>
                </div>
                <span className={styles.reward}>★ +1</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>Достижения</h2>
          <div className={styles.panel}>
            {achievements.map((item) => (
              <div className={styles.row} key={item.title}>
                <span className={styles.rowIconGreen}>{item.emoji}</span>
                <div className={styles.rowBody}>
                  <strong>{item.title}</strong>
                  <Progress value={item.progress} total={item.total} />
                  <small>
                    {item.progress}/{item.total}
                  </small>
                </div>
                {item.ready ? (
                  <button className={styles.claim} type="button">
                    Забрать
                  </button>
                ) : (
                  <span className={styles.reward}>★ +{item.reward}</span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2>Рефералы</h2>
          <div className={styles.panel}>
            <div className={styles.statRow}>
              <span>Приглашено друзей</span>
              <strong>0</strong>
            </div>
            <div className={styles.statRow}>
              <span>Забрано</span>
              <strong>0 ★</strong>
            </div>
            <div className={styles.statRow}>
              <span>Копилка</span>
              <strong>0.0 ★</strong>
            </div>
            <p className={styles.hint}>
              Когда ваш друг пополнит баланс, вы получите 10% от суммы в копилку.
            </p>
            <div className={styles.actions}>
              <button className={styles.primary} type="button">
                Пригласить
              </button>
              <button className={styles.secondary} type="button">
                Копировать ссылку
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Tasks;
