import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import Avatar from "@/components/ui/Avatar";
import WebApp from "@/lib/telegram";
import { fetchMe } from "@/lib/fetch/user";
import { User } from "@/types/types";
import { usePlayer } from "@/lib/demo/player";
import { useNavigate } from "react-router-dom";
import logoIcon from "@/assets/brand/giftstar-logo-exact-512.png";

/**
 * RubUP-style top bar: brand + online counter on the left,
 * balance and account actions on the right.
 */
export const TopBar: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const { balance } = usePlayer();
  const navigate = useNavigate();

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
          <img className={styles.logoIcon} src={logoIcon} alt="" />
          GiftStar
        </span>
      </div>

      <div className={styles.balances}>
        <div className={styles.balancePill}>
          <span className={styles.star}>★</span>
          <span>{balance}</span>
        </div>
        <button
          className={styles.addButton}
          type="button"
          aria-label="Пополнить"
          onClick={() => navigate("/topup")}
        >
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
