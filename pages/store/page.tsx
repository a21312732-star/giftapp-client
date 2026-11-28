import React, { useEffect, useState } from "react";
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
