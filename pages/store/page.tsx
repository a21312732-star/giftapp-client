import React, { useEffect, useState } from "react";
import styles from "./styles.module.scss";
import { GiftCard } from "@/components/ui/GiftCard";
import { fetchGifts } from "@/lib/fetch/gifts";
import WebApp from "@/lib/telegram";
import { Gift } from "@/types/types";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import TopBar from "@/components/layout/TopBar";

const modes = [
  {
    title: "Пепе",
    subtitle: "Корми и расти",
    description: "Копи пепе-звёзды весь сезон",
    emoji: "🐸",
    color: "#37b24d",
    to: "/gifts/farm-case",
  },
  {
    title: "Мега-ящик",
    subtitle: "Открывай и выигрывай",
    description: "Меняй золото, гемы и бойцов на NFT",
    emoji: "🧰",
    color: "#f2c94c",
    to: "/gifts/promo-case",
  },
  {
    title: "Лотерея",
    subtitle: "Испытай удачу",
    description: "Покупай билеты и выигрывай NFT",
    emoji: "🔮",
    color: "#8f6ee6",
    to: "/gifts/vision-case",
  },
  {
    title: "Апгрейд",
    subtitle: "Улучши подарок",
    description: "Риски и получи подарок дороже",
    emoji: "🧢",
    color: "#5b8def",
    to: "/gifts/regular-case",
  },
  {
    title: "Сезонный пропуск",
    subtitle: "Награды за активность",
    description: "Получай подарки за пополнения",
    emoji: "🪖",
    color: "#ef4444",
    to: "/gifts/rgb-castle-case",
  },
];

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

        <div className={styles.modes}>
          {modes.map((mode) => (
            <div className={styles.modeCard} key={mode.title}>
              <div className={styles.modeInfo}>
                <h3>{mode.title}</h3>
                <strong>{mode.subtitle}</strong>
                <p>{mode.description}</p>
                <Link
                  className={styles.modeButton}
                  style={{ background: mode.color }}
                  to={mode.to}
                >
                  Открыть ›
                </Link>
              </div>
              <span className={styles.modeEmoji}>{mode.emoji}</span>
            </div>
          ))}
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
