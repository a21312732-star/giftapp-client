import constant from "@/constants";
import {
  currentUserTransactions,
  demoPaymentStatus,
  demoUser,
  findGift,
  findTransaction,
  findUser,
  giftTransactions,
  gifts,
  leaderboardUsers,
  userGiftItems,
} from "./mockData";

/**
 * Demo backend.
 *
 * Intercepts requests to the (now unreachable) production API and to the
 * asset CDN, and answers with deterministic mock data so the Mini App can be
 * previewed outside Telegram.
 */

const jsonResponse = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const ok = (data: unknown) => jsonResponse({ success: true, data, error: "", code: 200 });

const notFound = (message = "Not found") =>
  jsonResponse({ success: false, data: null, error: message, code: 404 }, 404);

const paginate = <T,>(items: T[], url: URL) => {
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.max(1, Number(url.searchParams.get("limit") || 10));
  const start = (page - 1) * limit;
  const slice = items.slice(start, start + limit);
  return {
    items: slice,
    total: items.length,
    hasNext: start + limit < items.length,
  };
};

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const value = parseInt(
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean,
    16
  );
  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
};

const shapeLayer = (
  index: number,
  name: string,
  color: [number, number, number],
  size: [number, number],
  radius: number,
  position: [number, number, number] = [100, 104, 0]
) => ({
  ddd: 0,
  ind: index,
  ty: 4,
  nm: name,
  sr: 1,
  ks: {
    o: { a: 0, k: 100, ix: 11 },
    r: { a: 0, k: 0, ix: 10 },
    p: { a: 0, k: position, ix: 2 },
    a: { a: 0, k: [0, 0, 0], ix: 1 },
    s: { a: 0, k: [100, 100, 100], ix: 6 },
  },
  ao: 0,
  shapes: [
    {
      ty: "gr",
      it: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: size, ix: 2 },
          p: { a: 0, k: [0, 0], ix: 3 },
          r: { a: 0, k: radius, ix: 4 },
          nm: "Rect",
          mn: "ADBE Vector Shape - Rect",
          hd: false,
        },
        {
          ty: "fl",
          c: { a: 0, k: [...color, 1], ix: 4 },
          o: { a: 0, k: 100, ix: 5 },
          r: 1,
          bm: 0,
          nm: "Fill",
          mn: "ADBE Vector Graphic - Fill",
          hd: false,
        },
        {
          ty: "tr",
          p: { a: 0, k: [0, 0], ix: 2 },
          a: { a: 0, k: [0, 0], ix: 1 },
          s: { a: 0, k: [100, 100], ix: 3 },
          r: { a: 0, k: 0, ix: 6 },
          o: { a: 0, k: 100, ix: 7 },
          sk: { a: 0, k: 0, ix: 4 },
          sa: { a: 0, k: 0, ix: 5 },
          nm: "Transform",
        },
      ],
      nm: name,
      np: 3,
      cix: 2,
      bm: 0,
      ix: 1,
      mn: "ADBE Vector Group",
      hd: false,
    },
  ],
  ip: 0,
  op: 60,
  st: 0,
  bm: 0,
});

const tabIcon = (name: string) => {
  const color: Record<string, [number, number, number]> = {
    "tab-store": [0.32, 0.53, 0.76],
    "tab-gifts": [0.68, 0.5, 0.9],
    "tab-leaderboard": [0.95, 0.79, 0.3],
    "tab-profile": [0.4, 0.78, 0.71],
  };
  const rgb = color[name] ?? [0.62, 0.63, 0.66];
  const layer = shapeLayer(
    1,
    name,
    rgb,
    name === "tab-leaderboard" ? [42, 22] : name === "tab-profile" ? [36, 36] : [44, 44],
    name === "tab-profile" ? 18 : 10,
    [50, 50, 0]
  );
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 1,
    w: 100,
    h: 100,
    nm: name,
    ddd: 0,
    assets: [],
    layers: [layer],
  };
};

const lottieFor = (color: string) => {
  const rgb = hexToRgb(color);
  const light: [number, number, number] = [
    Math.min(1, rgb[0] + 0.35),
    Math.min(1, rgb[1] + 0.35),
    Math.min(1, rgb[2] + 0.35),
  ];
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 60,
    w: 200,
    h: 200,
    nm: "demo-gift",
    ddd: 0,
    assets: [],
    layers: [
      shapeLayer(1, "RibbonV", light, [22, 116], 6, [100, 100, 0]),
      shapeLayer(2, "RibbonH", light, [124, 22], 6, [100, 100, 0]),
      shapeLayer(3, "Box", rgb, [124, 110], 26, [100, 100, 0]),
    ],
  };
};

const patternSvg = (color: string) => {
  const width = 200;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 ${width} ${width}">
  <defs>
    <radialGradient id="glow" cx="22%" cy="12%" r="90%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="${color}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${width}" fill="url(#glow)"/>
  <rect width="${width}" height="${width}" fill="url(#sheen)"/>
</svg>`;
};

const assetResponse = (path: string) => {
  const pattern = path.match(/\/patterns\/([^/]+)\.svg$/);
  if (pattern) {
    const gift = gifts.find((item) => item.patternID === pattern[1]);
    return new Response(patternSvg(gift?.color ?? "#5288c1"), {
      status: 200,
      headers: { "Content-Type": "image/svg+xml" },
    });
  }

  const tab = path.match(/\/animations\/tabs\/([^/]+)\.json$/);
  if (tab) {
    return jsonResponse(tabIcon(tab[1]));
  }

  const animation = path.match(/\/animations\/([^/]+)\/([^/]+)\.json$/);
  if (animation) {
    const gift = gifts.find((item) => item.lottieID === animation[2]);
    const color = gift?.color ?? "#f2c94c";
    return jsonResponse(lottieFor(color));
  }

  return notFound("Asset not found");
};

const handleApi = (url: URL, method: string) => {
  const path = url.pathname;

  if (method === "GET" && path === "/gift/list") {
    return ok({ gifts });
  }

  const giftById = path.match(/^\/gift\/([^/]+)$/);
  if (method === "GET" && giftById) {
    const gift = findGift(decodeURIComponent(giftById[1]));
    return gift ? ok(gift) : notFound("Gift not found");
  }

  const giftTx = path.match(/^\/gift\/transaction\/list\/([^/]+)$/);
  if (method === "GET" && giftTx) {
    return ok(paginate(giftTransactions(decodeURIComponent(giftTx[1])), url));
  }

  const txBySlug = path.match(/^\/transaction\/list\/([^/]+)$/);
  if (method === "GET" && txBySlug) {
    return ok({ transactions: giftTransactions(decodeURIComponent(txBySlug[1])) });
  }

  const txById = path.match(/^\/transaction\/([^/]+)\/(\d+)$/);
  if (method === "GET" && txById) {
    const tx = findTransaction(txById[1]);
    return tx ? ok(tx) : notFound("Transaction not found");
  }

  const profile = path.match(/^\/user\/profile\/(\d+)$/);
  if (method === "GET" && profile) {
    const user = findUser(Number(profile[1]));
    return user ? ok(user) : notFound("User not found");
  }

  if (method === "GET" && path === "/user/gift/list") {
    const id = url.searchParams.get("id");
    const pending = url.searchParams.get("status") === "pending";
    const items = userGiftItems(id ? Number(id) : undefined, pending);
    return ok(paginate(items, url));
  }

  if (method === "GET" && path === "/user/transaction/list") {
    return ok(paginate(currentUserTransactions, url));
  }

  if (method === "GET" && path === "/leaderboard") {
    const search = (url.searchParams.get("search") || "").trim().toLowerCase();
    const filtered = search
      ? leaderboardUsers.filter((user) =>
          `${user.firstName} ${user.lastName ?? ""} ${user.username ?? ""}`
            .toLowerCase()
            .includes(search)
        )
      : leaderboardUsers;
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = Math.max(1, Number(url.searchParams.get("limit") || 10));
    const start = (page - 1) * limit;
    return ok({
      users: filtered.slice(start, start + limit),
      total: filtered.length,
      hasNext: start + limit < filtered.length,
    });
  }

  const invoiceCreate = path.match(/^\/invoice\/create-invoice\/([^/]+)$/);
  if (method === "POST" && invoiceCreate) {
    const gift = findGift(decodeURIComponent(invoiceCreate[1]));
    return ok({
      paymentUrl: "https://t.me/",
      webAppUrl: "https://t.me/",
      miniAppUrl: "https://t.me/",
      paymentId: gift ? Number(gift.price) : 1,
    });
  }

  if (method === "GET" && path.startsWith("/invoice/status/")) {
    return ok(demoPaymentStatus);
  }

  if (method === "GET" && path === "/admin/status") {
    return ok({ isAdmin: false, isSuperAdmin: false });
  }

  if (method === "GET" && path === "/admin/list") {
    return ok({ admins: [] });
  }

  if (path.startsWith("/admin/")) {
    return ok(null);
  }

  return notFound(`No demo handler for ${method} ${path}`);
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

let installed = false;

export const installMockFetch = () => {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const realFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
        ? input.href
        : input.url;

    if (rawUrl.startsWith(constant.ASSETS_PREFIX)) {
      const url = new URL(rawUrl);
      await wait(40);
      return assetResponse(url.pathname);
    }

    if (rawUrl.startsWith(constant.BASE_URL)) {
      const url = new URL(rawUrl);
      await wait(140);
      return handleApi(url, (init?.method || "GET").toUpperCase());
    }

    return realFetch(input as RequestInfo, init);
  };

  // Keep the mocked "current user" available for debugging.
  (window as unknown as Record<string, unknown>).__gifterDemoUser = demoUser;
};

export { demoUser };
