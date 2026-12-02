import "./i18n";
import React, { useEffect, useState } from "react";
import "./global.css";
import AppProviders from "./components/providers";
import ErrorBoundary from "./components/ErrorBoundary";
import { useApi } from "./components/hooks/useApi";
import useTelegramPlatform from "./components/hooks/useTelegramPlatform";
import { i18nPromise } from "./i18n";
import { startVersionWatch } from "./lib/appVersion";
import { syncFromServer } from "./lib/demo/player";

const App: React.FC = () => {
  const { api, isReady } = useApi();
  const platformReady = useTelegramPlatform();
  const [i18nReady, setI18nReady] = useState(false);
  useEffect(() => {
    i18nPromise.then(() => setI18nReady(true));
  }, []);

  useEffect(() => startVersionWatch(), []);
  useEffect(() => {
    void syncFromServer();
  }, []);

  if (api === null) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Открой приложение в Telegram.
      </div>
    );
  }

  if ((!isReady || !platformReady || !i18nReady) && api) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Загрузка...
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AppProviders />
    </ErrorBoundary>
  );
};

export default App;
