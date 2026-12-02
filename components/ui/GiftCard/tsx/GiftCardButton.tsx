import { memo } from "react";
import styles from "../styles.module.scss";
import { CurrencyIcon } from "@/components/icons/currencies";
import { GiftCardButtonProps } from "../types/giftCard.types";
import { useTranslation } from "react-i18next";
import WebApp from "@/lib/telegram";
export const GiftCardButton = memo(
  ({
    isStore,
    sold,
    totalAvailable,
    price,
    currency,
    label,
    onClick,
  }: GiftCardButtonProps) => {
    const { t } = useTranslation();
    return (
      <button
        className={`${styles.price} ${
          isStore && sold === totalAvailable ? styles.disabled : ""
        }`}
        onClick={() => {
          if (isStore && sold === totalAvailable) return;
          WebApp.HapticFeedback.impactOccurred("light");
          onClick();
        }}
      >
        {!isStore ? (
          <span>{t("gifts.card.send")}</span>
        ) : sold === totalAvailable ? (
          <span>{t("gifts.card.soldOut")}</span>
        ) : label ? (
          <span className={styles.priceLabel}>{label}</span>
        ) : (
          <>
            {currency === "STARS" ? (
              <span className={styles.priceStar}>★</span>
            ) : (
              <CurrencyIcon currency={currency} />
            )}
            <span>{price}</span>
          </>
        )}
      </button>
    );
  }
);

GiftCardButton.displayName = "GiftCardButton";
