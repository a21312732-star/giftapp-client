import React, { useState } from "react";
import styles from "./styles.module.scss";
import PremiumBadge from "@/components/icons/general/PremiumBadge";
import Avatar from "@/components/ui/Avatar";
import GiftsIcon from "@/components/icons/tabs/Gifts";
import { useTranslation } from "react-i18next";
import { InfiniteScrollContainer } from "@/components/ui/InfiniteScroll/InfiniteScrollContainer";
import TopBar from "@/components/layout/TopBar";
import {
  usePlayer,
  sellItem,
  addInvite,
  isItemLocked,
  INVITES_TO_UNLOCK,
} from "@/lib/demo/player";
import starImg from "@/assets/market/star.png";
import { useLoadUser } from "./hooks/useLoadUser";
import { useLoadPage } from "./hooks/useLoadPage";

const Profile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [hasNext] = useState(true);
  const [loadedCount] = useState(0);
  const [checkLoading, setCheckLoading] = useState(false);

  const { t } = useTranslation();
  const { items, invites } = usePlayer();
  const { error, userData, navState } = useLoadUser();
  useLoadPage(userData, navState);

  if (error) {
    if (error.includes("404") && !userData) {
      return (
        <div className={styles.container}>
          <div className={styles.errorBox}>No user data found</div>
        </div>
      );
    }
    return <div className={styles.container}>Error: {error}</div>;
  } else if (!userData) return <></>;

  return (
    <InfiniteScrollContainer
      loading={loading}
      setLoading={setLoading}
      checkLoading={checkLoading}
      setCheckLoading={setCheckLoading}
      hasNext={hasNext}
      itemHeight={5}
      className={styles.container}
      id="container"
      currentItems={loadedCount}
      defaultItems={9}
    >
      <div className={styles.content}>
        <TopBar />

        <div className={styles.userCard}>
          <div className={styles.userAvatar}>
            <Avatar user={userData} size={2.5} />
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              <span>{userData.firstName}</span>
              {userData.isPremium && <PremiumBadge />}
            </div>
            <span className={styles.userRank}>
              {t("profile.giftsReceived", {
                count: userData.totalGiftsCount,
              })}
            </span>
          </div>
          <div className={styles.giftCount}>
            <GiftsIcon />
            <span>{userData.totalGiftsCount}</span>
          </div>
        </div>

        <div className={styles.inviteBox}>
          <div className={styles.inviteTop}>
            <span>Призы за подписку</span>
            <span>
              {invites}/{INVITES_TO_UNLOCK} друзей
            </span>
          </div>
          <div className={styles.inviteBar}>
            <span
              style={{
                width: `${Math.min(100, (invites / INVITES_TO_UNLOCK) * 100)}%`,
              }}
            />
          </div>
          <p className={styles.inviteText}>
            {invites >= INVITES_TO_UNLOCK
              ? "Доступ открыт — призы из кейсов за подписку можно продавать."
              : "Пригласи 5 друзей, чтобы продавать призы из кейсов за подписку."}
          </p>
          {invites < INVITES_TO_UNLOCK && (
            <button
              className={styles.inviteButton}
              type="button"
              onClick={addInvite}
            >
              Пригласить друга
            </button>
          )}
        </div>

        <div className={styles.invSection}>
          <div className={styles.invTitle}>
            <span>Мои подарки</span>
            <div className={styles.invActions}>
              <span className={styles.invCount}>{items.length}</span>
              {items.some((item) => !isItemLocked(item)) && (
                <button
                  className={styles.invSellAll}
                  type="button"
                  onClick={() =>
                    items.forEach((item) => {
                      if (!isItemLocked(item)) sellItem(item.uid);
                    })
                  }
                >
                  Продать всё
                </button>
              )}
            </div>
          </div>
          {items.length ? (
            <div className={styles.invList}>
              {items.map((item) => (
                <div className={styles.invRow} key={item.uid}>
                  <span className={styles.invThumb}>
                    {item.image || item.id.startsWith("star_") ? (
                      <img
                        src={item.image ?? starImg}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.style.visibility = "hidden";
                        }}
                      />
                    ) : (
                      "🎁"
                    )}
                  </span>
                  <div className={styles.invInfo}>
                    <strong>{item.name}</strong>
                    <small>★ {item.price}</small>
                  </div>
                  {isItemLocked(item) ? (
                    <span className={styles.invLocked}>
                      🔒 {INVITES_TO_UNLOCK} друзей
                    </span>
                  ) : (
                    <button
                      className={styles.invSell}
                      type="button"
                      onClick={() => sellItem(item.uid)}
                    >
                      Продать
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.invEmpty}>
              Пока нет подарков — откройте кейс
            </div>
          )}
        </div>
      </div>
    </InfiniteScrollContainer>
  );
};

export default Profile;
