import React, { useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import constant from "@/constants";
import { claimTask, usePlayer, applyServerState } from "@/lib/demo/player";
import { checkTask } from "@/lib/serverApi";
import { shareReferral } from "@/lib/referral";

type IconName =
  | "gift"
  | "bell"
  | "users"
  | "userPlus"
  | "calendar"
  | "box"
  | "crash"
  | "star";

const glyphs: Record<IconName, React.ReactNode> = {
  gift: (
    <>
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M3 12h18M12 8v13" />
      <path d="M8 8c-2 0-3-1-3-2s1-2 2-2 3 2 4 4M16 8c2 0 3-1 3-2s-1-2-2-2-3 2-4 4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
      <path d="M10.3 21a2 2 0 003.4 0" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 6.2a3.2 3.2 0 010 6M18 20c0-2.6-1.2-4.4-3-5.2" />
    </>
  ),
  userPlus: (
    <>
      <circle cx="10" cy="8" r="3.2" />
      <path d="M4 20c0-3.3 2.7-5.5 6-5.5 1.5 0 2.9.4 4 1.2" />
      <path d="M18 14v6M15 17h6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  box: (
    <>
      <path d="M21 8l-9-4-9 4 9 4 9-4z" />
      <path d="M3 8v8l9 4 9-4V8" />
      <path d="M12 12v8" />
    </>
  ),
  crash: (
    <>
      <circle cx="11" cy="14" r="6.5" />
      <path d="M16 8l2-2M18 5l2 1M20 8l1-2M11 7V5" />
    </>
  ),
  star: (
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" />
  ),
};

const TaskIcon: React.FC<{ name: IconName }> = ({ name }) => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#ffffff"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {glyphs[name]}
  </svg>
);

const starterTasks: Array<{
  id: string;
  icon: IconName;
  color: string;
  title: string;
  subtitle: string;
  reward: number;
  action: "open" | "channel" | "chat" | "invite";
  link?: string;
}> = [
  {
    id: "open",
    icon: "gift",
    color: "#ef5b8b",
    title: "Открыть GiftStar",
    subtitle: "Забери бесплатный кейс",
    reward: 1,
    action: "open",
  },
  {
    id: "channel",
    icon: "bell",
    color: "#f5a623",
    title: "Подписаться на канал",
    subtitle: "Подпишись и получи звезду",
    reward: 1,
    action: "channel",
    link: constant.TELEGRAM_CHANNEL,
  },
  {
    id: "chat",
    icon: "users",
    color: "#4a9df2",
    title: "Вступить в чат",
    subtitle: "Зайди в чат и получи звезду",
    reward: 1,
    action: "chat",
    link: constant.TELEGRAM_CHAT,
  },
  {
    id: "invite",
    icon: "userPlus",
    color: "#37b24d",
    title: "Пригласить друга",
    subtitle: "Пригласи друга и получи билет",
    reward: 1,
    action: "invite",
  },
];

const dailyTasks: Array<{
  icon: IconName;
  title: string;
  progress: number;
  total: number;
}> = [
  { icon: "calendar", title: "Заходи 7 дней подряд", progress: 1, total: 7 },
  { icon: "box", title: "Открой 15 кейсов", progress: 0, total: 15 },
  { icon: "crash", title: "Сыграй в краш 10 раз", progress: 0, total: 10 },
  { icon: "star", title: "Собери 5 звёзд в Краше", progress: 0, total: 5 },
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
  const { tasks: claimed, invites } = usePlayer();
  const [opened, setOpened] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const claim = async (id: string, reward: number) => {
    const res = await checkTask(id);
    if (res) {
      applyServerState({
        balance: res.balance,
        tasks: [...new Set([...claimed, id])],
      });
      setNotice("");
      return;
    }
    claimTask(id, reward);
    setNotice("Не удалось проверить — условие не выполнено");
  };

  const isOpened = (id: string) => opened.includes(id);
  const markOpened = (id: string) =>
    setOpened((prev) => (prev.includes(id) ? prev : [...prev, id]));

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <section className={styles.section}>
          <h2>Задания</h2>
          <div className={styles.panel}>
            {starterTasks.map((task) => (
              <div className={styles.row} key={task.id}>
                <span
                  className={styles.rowIcon}
                  style={{ background: task.color }}
                >
                  <TaskIcon name={task.icon} />
                </span>
                <div className={styles.rowBody}>
                  <strong>{task.title}</strong>
                  <small>{task.subtitle}</small>
                </div>

                {claimed.includes(task.id) ? (
                  <span className={styles.rewardDone}>✓</span>
                ) : task.action === "invite" && invites < 1 ? (
                  <button
                    className={styles.claim}
                    type="button"
                    onClick={shareReferral}
                  >
                    Пригласить
                  </button>
                ) : task.action === "open" ||
                  (task.action === "invite" && invites >= 1) ? (
                  <button
                    className={styles.claim}
                    type="button"
                    onClick={() => claim(task.id, task.reward)}
                  >
                    Забрать ★ +{task.reward}
                  </button>
                ) : isOpened(task.id) ? (
                  <button
                    className={styles.claim}
                    type="button"
                    onClick={() => claim(task.id, task.reward)}
                  >
                    Проверить
                  </button>
                ) : (
                  <a
                    className={styles.claim}
                    href={task.link}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => markOpened(task.id)}
                  >
                    Открыть
                  </a>
                )}
                <span className={styles.chevron}>›</span>
              </div>
            ))}
          </div>
          {notice && <div className={styles.notice}>{notice}</div>}
        </section>

        <section className={styles.section}>
          <h2>Задания дня</h2>
          <div className={styles.panel}>
            {dailyTasks.map((task) => (
              <div className={styles.row} key={task.title}>
                <span
                  className={styles.rowIcon}
                  style={{ background: "#f5a623" }}
                >
                  <TaskIcon name={task.icon} />
                </span>
                <div className={styles.rowBody}>
                  <strong>{task.title}</strong>
                  <Progress value={task.progress} total={task.total} />
                  <small>
                    {task.progress}/{task.total}
                  </small>
                </div>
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
              Когда твой друг пополнит баланс, ты получишь 10% в копилку.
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
