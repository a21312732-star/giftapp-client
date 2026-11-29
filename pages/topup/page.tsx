import React, { useMemo, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import WebApp from "@/lib/telegram";
import constant from "@/constants";
import { addStars, usePlayer } from "@/lib/demo/player";
import { useNavigate } from "react-router-dom";

const TopUp: React.FC = () => {
  const navigate = useNavigate();
  const { balance } = usePlayer();
  const [preset, setPreset] = useState<number>(100);
  const [custom, setCustom] = useState("");
  const [notice, setNotice] = useState("");

  const amount = useMemo(() => {
    if (custom.trim()) return Math.floor(Number(custom));
    return preset;
  }, [custom, preset]);

  const submit = () => {
    if (!Number.isFinite(amount) || amount < 1) {
      setNotice("Введите сумму больше 0");
      return;
    }
    WebApp.showConfirm(
      `Вы действительно хотите перевести ${amount} звёзд?`,
      (confirmed) => {
        if (!confirmed) return;
        addStars(amount);
        setNotice(`Баланс пополнен на ${amount} ★`);
      }
    );
  };

  return (
    <div id="container" className={styles.container}>
      <div className={styles.content}>
        <TopBar />

        <div className={styles.head}>
          <button className={styles.back} type="button" onClick={() => navigate(-1)}>
            ←
          </button>
          <div>
            <h1 className={styles.title}>Пополнить баланс</h1>
            <span className={styles.balance}>Сейчас на балансе: ★ {balance}</span>
          </div>
        </div>

        <div className={styles.label}>Выберите сумму</div>
        <div className={styles.presets}>
          {constant.TOPUP_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              className={
                !custom.trim() && preset === value
                  ? styles.presetActive
                  : styles.preset
              }
              onClick={() => {
                setPreset(value);
                setCustom("");
                setNotice("");
              }}
            >
              <span className={styles.presetStar}>★</span>
              {value}
            </button>
          ))}
        </div>

        <div className={styles.label}>Своя сумма</div>
        <input
          className={styles.input}
          value={custom}
          inputMode="numeric"
          placeholder="Например, 250"
          onChange={(event) => {
            setCustom(event.target.value.replace(/[^\d]/g, ""));
            setNotice("");
          }}
        />

        <button className={styles.submit} type="button" onClick={submit}>
          Пополнить {amount > 0 ? `на ★ ${amount}` : ""}
        </button>

        {notice && <div className={styles.notice}>{notice}</div>}
      </div>
    </div>
  );
};

export default TopUp;
