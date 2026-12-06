const constant = {
  DEFAULT_PATTERN: "2da562330154b75d2212a2554cd1f754",
  DEFAULT_GIFT_ANIMATION: "ebc597c75d43e7bb30d28c30a82de953",
  BASE_URL: "https://giftapi.noaccess.xyz",
  APP_DATA: { defaultTab: "store" },
  IMAGES_PREFIX: "https://t.me/i/userpic/160/",
  ASSETS_PREFIX: "https://giftapi.noaccess.xyz/assets",
  // The original production API is offline, so the app runs on bundled demo
  // data. Set to false once BASE_URL points to a working backend.
  DEMO_MODE: true,
  // Cloudflare Worker API. Empty string disables server sync (pure demo).
  API_URL: "https://giftstar-api.giftstar-api.workers.dev",
  // Public channel opened from the subscription gate.
  TELEGRAM_CHANNEL: "https://t.me/GiftsStarchannel",
  TELEGRAM_CHANNEL_ID: "-1006058276758",
  TELEGRAM_CHAT: "https://t.me/giftstar_chat",
  // Support account for gift withdrawals.
  SUPPORT_USERNAME: "@GiftStar_manager",
  BOT_USERNAME: "testludkabot",
  ADMIN_ID: 8810633965,
  TOPUP_PRESETS: [5, 10, 50, 100, 500, 1000],
  FREE_CASE_COOLDOWN_HOURS: 48,
};

export default constant;
