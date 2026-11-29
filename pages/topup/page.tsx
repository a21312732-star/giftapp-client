import React, { useMemo, useState } from "react";
import styles from "./styles.module.scss";
import TopBar from "@/components/layout/TopBar";
import constant from "@/constants";
import { addStars, usePlayer, syncFromServer } from "@/lib/demo/player";
import { createTopup, openInvoice } from "@/lib/serverApi";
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
      setNotice("Укажи сумму больше нуля");
      return;
    }
    void (async () => {
      const res = await createTopup(amount);
      if (res?.invoice) {
        openInvoice(res.invoice, (status) => {
          if (status !== "paid") {
            setNotice("Оплата не завершена");
            return;
          }
          setNotice("Оплата прошла, зачисляем звёзды…");
          void (async () => {
            for (let attempt = 0; attempt < 8; attempt += 1) {
              const ok = await syncFromServer();
              if (ok) await new Promise((resolve) => setTimeout(resolve, 600));
              else await new Promise((resolve) => setTimeout(resolve, 900));
            }
            setNotice(`Баланс пополнен на ${amount} ★`);
          })();
        });
        return;
      }
      addStars(amount);
      setNotice(`Баланс пополнен на ${amount} ★`);
    })();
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
          placeholder="Своя сумма"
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
