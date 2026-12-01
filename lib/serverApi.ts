import constant from "@/constants";
import WebApp from "@/lib/telegram";

export interface ServerState {
  ok: boolean;
  userId: number;
  balance: number;
  received: number;
  invites: number;
  topup?: number;
  tasks: string[];
}

const base = constant.API_URL;

const call = async <T>(path: string, body: Record<string, unknown> = {}): Promise<T | null> => {
  if (!base) return null;
  const initData = WebApp.initData || "";
  if (!initData) return null;
  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ initData, ...body }),
    });
    const data = (await res.json()) as T & { ok?: boolean };
    if (!res.ok || data.ok === false) return null;
    return data;
  } catch {
    return null;
  }
};

export const getServerState = () => call<ServerState>("/api/state");

export const serverSpend = (amount: number) =>
  call<{ ok: boolean; balance: number }>("/api/spend", { amount });

export const serverCredit = (amount: number) =>
  call<{ ok: boolean; balance: number }>("/api/credit", { amount });

export const checkTask = (task: string) =>
  call<{ ok: boolean; claimed: boolean; reward: number; balance: number }>(
    "/api/tasks/check",
    { task }
  );

export const createTopup = (amount: number) =>
  call<{ ok: boolean; invoice: string }>("/api/topup", { amount });

export const openInvoice = (url: string, done?: (status: string) => void) => {
  try {
    WebApp.openInvoice(url, (status: string) => done?.(status));
  } catch {
    window.open(url, "_blank");
  }
};


export const activatePromo = async (code: string) => {
  if (!base) return null;
  const initData = WebApp.initData || "";
  if (!initData) return null;
  try {
    const res = await fetch(`${base}/api/promo/activate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ initData, code }),
    });
    return (await res.json()) as {
      ok: boolean;
      error?: string;
      remaining?: number;
      already?: boolean;
      caseSlug?: string;
      stars?: number;
      balance?: number;
    };
  } catch {
    return null;
  }
};


export const checkSubscription = () =>
  call<{ ok: boolean; subscribed: boolean }>("/api/subscription/check");

export const reportDrop = (
  caseSlug: string,
  items: Array<{ name: string; price: number }>
) => call<{ ok: boolean }>("/api/drop", { caseSlug, items });
