import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import { GiftCard } from "@/components/ui/GiftCard";
import { fetchGifts } from "@/lib/fetch/gifts";
import WebApp from "@/lib/telegram";
import { Gift } from "@/types/types";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";

const App: React.FC = () => {
  const [cardsData, setCardsData] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);

  WebApp.BackButton.hide();
  WebApp.SecondaryButton.hide();

  useEffect(() => {
    WebApp.MainButton.hide();
    (async () => {
      fetchGifts(setCardsData);
      setLoading(false);
    })();
  }, []);

  const liveItems = useMemo(() => {
    const source = cardsData.length ? cardsData : [];
    return [...source, ...source].slice(0, 14);
  }, [cardsData]);

  const GiftList = cardsData.map((card, index) => (
    <div key={index} className={styles.giftCard}>
      <motion.div key={index} style={{ height: "100%" }}>
        <GiftCard gift={card} isStore />
      </motion.div>
    </div>
  ));

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.liveRow}>
          <span className={styles.liveLabel}>LIVE</span>
          <div className={styles.liveTrack}>
            {liveItems.map((gift, index) => (
              <div className={styles.liveItem} key={`${gift.id}-${index}`}>
                <span
                  className={styles.liveThumb}
                  style={{ background: `${gift.color}22`, color: gift.color }}
                >
                  {gift.image ? (
                    <img
                      src={gift.image}
                      alt={gift.name}
                      style={{ width: "1.3rem", height: "1.3rem", objectFit: "contain" }}
                    />
                  ) : (
                    "🎁"
                  )}
                </span>
                <span className={styles.livePrice}>{gift.price}</span>
              </div>
            ))}
          </div>
        </div>

        <button className={styles.promoBanner} type="button">
          <span className={styles.promoIcon}>🛍️</span>
          <span className={styles.promoText}>
            <strong>Наш звёздный бот</strong>
            <small>Gifter — заходи по кнопке</small>
          </span>
          <span className={styles.chevron}>›</span>
        </button>

        <div className={styles.eventBanner}>
          <span className={styles.eventEmojis}>🎁🎁🎁</span>
          <span className={styles.eventTitle}>ПЕТЕ-ЗВЕЗДЫ → ЗВЕЗДЫ</span>
          <span className={styles.eventTimer}>⏱ 2 д 06:46:41</span>
        </div>

        <div className={styles.sectionHead}>
          <span>Случайные лимитированные</span>
          <span className={styles.chevron}>⌄</span>
        </div>

        <div className={styles.giftsGrid}>
          {!loading && GiftList}
          {cardsData.length === 0 &&
            Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className={styles.loadingCard} />
            ))}
        </div>
      </div>
    </div>
  );
};

export default App;
