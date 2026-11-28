import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import Avatar from "@/components/ui/Avatar";
import WebApp from "@/lib/telegram";
import { fetchMe } from "@/lib/fetch/user";
import { User } from "@/types/types";
import { usePlayer } from "@/lib/demo/player";

/**
 * Compact top bar from the reference design: account chip on the left,
 * currency pills on the right.
 */
export const TopBar: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const { balance } = usePlayer();

  useEffect(() => {
    let mounted = true;
    fetchMe((data) => {
      if (mounted) setUser(data);
    }).catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const tgUser = WebApp.initDataUnsafe?.user;
  const firstName = user?.firstName || tgUser?.first_name || "Guest";
  const lastName = user?.lastName || tgUser?.last_name || "";
  const earned = user?.totalGiftsCount ?? 0;

  return (
    <div className={styles.topBar}>
      <div className={styles.account}>
        <div className={styles.avatarWrap}>
          <Avatar
            user={
              user ?? {
                firstName,
                lastName,
                username: tgUser?.username ?? null,
              }
            }
            size={2}
          />
          <span className={styles.level}>★</span>
        </div>
        <div className={styles.accountInfo}>
          <span className={styles.name}>
            {firstName} {lastName}
          </span>
          <span className={styles.sub}>{earned} звёзд заработано</span>
        </div>
      </div>

      <div className={styles.balances}>
        <div className={styles.balancePill}>
          <span className={styles.star}>★</span>
          <span>{balance}</span>
        </div>
        <button className={styles.addButton} type="button" aria-label="Пополнить">
          +
        </button>
        <button className={styles.menuButton} type="button" aria-label="Меню">
          <span />
          <span />
          <span />
        </button>
      </div>
    </div>
  );
};

export default TopBar;
