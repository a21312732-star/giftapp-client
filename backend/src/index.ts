/// <reference types="@cloudflare/workers-types" />
export interface Env {
  DB: D1Database;
  BOT_TOKEN: string;
  WEBHOOK_SECRET?: string;
  CHANNEL_ID: string;
  CHAT_ID?: string;
  ADMIN_ID: string;
  WEBAPP_URL?: string;
}

const DEFAULT_WEBAPP =
  "https://a21312732-star.github.io/giftapp-client/?v=26";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-init-data",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", ...CORS },
  });

const tg = async (env: Env, method: string, payload: Record<string, unknown>) => {
  const res = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  return res.json();
};

const hex = (buffer: ArrayBuffer) =>
  [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const validateInitData = async (initData: string, botToken: string) => {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) throw new Error("no hash");
  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const enc = new TextEncoder();
  const secretKey = await crypto.subtle.importKey(
    "raw",
    enc.encode("WebAppData"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const secret = await crypto.subtle.sign("HMAC", secretKey, enc.encode(botToken));
  const key = await crypto.subtle.importKey(
    "raw",
    secret,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(dataCheckString));

  if (hex(signature) !== hash) throw new Error("bad signature");
  const user = JSON.parse(params.get("user") || "null");
  if (!user?.id) throw new Error("no user");
  return user as {
    id: number;
    username?: string;
    first_name?: string;
  };
};

const ensureUser = async (env: Env, tgUser: { id: number; username?: string; first_name?: string }) => {
  await env.DB.prepare(
    `INSERT INTO users (id, username, first_name, balance, received, invites, created_at)
     VALUES (?, ?, ?, 0, 0, 0, ?)
     ON CONFLICT(id) DO UPDATE SET username = excluded.username, first_name = excluded.first_name`
  )
    .bind(tgUser.id, tgUser.username || "", tgUser.first_name || "", Date.now())
    .run();

  return env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
    .bind(tgUser.id)
    .first<{
      id: number;
      balance: number;
      received: number;
      invites: number;
    }>();
};

const authenticate = async (env: Env, initData: string) => {
  const tgUser = await validateInitData(initData, env.BOT_TOKEN);
  const user = await ensureUser(env, tgUser);
  return { tgUser, user };
};

const isMember = async (env: Env, chatId: string | undefined, userId: number) => {
  if (!chatId) return false;
  const data = await tg(env, "getChatMember", {
    chat_id: chatId,
    user_id: userId,
  });
  if (!data.ok) return false;
  return ["creator", "administrator", "member"].includes(data.result.status);
};

const rewards: Record<string, number> = {
  open: 1,
  channel: 1,
  chat: 1,
  invite: 1,
};

const handleState = async (env: Env, initData: string) => {
  const { user } = await authenticate(env, initData);
  const claims = await env.DB.prepare(
    `SELECT task FROM task_claims WHERE user_id = ?`
  )
    .bind(user.id)
    .all<{ task: string }>();
  const paid = await env.DB.prepare(
    `SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE user_id = ? AND status = 'paid'`
  )
    .bind(user.id)
    .first<{ total: number }>();
  return json({
    ok: true,
    userId: user.id,
    balance: user.balance,
    received: user.received,
    invites: user.invites,
    topup: paid?.total ?? 0,
    tasks: claims.results.map((row) => row.task),
  });
};

const handleSpend = async (env: Env, body: any) => {
  const { user } = await authenticate(env, body.initData);
  const amount = Math.floor(Number(body.amount));
  if (!Number.isFinite(amount) || amount <= 0) return json({ ok: false, error: "bad amount" }, 400);

  const result = await env.DB.prepare(
    `UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?`
  )
    .bind(amount, user.id, amount)
    .run();
  if (!result.meta.changes) return json({ ok: false, error: "not enough stars" }, 402);
  const fresh = await env.DB.prepare(`SELECT balance FROM users WHERE id = ?`)
    .bind(user.id)
    .first<{ balance: number }>();
  return json({ ok: true, balance: fresh?.balance ?? 0 });
};

const handleCredit = async (env: Env, body: any) => {
  const { user } = await authenticate(env, body.initData);
  const amount = Math.floor(Number(body.amount));
  if (!Number.isFinite(amount) || amount <= 0) return json({ ok: false, error: "bad amount" }, 400);
  await env.DB.prepare(`UPDATE users SET balance = balance + ? WHERE id = ?`)
    .bind(amount, user.id)
    .run();
  const fresh = await env.DB.prepare(`SELECT balance FROM users WHERE id = ?`)
    .bind(user.id)
    .first<{ balance: number }>();
  return json({ ok: true, balance: fresh?.balance ?? 0 });
};

const handleTask = async (env: Env, body: any) => {
  const { tgUser, user } = await authenticate(env, body.initData);
  const task = String(body.task || "");
  if (!(task in rewards)) return json({ ok: false, error: "unknown task" }, 400);

  let completed = false;
  if (task === "open") completed = true;
  if (task === "channel") completed = await isMember(env, env.CHANNEL_ID, tgUser.id);
  if (task === "chat") completed = await isMember(env, env.CHAT_ID, tgUser.id);
  if (task === "invite") completed = user.invites >= 1;

  if (!completed) return json({ ok: false, error: "not completed" }, 409);

  const insert = await env.DB.prepare(
    `INSERT OR IGNORE INTO task_claims (user_id, task, claimed_at) VALUES (?, ?, ?)`
  )
    .bind(user.id, task, Date.now())
    .run();

  if (insert.meta.changes) {
    await env.DB.prepare(`UPDATE users SET balance = balance + ? WHERE id = ?`)
      .bind(rewards[task], user.id)
      .run();
  }

  const fresh = await env.DB.prepare(`SELECT balance FROM users WHERE id = ?`)
    .bind(user.id)
    .first<{ balance: number }>();
  return json({
    ok: true,
    claimed: Boolean(insert.meta.changes),
    reward: insert.meta.changes ? rewards[task] : 0,
    balance: fresh?.balance ?? 0,
  });
};

const handleTopup = async (env: Env, body: any) => {
  const { user } = await authenticate(env, body.initData);
  const amount = Math.floor(Number(body.amount));
  if (!Number.isFinite(amount) || amount < 1 || amount > 10000) {
    return json({ ok: false, error: "bad amount" }, 400);
  }

  const paymentId = `p_${user.id}_${Date.now()}`;
  await env.DB.prepare(
    `INSERT INTO payments (id, user_id, amount, status, created_at) VALUES (?, ?, ?, 'pending', ?)`
  )
    .bind(paymentId, user.id, amount, Date.now())
    .run();

  const invoice = await tg(env, "createInvoiceLink", {
    title: "Пополнение GiftStar",
    description: `${amount} звёзд на баланс`,
    payload: `topup:${user.id}:${amount}:${paymentId}`,
    currency: "XTR",
    prices: [{ label: "Звёзды", amount }],
  });

  if (!invoice.ok) return json({ ok: false, error: invoice.description }, 502);
  return json({ ok: true, invoice: invoice.result });
};

const handlePayment = async (env: Env, payment: any) => {
  const parts = String(payment.invoice_payload || "").split(":");
  if (parts[0] !== "topup") return;
  const userId = Number(parts[1]);
  const amount = Number(parts[2]);
  const paymentId = parts[3];
  if (!userId || !amount) return;

  const updated = await env.DB.prepare(
    `UPDATE payments SET status = 'paid' WHERE id = ? AND status = 'pending'`
  )
    .bind(paymentId)
    .run();
  if (!updated.meta.changes) return;

  await env.DB.prepare(`UPDATE users SET balance = balance + ? WHERE id = ?`)
    .bind(amount, userId)
    .run();

  await tg(env, "sendMessage", {
    chat_id: userId,
    text: `Баланс пополнен на ★ ${amount}.`,
  });
};


const decodeName = (value: string) => {
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return decodeURIComponent(
      [...binary]
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join("")
    );
  } catch {
    return "подарок";
  }
};

const handleWithdrawRequest = async (
  env: Env,
  msg: any,
  payload: string
) => {
  const parts = payload.split("_");
  const price = parts[1];
  // New links look like wd_<price>_<1|0>_<item uid>_<name>; 1 means a gift from
  // a free case. Older links have no uid and are still accepted.
  let freeCase = true;
  let itemUid = "";
  let encoded = "";
  if (parts[2] === "0" || parts[2] === "1") {
    freeCase = parts[2] === "1";
    if (/^\d+-\d+-[a-z0-9]+$/i.test(parts[3] || "")) {
      itemUid = parts[3];
      encoded = parts.slice(4).join("_");
    } else {
      encoded = parts.slice(3).join("_");
    }
  } else {
    encoded = parts.slice(2).join("_");
  }
  const name = decodeName(encoded || "");
  const requestId = `${msg.from.id}-${Date.now()}`;

  if (freeCase) {
    const owner = await env.DB.prepare(
      `SELECT invites FROM users WHERE id = ?`
    )
      .bind(msg.from.id)
      .first<{ invites: number }>();
    if ((owner?.invites ?? 0) < 5) {
      await tg(env, "sendMessage", {
        chat_id: msg.chat.id,
        text:
          "Для вывода подарка из бесплатного кейса нужно пригласить 5 друзей.\n" +
          `Сейчас приглашено: ${owner?.invites ?? 0} из 5.\n\n` +
          "Ссылка для приглашения — в профиле приложения GiftStar.",
      });
      return;
    }

    const paid = await env.DB.prepare(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE user_id = ? AND status = 'paid'`
    )
      .bind(msg.from.id)
      .first<{ total: number }>();

    if ((paid?.total ?? 0) < 25) {
      await tg(env, "sendMessage", {
        chat_id: msg.chat.id,
        text:
          "Вывод подарков из бесплатных кейсов доступен после пополнения баланса на 25★.\n" +
          `Сейчас пополнено: ★ ${paid?.total ?? 0} из 25.\n\n` +
          "Пополнить можно в приложении GiftStar.",
      });
      return;
    }
  }

  if (itemUid) {
    const duplicate = await env.DB.prepare(
      `SELECT 1 FROM withdrawals WHERE user_id = ? AND item_uid = ? AND status = 'pending'`
    )
      .bind(msg.from.id, itemUid)
      .first();
    if (duplicate) {
      await tg(env, "sendMessage", {
        chat_id: msg.chat.id,
        text:
          "Заявка на этот подарок уже на рассмотрении.\n" +
          "Дождись решения администратора — повторно отправлять не нужно.",
      });
      return;
    }
  }

  await env.DB.prepare(
    `INSERT INTO withdrawals (id, user_id, item, price, item_uid, status, created_at)
     VALUES (?, ?, ?, ?, ?, 'pending', ?)`
  )
    .bind(requestId, msg.from.id, name, Number(price) || 0, itemUid, Date.now())
    .run();

  await tg(env, "sendMessage", {
    chat_id: msg.chat.id,
    text:
      "Заявка на вывод отправлена.\n" +
      `Подарок: ${name}\nСумма: ★ ${price}\n\n` +
      "Администратор подтвердит вывод, после этого с тобой свяжется поддержка.",
  });

  await tg(env, "sendMessage", {
    chat_id: Number(env.ADMIN_ID),
    text:
      "Заявка на вывод\n" +
      `Пользователь: ${msg.from.first_name || ""} @${msg.from.username || "без_username"} (ID ${msg.from.id})\n` +
      `Подарок: ${name}\nСумма: ★ ${price}`,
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


const handleDrop = async (env: Env, body: any) => {
  const { tgUser, user } = await authenticate(env, body.initData);
  const caseSlug = String(body.caseSlug || "").slice(0, 64);
  const items = Array.isArray(body.items) ? body.items.slice(0, 5) : [];
  if (!items.length) return json({ ok: false, error: "no items" }, 400);

  const now = Date.now();
  for (const item of items) {
    await env.DB.prepare(
      `INSERT INTO drops (id, user_id, username, first_name, case_slug, item, price, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        crypto.randomUUID(),
        user.id,
        tgUser.username || "",
        tgUser.first_name || "",
        caseSlug,
        String(item.name || "").slice(0, 120),
        Math.floor(Number(item.price) || 0),
        now
      )
      .run();
  }

  const best = items.reduce(
    (max: number, item: any) => Math.max(max, Number(item.price) || 0),
    0
  );
  if (best >= 250) {
    const names = items
      .map((item: any) => `${item.name} (★${item.price})`)
      .join(", ");
    await tg(env, "sendMessage", {
      chat_id: Number(env.ADMIN_ID),
      text:
        "Крупный дроп\n" +
        `Пользователь: ${tgUser.first_name || ""} @${tgUser.username || "без_username"} (ID ${user.id})\n` +
        `Кейс: ${caseSlug}\n` +
        `Выпало: ${names}`,
    });
  }

  return json({ ok: true });
};

const handleRecentDrops = async (env: Env) => {
  const rows = await env.DB.prepare(
    `SELECT username, first_name, item, price FROM drops ORDER BY created_at DESC LIMIT 12`
  ).all<{
    username: string;
    first_name: string;
    item: string;
    price: number;
  }>();
  return json({
    ok: true,
    drops: rows.results.map((row) => {
      const name = row.username || row.first_name || "Игрок";
      return {
        name: name.length > 2 ? `${name.slice(0, 2)}***` : name,
        item: row.item,
        price: row.price,
      };
    }),
  });
};

const handlePromo = async (env: Env, body: any) => {
  const { user } = await authenticate(env, body.initData);
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return json({ ok: false, error: "Введи промокод" }, 400);

  const promo = await env.DB.prepare(
    `SELECT code, max_uses, used, case_slug, stars, user_id FROM promo_codes WHERE code = ? AND active = 1`
  )
    .bind(code)
    .first<{
      code: string;
      max_uses: number;
      used: number;
      case_slug: string;
      stars: number;
      user_id: number;
    }>();
  if (!promo) return json({ ok: false, error: "Промокод не найден" }, 404);
  if (promo.user_id && promo.user_id !== user.id) {
    return json({ ok: false, error: "Промокод не для твоего аккаунта" }, 403);
  }

  const already = await env.DB.prepare(
    `SELECT 1 FROM promo_uses WHERE code = ? AND user_id = ?`
  )
    .bind(code, user.id)
    .first();
  if (already) {
    return json(
      { ok: false, error: "Этот промокод уже активирован на твоём аккаунте" },
      409
    );
  }

  if (promo.used >= promo.max_uses) {
    return json({ ok: false, error: "Промокод закончился" }, 409);
  }

  const insert = await env.DB.prepare(
    `INSERT OR IGNORE INTO promo_uses (code, user_id, used_at) VALUES (?, ?, ?)`
  )
    .bind(code, user.id, Date.now())
    .run();
  if (!insert.meta.changes) {
    return json(
      { ok: false, error: "Этот промокод уже активирован на твоём аккаунте" },
      409
    );
  }

  const update = await env.DB.prepare(
    `UPDATE promo_codes SET used = used + 1 WHERE code = ? AND used < max_uses`
  )
    .bind(code)
    .run();
  if (!update.meta.changes) {
    await env.DB.prepare(
      `DELETE FROM promo_uses WHERE code = ? AND user_id = ?`
    )
      .bind(code, user.id)
      .run();
    return json({ ok: false, error: "Промокод закончился" }, 409);
  }

  if (promo.stars > 0) {
    await env.DB.prepare(
      `UPDATE users SET balance = balance + ? WHERE id = ?`
    )
      .bind(promo.stars, user.id)
      .run();
    const fresh = await env.DB.prepare(`SELECT balance FROM users WHERE id = ?`)
      .bind(user.id)
      .first<{ balance: number }>();
    return json({
      ok: true,
      stars: promo.stars,
      balance: fresh?.balance ?? 0,
      remaining: promo.max_uses - promo.used - 1,
    });
  }

  return json({
    ok: true,
    caseSlug: promo.case_slug,
    remaining: promo.max_uses - promo.used - 1,
  });
};


const handleSubscriptionCheck = async (env: Env, body: any) => {
  const { tgUser } = await authenticate(env, body.initData);
  const subscribed = await isMember(env, env.CHANNEL_ID, tgUser.id);
  return json({ ok: true, subscribed });
};

const handleTelegram = async (env: Env, request: Request) => {
  if (env.WEBHOOK_SECRET) {
    const secret = request.headers.get("x-telegram-bot-api-secret-token");
    if (secret !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
  }

  const update: any = await request.json();
  const msg = update.message;
  const webapp = env.WEBAPP_URL || DEFAULT_WEBAPP;

  if (msg?.text) {
    const chatId = msg.chat.id;
    const text = String(msg.text).trim();

    if (text.startsWith("/start")) {
      const payload = text.slice(6).trim();
      const user = msg.from;

      if (payload.startsWith("wd_")) {
        await handleWithdrawRequest(env, msg, payload);
        return new Response("ok");
      }

      await env.DB.prepare(
        `INSERT INTO users (id, username, first_name, balance, received, invites, created_at)
         VALUES (?, ?, ?, 0, 0, 0, ?)
         ON CONFLICT(id) DO UPDATE SET username = excluded.username, first_name = excluded.first_name`
      )
        .bind(user.id, user.username || "", user.first_name || "", Date.now())
        .run();

      if (payload.startsWith("ref_")) {
        const inviter = Number(payload.slice(4));
        if (inviter && inviter !== user.id) {
          const insert = await env.DB.prepare(
            `INSERT OR IGNORE INTO referrals (referred_id, inviter_id, created_at) VALUES (?, ?, ?)`
          )
            .bind(user.id, inviter, Date.now())
            .run();
          if (insert.meta.changes) {
            await env.DB.prepare(
              `UPDATE users SET invites = invites + 1 WHERE id = ?`
            )
              .bind(inviter)
              .run();
            await tg(env, "sendMessage", {
              chat_id: inviter,
              text: "По твоей ссылке пришёл новый друг. +1 к приглашениям.",
            });
          }
        }
      }

      await tg(env, "sendMessage", {
        chat_id: chatId,
        text:
          "Это GiftStar — кейсы с подарками Telegram и NFT.\n" +
          "Ежедневный кейс за 1★, бесплатные кейсы и вывод подарков.\n\n" +
          "Подпишись на канал — откроются бесплатные кейсы.",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Открыть GiftStar", web_app: { url: webapp } }],
            [
              { text: "Наш канал", url: "https://t.me/GiftsStarchannel" },
              {
                text: "Пригласить друга",
                url: `https://t.me/testludkabot?start=ref_${user.id}`,
              },
            ],
            [{ text: "Мой ID", callback_data: "my_id" }],
          ],
        },
      });
      return new Response("ok");
    }

    if (text === "/stars" || text === "/stats") {
      if (String(msg.from.id) !== env.ADMIN_ID) {
        await tg(env, "sendMessage", {
          chat_id: chatId,
          text: "Нет доступа.",
        });
        return new Response("ok");
      }

      const balance = await tg(env, "getMyStarBalance", {});
      const users = await env.DB.prepare(`SELECT COUNT(*) AS count FROM users`).first<{ count: number }>();
      const paid = await env.DB.prepare(
        `SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'paid'`
      ).first<{ count: number; total: number }>();
      const pending = await env.DB.prepare(
        `SELECT COUNT(*) AS count FROM withdrawals WHERE status = 'pending'`
      ).first<{ count: number }>();

      await tg(env, "sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text:
          `⭐ <b>Баланс бота:</b> ${balance.ok ? balance.result.amount : "?"} Stars\n` +
          `👥 Пользователей: <b>${users?.count ?? 0}</b>\n` +
          `💳 Оплачено через бота: <b>${paid?.total ?? 0} ★</b> (${paid?.count ?? 0} платежей)\n` +
          `📤 Заявок на вывод: <b>${pending?.count ?? 0}</b>\n\n` +
          "Вывод Stars: @BotFather → /mybots → бот → <b>Bot Payments</b> → вывод через Fragment.\n" +
          "Учитывай: Stars доступны для вывода через ~21 день, комиссия/условия — на стороне Fragment.",
      });
      return new Response("ok");
    }

    if (text.startsWith("/users")) {
      if (String(msg.from.id) !== env.ADMIN_ID) {
        await tg(env, "sendMessage", { chat_id: chatId, text: "Нет доступа." });
        return new Response("ok");
      }
      const limit = Math.min(
        50,
        Math.max(5, Number(text.split(/\s+/)[1]) || 20)
      );
      const total = await env.DB.prepare(
        `SELECT COUNT(*) AS count FROM users`
      ).first<{ count: number }>();
      const rows = await env.DB.prepare(
        `SELECT id, username, first_name, balance, invites, created_at
         FROM users ORDER BY created_at DESC LIMIT ?`
      )
        .bind(limit)
        .all<{
          id: number;
          username: string;
          first_name: string;
          balance: number;
          invites: number;
          created_at: number;
        }>();
      const lines = rows.results.map((row) => {
        const date = new Date(row.created_at + 3 * 3600 * 1000)
          .toISOString()
          .slice(0, 16)
          .replace("T", " ");
        const who = row.username
          ? `@${row.username}`
          : row.first_name || "без имени";
        return `${date} · ${who} · ${row.id} · ★${row.balance}`;
      });
      await tg(env, "sendMessage", {
        chat_id: chatId,
        text:
          `Всего пользователей: ${total?.count ?? 0}\n` +
          `Последние ${rows.results.length}:\n\n` +
          (lines.join("\n") || "пусто"),
      });
      return new Response("ok");
    }

    if (text === "/drops") {
      if (String(msg.from.id) !== env.ADMIN_ID) {
        await tg(env, "sendMessage", { chat_id: chatId, text: "Нет доступа." });
        return new Response("ok");
      }
      const rows = await env.DB.prepare(
        `SELECT user_id, username, first_name, case_slug, item, price, created_at
         FROM drops ORDER BY created_at DESC LIMIT 15`
      ).all<{
        user_id: number;
        username: string;
        first_name: string;
        case_slug: string;
        item: string;
        price: number;
        created_at: number;
      }>();
      if (!rows.results.length) {
        await tg(env, "sendMessage", { chat_id: chatId, text: "Дропов пока нет." });
        return new Response("ok");
      }
      const lines = rows.results.map((row) => {
        const time = new Date(row.created_at + 3 * 3600 * 1000)
          .toISOString()
          .slice(11, 16);
        const who = row.username
          ? `@${row.username}`
          : `${row.first_name || "без имени"} (${row.user_id})`;
        return `${time} · ${who} · ${row.case_slug} · ${row.item} — ★${row.price}`;
      });
      await tg(env, "sendMessage", {
        chat_id: chatId,
        text: "Последние дропы (МСК):\n\n" + lines.join("\n"),
      });
      return new Response("ok");
    }

    if (text === "/id" || text === "/myid") {
      await tg(env, "sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text: `Твой Telegram ID: <code>${msg.from.id}</code>`,
      });
      return new Response("ok");
    }

    if (text === "/admin") {
      const isAdmin = String(msg.from.id) === env.ADMIN_ID;
      await tg(env, "sendMessage", {
        chat_id: chatId,
        text: isAdmin ? "Ты админ GiftStar." : "Нет доступа.",
      });
      return new Response("ok");
    }
  }

  if (update.pre_checkout_query) {
    await tg(env, "answerPreCheckoutQuery", {
      pre_checkout_query_id: update.pre_checkout_query.id,
      ok: true,
    });
    return new Response("ok");
  }

  if (msg?.successful_payment) {
    await handlePayment(env, msg.successful_payment);
    return new Response("ok");
  }

  const cb = update.callback_query;
  if (cb) {
    if (cb.data === "my_id") {
      await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });
      await tg(env, "sendMessage", {
        chat_id: cb.message.chat.id,
        parse_mode: "HTML",
        text: `Твой Telegram ID: <code>${cb.from.id}</code>`,
      });
      return new Response("ok");
    }

    if (cb.data?.startsWith("withdraw:")) {
      if (String(cb.from.id) !== env.ADMIN_ID) {
        await tg(env, "answerCallbackQuery", {
          callback_query_id: cb.id,
          text: "Нет доступа",
          show_alert: true,
        });
        return new Response("ok");
      }
      const [, decision, requestId] = cb.data.split(":");
      await env.DB.prepare(`UPDATE withdrawals SET status = ? WHERE id = ?`)
        .bind(decision === "ok" ? "approved" : "rejected", requestId)
        .run();
      await tg(env, "answerCallbackQuery", {
        callback_query_id: cb.id,
        text: decision === "ok" ? "Вывод подтверждён" : "Заявка отклонена",
      });
      await tg(env, "editMessageText", {
        chat_id: cb.message.chat.id,
        message_id: cb.message.message_id,
        text:
          cb.message.text +
          `\n\n${decision === "ok" ? "✅ Подтверждено" : "❌ Отклонено"}`,
      });
    }
  }

  return new Response("ok");
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    try {
      if (url.pathname === "/" || url.pathname === "/health") {
        return json({ ok: true, service: "giftstar-api" });
      }

      if (url.pathname === "/telegram" && request.method === "POST") {
        return await handleTelegram(env, request);
      }

      if (request.method !== "POST") return json({ ok: false }, 405);
      const body = await request.json<any>().catch(() => ({}));
      const initData = body.initData || request.headers.get("x-init-data") || "";

      if (url.pathname === "/api/state") return await handleState(env, initData);
      if (url.pathname === "/api/spend") return await handleSpend(env, { ...body, initData });
      if (url.pathname === "/api/credit") return await handleCredit(env, { ...body, initData });
      if (url.pathname === "/api/tasks/check") return await handleTask(env, { ...body, initData });
      if (url.pathname === "/api/topup") return await handleTopup(env, { ...body, initData });
      if (url.pathname === "/api/promo/activate") return await handlePromo(env, { ...body, initData });
      if (url.pathname === "/api/drop") return await handleDrop(env, { ...body, initData });
      if (url.pathname === "/api/drops/recent") return await handleRecentDrops(env);
      if (url.pathname === "/api/subscription/check") return await handleSubscriptionCheck(env, { ...body, initData });

      return json({ ok: false, error: "not found" }, 404);
    } catch (error: any) {
      return json({ ok: false, error: error?.message || "server error" }, 400);
    }
  },
};
