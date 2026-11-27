import React from "react";
import { createRoot } from "react-dom/client";
import WebApp from "@twa-dev/sdk";
import "./global.css";

const container = document.getElementById("root");
if (!container) throw new Error("Failed to find the root element");
const root = createRoot(container);

const Landing: React.FC = () => (
  <div
    style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background:
        "radial-gradient(1200px 600px at 50% -10%, #2b5278 0%, #17212b 45%, #0e1621 100%)",
      color: "#f1f5f9",
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    }}
  >
    <div
      style={{
        maxWidth: "440px",
        width: "100%",
        textAlign: "center",
        background: "rgba(255, 255, 255, 0.04)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "20px",
        padding: "36px 28px",
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.45)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div style={{ fontSize: "56px", lineHeight: 1, marginBottom: "18px" }}>
        🎁
      </div>
      <h1
        style={{
          fontSize: "26px",
          fontWeight: 600,
          margin: "0 0 10px",
          letterSpacing: "-0.02em",
        }}
      >
        Gifter
      </h1>
      <p
        style={{
          margin: "0 0 22px",
          fontSize: "15px",
          lineHeight: 1.55,
          color: "#a8b8c8",
        }}
      >
        Telegram Mini App для покупки и отправки цифровых подарков.
        <br />
        Приложение открывается только внутри Telegram.
      </p>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 18px",
          borderRadius: "999px",
          background: "rgba(82, 136, 193, 0.25)",
          border: "1px solid rgba(120, 170, 220, 0.35)",
          fontSize: "14px",
          color: "#d7e6f5",
        }}
      >
        <span>📱</span>
        <span>Откройте через Telegram-бота</span>
      </div>
      <p
        style={{
          margin: "22px 0 0",
          fontSize: "12px",
          lineHeight: 1.5,
          color: "#5f7183",
        }}
      >
        This is a static build of the client. It works only inside Telegram,
        where it receives signed init data from the bot.
      </p>
    </div>
  </div>
);

if (WebApp.initData) {
  import("./App").then(({ default: App }) => {
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
} else {
  root.render(<Landing />);
}
