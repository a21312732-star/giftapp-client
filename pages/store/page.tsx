import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import { GiftCard } from "@/components/ui/GiftCard";
import { fetchGifts } from "@/lib/fetch/gifts";
import WebApp from "@/lib/telegram";
import { Gift } from "@/types/types";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { poolFor } from "@/lib/demo/prizes";

type Filter = "all" | "cheap" | "mid" | "premium";

const App: React.FC = () => {
  const [cardsData, setCardsData] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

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
        setLoading(false);
      });
    })();
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return cardsData.filter((gift) => {
      if (term && !gift.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [cardsData, query]);

  const paid = useMemo(
    () =>
      visible.filter((gift) => {
        if (gift.unlock) return false;
        if (filter === "cheap") return gift.price <= 50;
        if (filter === "mid") return gift.price > 50 && gift.price < 299;
        if (filter === "premium") return gift.price >= 299;
        return true;
      }),
    [visible, filter]
  );

  const free = visible.filter((gift) => gift.unlock === "subscribe");
  const promo = visible.filter((gift) => gift.unlock === "promo");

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

        <button className={styles.heroBanner} type="button">
          <div className={styles.heroText}>
            <span className={styles.heroKicker}>Подарок</span>
            <strong>за пополнение</strong>
            <span className={styles.heroSub}>
              Каждый день новый подарок за депозит
            </span>
            <span className={styles.heroButton}>Пополнить ›</span>
          </div>
          <span className={styles.heroEmoji}>🎁</span>
        </button>

        <div className={styles.liveRow}>
          <span className={styles.liveLabel}>LIVE</span>
          <div className={styles.liveTrack}>
            {cardsData.slice(0, 12).map((gift) => (
              <div className={styles.liveItem} key={gift.id}>
                <span className={styles.liveThumb}>
                  {gift.caseImage ? (
                    <img
                      src={gift.caseImage}
                      alt={gift.name}
                      style={{ width: "1.6rem", height: "1.6rem", objectFit: "contain" }}
                    />
                  ) : (
                    "🎁"
                  )}
                </span>
                <span className={styles.livePrice}>★ {gift.price} </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.searchRow}>
          <input
            className={styles.searchInput}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Кейс или подарок"
          />
        </div>

        <div className={styles.sectionHead}>
          <span>Бесплатные · за подписку</span>
          <span className={styles.chevron}>{free.length}</span>
        </div>
        {renderGrid(free)}

        <div className={styles.chips}>
          {(
            [
              ["all", "Все"],
              ["cheap", "Дешевле"],
              ["mid", "Средние"],
              ["premium", "Премиум"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filter === value ? styles.chipActive : styles.chip}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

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

        {!loading && visible.length === 0 && (
          <div className={styles.empty}>Ничего не найдено</div>
        )}
        {cardsData.length === 0 &&
          Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className={styles.loadingCard} />
          ))}
      </div>
    </div>
  );
};

export default App;
