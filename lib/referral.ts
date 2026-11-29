import constant from "@/constants";
import WebApp from "@/lib/telegram";

export const referralLink = () => {
  const id = WebApp.initDataUnsafe?.user?.id;
  const base = `https://t.me/${constant.BOT_USERNAME}`;
  return id ? `${base}?start=ref_${id}` : base;
};

export const shareReferral = () => {
  const text = "Заходи в GiftStar — кейсы с подарками Telegram и NFT";
  const url = `https://t.me/share/url?url=${encodeURIComponent(
    referralLink()
  )}&text=${encodeURIComponent(text)}`;
  WebApp.openTelegramLink(url);
};
