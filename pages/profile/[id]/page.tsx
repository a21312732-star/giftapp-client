import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import PremiumBadge from "@/components/icons/general/PremiumBadge";
import Avatar from "@/components/ui/Avatar";
import { InfiniteScrollContainer } from "@/components/ui/InfiniteScroll/InfiniteScrollContainer";
import TopBar from "@/components/layout/TopBar";
import {
  usePlayer,
  sellItem,
  isItemLocked,
  INVITES_TO_UNLOCK,
  TOPUP_TO_WITHDRAW,
} from "@/lib/demo/player";
import starImg from "@/assets/market/star.png";
import { useLoadUser } from "./hooks/useLoadUser";
import { useLoadPage } from "./hooks/useLoadPage";
import constant from "@/constants";
import { shareReferral } from "@/lib/referral";

const encodeWithdrawName = (name: string) =>
  btoa(unescape(encodeURIComponent(name)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const Profile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [hasNext] = useState(true);
  const [loadedCount] = useState(0);
  const [checkLoading, setCheckLoading] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawUid, setWithdrawUid] = useState<string | null>(null);

  const navigate = useNavigate();
  const { items, invites, topup } = usePlayer();
  const topupMissing = topup < TOPUP_TO_WITHDRAW;
  const { error, userData, navState } = useLoadUser();
  useLoadPage(userData, navState);

  if (error) {
    if (error.includes("404") && !userData) {
      return (
        <div className={styles.container}>
          <div className={styles.errorBox}>Профиль не найден</div>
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
              ? "Теперь призы можно продавать."
              : "Пригласи 5 друзей, чтобы продавать призы за подписку."}
          </p>
          {invites < INVITES_TO_UNLOCK && (
            <button
              className={styles.inviteButton}
              type="button"
              onClick={shareReferral}
            >
              Пригласить друга
            </button>
          )}
        </div>

        <div className={styles.invSection}>
          <div className={styles.invTitle}>
            <span>Мои подарки</span>
            <div className={styles.invActions}>
              <button
                className={styles.invWithdraw}
                type="button"
                onClick={() => {
                  setWithdrawUid(null);
                  setWithdrawOpen(true);
                }}
              >
                Вывести подарок
              </button>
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
                      {INVITES_TO_UNLOCK} друзей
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
              Инвентарь пуст
            </div>
          )}
        </div>
      </div>

      {withdrawOpen && (
        <div className={styles.wdOverlay} onClick={() => setWithdrawOpen(false)}>
          <div className={styles.wdModal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.wdHead}>
              <span>Вывести подарок</span>
              <button
                className={styles.wdClose}
                type="button"
                onClick={() => setWithdrawOpen(false)}
              >
                ×
              </button>
            </div>

            {items.length ? (
              <div className={styles.wdList}>
                {items.map((item) => {
                  const locked = isItemLocked(item);
                  return (
                    <button
                      key={item.uid}
                      type="button"
                      className={
                        withdrawUid === item.uid
                          ? styles.wdItemActive
                          : styles.wdItem
                      }
                      onClick={() => setWithdrawUid(item.uid)}
                    >
                      <span className={styles.wdThumb}>
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          item.name.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <span className={styles.wdInfo}>
                        <strong>{item.name}</strong>
                        <small>★ {item.price}</small>
                      </span>
                      {locked && <span className={styles.wdLocked}>Заблокировано</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className={styles.wdEmpty}>Нет подарков для вывода</div>
            )}

            {withdrawUid && items.find((item) => item.uid === withdrawUid) && isItemLocked(items.find((item) => item.uid === withdrawUid)!) && (
              <div className={styles.wdSupport}>
                <p>Пригласи 5 друзей, чтобы вывести этот подарок.</p>
                <div className={styles.wdProgress}>
                  <span
                    style={{
                      width: `${Math.min(100, (invites / INVITES_TO_UNLOCK) * 100)}%`,
                    }}
                  />
                </div>
                <div className={styles.wdProgressText}>
                  {invites}/{INVITES_TO_UNLOCK}
                </div>
                <button
                  className={styles.wdSupportButton}
                  type="button"
                  onClick={shareReferral}
                >
                  Пригласить
                </button>
              </div>
            )}

            {withdrawUid && items.find((item) => item.uid === withdrawUid) && !isItemLocked(items.find((item) => item.uid === withdrawUid)!) && topupMissing && (
              <div className={styles.wdSupport}>
                <p>
                  Вывод подарков откроется после пополнения баланса на{" "}
                  {TOPUP_TO_WITHDRAW}★.
                </p>
                <div className={styles.wdProgress}>
                  <span
                    style={{
                      width: `${Math.min(100, (topup / TOPUP_TO_WITHDRAW) * 100)}%`,
                    }}
                  />
                </div>
                <div className={styles.wdProgressText}>
                  {topup}/{TOPUP_TO_WITHDRAW}★
                </div>
                <button
                  className={styles.wdSupportButton}
                  type="button"
                  onClick={() => navigate("/topup")}
                >
                  Пополнить
                </button>
              </div>
            )}

            {withdrawUid && items.find((item) => item.uid === withdrawUid) && !isItemLocked(items.find((item) => item.uid === withdrawUid)!) && !topupMissing && (
              <div className={styles.wdSupport}>
                <p>
                  Заявка уйдёт администратору GiftStar. Он подтвердит вывод,
                  после этого подарок отправит поддержка{" "}
                  <strong>{constant.SUPPORT_USERNAME}</strong>.
                </p>
                <a
                  className={styles.wdSupportButton}
                  href={`https://t.me/${constant.BOT_USERNAME}?start=wd_${
                    items.find((item) => item.uid === withdrawUid)?.price ?? 0
                  }_${encodeWithdrawName(
                    items.find((item) => item.uid === withdrawUid)?.name ?? ""
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Отправить запрос
                </a>
                <a
                  className={styles.wdSupportLink}
                  href={`https://t.me/${constant.SUPPORT_USERNAME.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Написать в поддержку
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </InfiniteScrollContainer>
  );
};

export default Profile;
