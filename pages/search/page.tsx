import React, { useEffect, useMemo, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import { fetchGifts } from "@/lib/fetch/gifts";
import { Gift } from "@/types/types";

const Search: React.FC = () => {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "rare" | "sold">("all");

  useEffect(() => {
    fetchGifts(setGifts);
  }, []);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return gifts.filter((gift) => {
      if (term && !gift.name.toLowerCase().includes(term)) return false;
      if (filter === "rare") return gift.price >= 100;
      if (filter === "sold") return gift.sold === gift.totalAvailable;
      return true;
    });
  }, [gifts, query, filter]);

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.head}>
          <h1>Розыск</h1>
          <p>Найдите подарок и отправьте его другу</p>
        </div>

        <div className={styles.searchBar}>
          <span className={styles.searchIcon}>⌕</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название подарка"
          />
        </div>

        <div className={styles.filters}>
          {(
            [
              ["all", "Все"],
              ["rare", "Редкие"],
              ["sold", "Распродано"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filter === value ? styles.filterActive : styles.filter}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={styles.list}>
          {results.map((gift) => (
            <div className={styles.item} key={gift.id}>
              <span
                className={styles.thumb}
                style={{ background: `${gift.color}22`, color: gift.color }}
              >
                {gift.image ? (
                  <img
                    src={gift.image}
                    alt={gift.name}
                    style={{ width: "1.9rem", height: "1.9rem", objectFit: "contain" }}
                  />
                ) : (
                  "🎁"
                )}
              </span>
              <div className={styles.info}>
                <strong>{gift.name}</strong>
                <small>
                  {gift.sold} из {gift.totalAvailable} · ★ {gift.price}
                </small>
              </div>
              <button className={styles.action} type="button">
                Найти
              </button>
            </div>
          ))}
          {!results.length && (
            <div className={styles.empty}>
              <span>🔍</span>
              Ничего не найдено
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;
