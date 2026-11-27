import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import WebApp from "@/lib/telegram";
import en from "./locales/en.json";
import ru from "./locales/ru.json";

const LANGUAGE_KEY = "user_language";

const resources = {
  en: { translation: en },
  ru: { translation: ru },
};

// Verify Telegram environment
if (!WebApp.initData) {
  throw new Error("This app can only be opened in Telegram!");
}

const getUserLanguage = () => {
  const lang = WebApp.initDataUnsafe.user?.language_code || "en";
  return lang.startsWith("ru") ? "ru" : "en";
};

const defaultLanguage = getUserLanguage();

export const changeLanguage = (language: string) => {
  WebApp.CloudStorage.setItem(LANGUAGE_KEY, language, (error, success) => {
    if (!error && success) {
      i18n.changeLanguage(language);
    }
  });
};

const initializeI18n = () => {
  return new Promise((resolve) => {
    let started = false;

    const start = (language: string) => {
      if (started) return;
      started = true;

      i18n
        .use(initReactI18next)
        .init({
          resources,
          lng: language,
          fallbackLng: "en",
          interpolation: { escapeValue: false },
          react: { useSuspense: false },
        })
        .then(() => resolve(i18n));
    };

    const useStoredLanguage = (error: unknown, storedLanguage?: string) => {
      start(error ? defaultLanguage : storedLanguage || defaultLanguage);
    };

    // Telegram CloudStorage may be slow or unavailable (e.g. desktop web
    // preview), so never let it block the first render.
    window.setTimeout(() => start(defaultLanguage), 1500);

    try {
      WebApp.CloudStorage.getItem(LANGUAGE_KEY, useStoredLanguage);
    } catch {
      start(defaultLanguage);
    }
  });
};

export const i18nPromise = initializeI18n();
export default i18n;
