import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import { GiftCard } from "@/components/ui/GiftCard";
import { fetchGifts } from "@/lib/fetch/gifts";
import WebApp from "@/lib/telegram";
import { Gift } from "@/types/types";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/layout/TopBar";
import { poolFor } from "@/lib/demo/prizes";

const App: React.FC = () => {
  const navigate = useNavigate();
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
    () => cardsData.filter((gift) => !gift.unlock && !gift.daily),
    [cardsData]
  );

  const daily = cardsData.filter((gift) => gift.daily);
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

        <div className={styles.gamesRow}>
          <button
            type="button"
            className={styles.gameTile}
            onClick={() => navigate("/mines")}
          >
            <span className={styles.gameEmoji}>💣</span>
            <strong>Мины</strong>
            <small>Игра на звёзды</small>
          </button>
          <button
            type="button"
            className={styles.gameTile}
            onClick={() => navigate("/upgrade")}
          >
            <span className={styles.gameEmoji}>⬆️</span>
            <strong>Апгрейд</strong>
            <small>Дороже в 1.5–10 раз</small>
          </button>
        </div>

        {renderGrid([...promo, ...daily, ...free, ...paid])}

        {cardsData.length === 0 &&
          Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className={styles.loadingCard} />
          ))}
      </div>
    </div>
  );
};

export default App;
