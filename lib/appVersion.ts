declare global {
  interface Window {
    __APP_VERSION__?: string;
  }
}

const publicUrl = process.env.PUBLIC_URL || "/";

export const APP_VERSION =
  (typeof window !== "undefined" && window.__APP_VERSION__) ||
  process.env.APP_VERSION ||
  "dev";

const RELOAD_KEY = "gifter_reload_for";

/**
 * Polls version.json and reloads the mini app once a newer build is deployed.
 * Telegram keeps webviews alive for a long time, so without this the app can
 * stay on an old bundle (and old case data) for days.
 */
export const startVersionWatch = () => {
  let stopped = false;

  const check = async () => {
    if (stopped || typeof window === "undefined") return;
    try {
      const response = await fetch(
        `${publicUrl}version.json?t=${Date.now()}`,
        { cache: "no-store" }
      );
      if (!response.ok) return;
      const data = (await response.json()) as { version?: string };
      if (!data.version || data.version === APP_VERSION) return;
      try {
        if (window.sessionStorage.getItem(RELOAD_KEY) === data.version) return;
        window.sessionStorage.setItem(RELOAD_KEY, data.version);
      } catch {
        /* noop */
      }
      window.location.reload();
    } catch {
      /* offline or dev server without version.json */
    }
  };

  const onVisible = () => {
    if (document.visibilityState === "visible") check();
  };

  check();
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", check);
  const timer = window.setInterval(check, 60_000);

  return () => {
    stopped = true;
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("focus", check);
    window.clearInterval(timer);
  };
};
