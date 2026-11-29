import RealWebApp from "@twa-dev/sdk";
import constant from "@/constants";

/**
 * Telegram WebApp facade.
 *
 * Inside Telegram the real SDK is used. In a regular browser the app runs in
 * demo mode: a lightweight stand-in provides init data, cloud storage and
 * no-op UI bridges so the interface can be explored with mocked data
 * (see lib/demo).
 */

export const DEMO_USER_ID = 777000111;

const DEMO_USER = {
  id: DEMO_USER_ID,
  first_name: "Alex",
  last_name: "Demo",
  username: "gifter_demo",
  language_code: "ru",
  is_premium: true,
  allows_write_to_pm: true,
};

export const isTelegramEnv = Boolean(RealWebApp.initData);

const noop = () => {};

const createButton = () => {
  const button = {
    text: "",
    isVisible: false,
    isActive: true,
    isProgressVisible: false,
    position: "left",
    show: noop,
    hide: noop,
    enable: noop,
    disable: noop,
    onClick: noop,
    offClick: noop,
    setText: (text: string) => {
      button.text = text;
    },
    showProgress: noop,
    hideProgress: noop,
  };
  return button;
};

const demoThemeParams = {
  bg_color: "#17212b",
  secondary_bg_color: "#1c2733",
  text_color: "#f1f5f9",
  hint_color: "#8b9bab",
  link_color: "#62a0ea",
  button_color: "#5288c1",
  button_text_color: "#ffffff",
  header_bg_color: "#17212b",
  bottom_bar_bg_color: "#17212b",
  accent_text_color: "#62a0ea",
  section_bg_color: "#1c2733",
  section_header_text_color: "#8b9bab",
  section_separator_color: "#2b3a48",
  subtitle_text_color: "#8b9bab",
  destructive_text_color: "#ec3942",
};

const storageKey = (key: string) => `gifter:demo:${key}`;

const demoCloudStorage = {
  getItem: (key: string, callback?: (error: unknown, value?: string) => void) => {
    let value: string | undefined;
    try {
      value = window.localStorage.getItem(storageKey(key)) ?? undefined;
    } catch {
      value = undefined;
    }
    callback?.(null, value);
    return demoCloudStorage;
  },
  setItem: (
    key: string,
    value: string,
    callback?: (error: unknown, success?: boolean) => void
  ) => {
    try {
      window.localStorage.setItem(storageKey(key), value);
      callback?.(null, true);
    } catch {
      callback?.("storage unavailable", false);
    }
    return demoCloudStorage;
  },
  removeItem: (
    key: string,
    callback?: (error: unknown, success?: boolean) => void
  ) => {
    try {
      window.localStorage.removeItem(storageKey(key));
      callback?.(null, true);
    } catch {
      callback?.("storage unavailable", false);
    }
    return demoCloudStorage;
  },
};

const demoWebApp = {
  initData: "query_id=demo&user=%7B%22id%22%3A777000111%7D&hash=demo",
  initDataUnsafe: {
    query_id: "demo",
    user: DEMO_USER,
    auth_date: Math.floor(Date.now() / 1000),
    hash: "demo",
  },
  platform: "tdesktop",
  colorScheme: "dark",
  themeParams: demoThemeParams,
  version: "7.10",
  isExpanded: true,
  viewportHeight: window.innerHeight,
  viewportStableHeight: window.innerHeight,
  headerColor: demoThemeParams.header_bg_color,
  backgroundColor: demoThemeParams.bg_color,
  init: noop,
  ready: noop,
  expand: noop,
  close: noop,
  onEvent: noop,
  offEvent: noop,
  isVersionAtLeast: () => true,
  setHeaderColor: noop,
  setBackgroundColor: noop,
  setBottomBarColor: noop,
  enableClosingConfirmation: noop,
  disableClosingConfirmation: noop,
  disableVerticalSwipes: noop,
  openTelegramLink: (url: string) => window.open(url, "_blank"),
  openLink: (url: string) => window.open(url, "_blank"),
  openInvoice: (url: string, callback?: (status: string) => void) => {
    window.open(url, "_blank");
    callback?.("cancelled");
  },
  switchInlineQuery: noop,
  showConfirm: (
    _message: string,
    callback?: (confirmed: boolean) => void
  ) => callback?.(true),
  showPopup: (
    params: { buttons?: { id?: string }[] },
    callback?: (buttonId: string | null) => void
  ) => callback?.(params?.buttons?.[0]?.id ?? null),
  HapticFeedback: {
    impactOccurred: noop,
    notificationOccurred: noop,
    selectionChanged: noop,
  },
  CloudStorage: demoCloudStorage,
  BackButton: createButton(),
  MainButton: createButton(),
  SecondaryButton: createButton(),
  SettingsButton: createButton(),
} as unknown as typeof RealWebApp;

const WebApp = isTelegramEnv ? RealWebApp : demoWebApp;

// Inside Telegram the real SDK is used, but data still comes from the bundled
// demo backend until a working production API is configured.
export const isDemoMode = constant.DEMO_MODE || !isTelegramEnv;

if (!isTelegramEnv && typeof document !== "undefined") {
  const syncViewport = () => {
    document.documentElement.style.setProperty(
      "--tg-viewport-height",
      `${window.innerHeight}px`
    );
    document.documentElement.style.setProperty(
      "--tg-viewport-stable-height",
      `${window.innerHeight}px`
    );
  };
  syncViewport();
  window.addEventListener("resize", syncViewport);
}

export default WebApp;
