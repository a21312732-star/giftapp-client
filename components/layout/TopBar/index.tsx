import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import Avatar from "@/components/ui/Avatar";
import WebApp from "@/lib/telegram";
import { fetchMe } from "@/lib/fetch/user";
import { User } from "@/types/types";
import { usePlayer } from "@/lib/demo/player";

/**
 * RubUP-style top bar: brand + online counter on the left,
 * balance and account actions on the right.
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

  return (
    <div className={styles.topBar}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <span className={styles.snowflake}>❄</span> Gifter
        </span>
        <span className={styles.online}>
          <span className={styles.onlineDot} />
          2 899
        </span>
      </div>

      <div className={styles.balances}>
        <div className={styles.balancePill}>
          <span className={styles.star}>★</span>
          <span>{balance}</span>
        </div>
        <button className={styles.addButton} type="button" aria-label="Пополнить">
          +
        </button>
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
        </div>
      </div>
    </div>
  );
};

export default TopBar;
