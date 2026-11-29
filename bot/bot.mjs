import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readEnv = () => {
  const file = path.join(__dirname, ".env");
  if (!fs.existsSync(file)) return {};
  const raw = fs.readFileSync(file, "utf8");
  const out = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
  return out;
};

const env = { ...readEnv(), ...process.env };
const TOKEN = env.BOT_TOKEN;
const ADMIN_ID = Number(env.ADMIN_ID || 0);
const WEBAPP_URL =
  env.WEBAPP_URL || "https://a21312732-star.github.io/giftapp-client/?v=17";

if (!TOKEN) {
  console.error("BOT_TOKEN не найден. Заполни bot/.env");
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;

const api = async (method, payload = {}) => {
  const res = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
};

const mainKeyboard = {
  inline_keyboard: [
    [{ text: "Открыть GiftStar", web_app: { url: WEBAPP_URL } }],
    [
      { text: "Мой ID", callback_data: "my_id" },
      { text: "Поддержка", url: "https://t.me/GiftStar_manager" },
    ],
  ],
};

const sendStart = async (chatId, firstName) => {
  await api("sendMessage", {
    chat_id: chatId,
    parse_mode: "HTML",
    text:
      `Привет${firstName ? `, ${firstName}` : ""}!\n\n` +
      "Это GiftStar — кейсы с подарками Telegram и NFT.\n" +
      "Внутри ежедневный кейс за 1★, бесплатные кейсы за подписку и вывод подарков.\n\n" +
      "Открой приложение кнопкой ниже.",
    reply_markup: mainKeyboard,
  });
};

const decodeName = (value) => {
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    return decodeURIComponent(escape(Buffer.from(base64, "base64").toString("binary")));
  } catch {
    return "подарок";
  }
};

const handleWithdraw = async (msg, payload) => {
  const [, price, encoded] = payload.split("_");
  const name = decodeName(encoded || "");
  const user = msg.from;
  const requestId = `${user.id}-${Date.now()}`;

  await api("sendMessage", {
    chat_id: msg.chat.id,
    text:
      "Заявка на вывод отправлена.\n" +
      `Подарок: ${name}\n` +
      `Сумма: ★ ${price}\n\n` +
      "Администратор подтвердит вывод, после этого с тобой свяжется поддержка.",
  });

  if (!ADMIN_ID) {
    console.log(
      `Заявка на вывод от ${user.id} (${name}, ${price}★), но ADMIN_ID не задан.`
    );
    return;
  }

  await api("sendMessage", {
    chat_id: ADMIN_ID,
    text:
      "Заявка на вывод\n" +
      `Пользователь: ${user.first_name || ""} @${user.username || "без_username"} (ID ${user.id})\n` +
      `Подарок: ${name}\n` +
      `Сумма: ★ ${price}\n` +
      `Заявка: ${requestId}`,
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Подтвердить", callback_data: `withdraw:ok:${requestId}` },
          { text: "Отклонить", callback_data: `withdraw:no:${requestId}` },
        ],
      ],
    },
  });
};

const sendId = async (chatId, userId) => {
  await api("sendMessage", {
    chat_id: chatId,
    parse_mode: "HTML",
    text:
      `Твой Telegram ID: <code>${userId}</code>\n\n` +
      "Скопируй число и пришли его администратору — по нему настраивается доступ к выводу подарков.",
  });
};

let offset = 0;
let running = true;

const handleUpdate = async (update) => {
  const msg = update.message;
  if (msg) {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    const text = (msg.text || "").trim();
    const firstName = msg.from?.first_name || "";

    if (text.startsWith("/start")) {
      const payload = text.slice(6).trim();
      if (payload.startsWith("wd_")) {
        await handleWithdraw(msg, payload);
        return;
      }
      await sendStart(chatId, firstName);
      return;
    }
    if (text === "/id" || text === "/myid") {
      await sendId(chatId, userId);
      return;
    }
    if (text === "/admin") {
      if (ADMIN_ID && userId === ADMIN_ID) {
        await api("sendMessage", {
          chat_id: chatId,
          text:
            "Ты админ GiftStar.\n\n" +
            "Заявки на вывод будут приходить сюда с кнопками «Подтвердить» и «Отклонить».",
        });
      } else {
        await api("sendMessage", {
          chat_id: chatId,
          text: "Нет доступа. Пришли свой ID администратору.",
        });
      }
      return;
    }
    if (text === "/help") {
      await api("sendMessage", {
        chat_id: chatId,
        text: "/start — открыть приложение\n/id — узнать свой Telegram ID\n/admin — панель администратора",
      });
      return;
    }
  }

  const cb = update.callback_query;
  if (cb) {
    if (cb.data === "my_id") {
      await api("answerCallbackQuery", { callback_query_id: cb.id });
      await sendId(cb.message.chat.id, cb.from.id);
      return;
    }
    if (cb.data?.startsWith("withdraw:")) {
      if (!ADMIN_ID || cb.from.id !== ADMIN_ID) {
        await api("answerCallbackQuery", {
          callback_query_id: cb.id,
          text: "Нет доступа",
          show_alert: true,
        });
        return;
      }
      const [, decision, requestId] = cb.data.split(":");
      await api("answerCallbackQuery", {
        callback_query_id: cb.id,
        text: decision === "ok" ? "Вывод подтверждён" : "Заявка отклонена",
      });
      await api("editMessageText", {
        chat_id: cb.message.chat.id,
        message_id: cb.message.message_id,
        text:
          cb.message.text +
          `\n\n${decision === "ok" ? "✅ Подтверждено" : "❌ Отклонено"} (заявка ${requestId})`,
      });
    }
  }
};

const poll = async () => {
  while (running) {
    try {
      const data = await api("getUpdates", {
        offset,
        timeout: 25,
        allowed_updates: ["message", "callback_query"],
      });
      if (!data.ok) {
        if (data.error_code === 409) {
          console.error("Другой экземпляр бота уже запущен. Останови его.");
          await new Promise((r) => setTimeout(r, 5000));
          continue;
        }
        console.error("Telegram error:", data.description || data);
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }
      for (const update of data.result) {
        offset = update.update_id + 1;
        try {
          await handleUpdate(update);
        } catch (error) {
          console.error("Update error:", error.message);
        }
      }
    } catch (error) {
      console.error("Polling error:", error.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
};

const me = await api("getMe");
if (!me.ok) {
  console.error("Не удалось подключиться к боту:", me.description);
  process.exit(1);
}

console.log(`Бот запущен: @${me.result.username} (id ${me.result.id})`);
console.log(`Mini App: ${WEBAPP_URL}`);
console.log(
  ADMIN_ID
    ? `Админ ID: ${ADMIN_ID}`
    : "ADMIN_ID не задан — пришли боту /id и добавь число в bot/.env"
);
console.log("Остановить: Ctrl+C");

process.on("SIGINT", () => {
  running = false;
  console.log("\nОстановлен.");
  process.exit(0);
});

poll();
