import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import { GiftCard } from "@/components/ui/GiftCard";
import { fetchGifts } from "@/lib/fetch/gifts";
import WebApp from "@/lib/telegram";
import { Gift } from "@/types/types";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { poolFor } from "@/lib/demo/prizes";

const App: React.FC = () => {
  const [cardsData, setCardsData] = useState<Gift[]>([]);

  WebApp.BackButton.hide();
  WebApp.SecondaryButton.hide();

  useEffect(() => {
    WebApp.MainButton.hide();
    (async () => {
      fetchGifts((data) => {
        setCardsData(
          data.map((gift) => ({
            ...gift,
            maxPrize: Math.max(
              gift.price,
              ...poolFor(gift.slug).map((prize) => prize.price)
            ),
          }))
        );
      });
    })();
  }, []);

  const paid = useMemo(
    () => cardsData.filter((gift) => !gift.unlock),
    [cardsData]
  );

  const free = cardsData.filter((gift) => gift.unlock === "subscribe");
  const promo = cardsData.filter((gift) => gift.unlock === "promo");

  const renderGrid = (list: Gift[]) => (
    <div className={styles.giftsGrid}>
      {list.map((card) => (
        <div key={card.id} className={styles.giftCard}>
          <motion.div style={{ height: "100%" }}>
            <GiftCard gift={card} isStore />
          </motion.div>
        </div>
      ))}
    </div>
  );

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.sectionHead}>
          <span>Бесплатные · за подписку</span>
          <span className={styles.chevron}>{free.length}</span>
        </div>
        {renderGrid(free)}

        <div className={styles.sectionHead}>
          <span>Кейсы</span>
          <span className={styles.chevron}>{paid.length}</span>
        </div>
        {renderGrid(paid)}


        <div className={styles.sectionHead}>
          <span>Промокод</span>
          <span className={styles.chevron}>{promo.length}</span>
        </div>
        {renderGrid(promo)}

        {cardsData.length === 0 &&
          Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className={styles.loadingCard} />
          ))}
      </div>
    </div>
  );
};

export default App;
