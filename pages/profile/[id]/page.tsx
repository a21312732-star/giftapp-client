import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./styles.module.scss";
import PremiumBadge from "@/components/icons/general/PremiumBadge";
import Avatar from "@/components/ui/Avatar";
import GiftsIcon from "@/components/icons/tabs/Gifts";
import { GiftList } from "@/components/ui/GiftList";
import { useTranslation } from "react-i18next";
import { InfiniteScrollContainer } from "@/components/ui/InfiniteScroll/InfiniteScrollContainer";
import TopBar from "@/components/layout/TopBar";
import { useLoadUser } from "./hooks/useLoadUser";
import { useLoadPage } from "./hooks/useLoadPage";
import { useToggleTheme } from "./hooks/useToggleTheme";
import { getRankColor } from "./parts/getRankColor";

const Profile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [hasNext, setHasNext] = useState(true);
  const [loadedCount, setLoadedCount] = useState(0);
  const [checkLoading, setCheckLoading] = useState(false);

  const { t } = useTranslation();
  const { colors } = useToggleTheme();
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

        <div className={styles.segmented}>
          <span className={styles.segmentActive}>Профиль</span>
          <Link to="/recent" className={styles.segment}>
            История
          </Link>
          <Link to="/leaderboard" className={styles.segment}>
            Рейтинг
          </Link>
        </div>

        <div className={styles.userCard}>
          <div className={styles.userAvatar}>
            <Avatar user={userData} size={2.5} />
            {userData.rank ? (
              <span
                className={styles.rankBadge}
                style={{
                  backgroundColor: getRankColor(userData.rank) || colors.button,
                }}
              >
                #{userData.rank}
              </span>
            ) : null}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              <span>{userData.firstName}</span>
              {userData.isPremium && <PremiumBadge />}
            </div>
            <span className={styles.userRank}>
              {userData.rank
                ? `вы на ${userData.rank} месте`
                : t("profile.giftsReceived", {
                    count: userData.totalGiftsCount,
                  })}
            </span>
          </div>
          <div className={styles.giftCount}>
            <GiftsIcon />
            <span>{userData.totalGiftsCount}</span>
          </div>
        </div>

        {navState.isMe && (
          <div className={styles.controls}>
            <span className={styles.controlsHint}>
              Недавние действия · <Link to="/recent">История</Link>
            </span>
          </div>
        )}

        <div className={styles.giftsPanel}>
          <GiftList
            isPending={false}
            telegramId={userData.telegramId || 0}
            length={userData.totalGiftsCount}
            infiniteScrollLoader={{
              isLoading: loading,
              setIsLoading: setLoading,
              setCheckLoading: setCheckLoading,
              setHasNext,
              setLoadedCount,
            }}
          />
        </div>
      </div>
    </InfiniteScrollContainer>
  );
};

export default Profile;
