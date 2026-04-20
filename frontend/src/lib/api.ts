// Typed API client for Food Playlist
import type {
  Producer,
  Product,
  ConsumerProfile,
  Subscription,
  Order,
  Issue,
  AgentProducerFeed,
  AgentPreferenceFile,
} from "@/types";

const BASE = "/api";

let _authToken: string | null = null;

export function setAuthToken(token: string | null) {
  _authToken = token;
}

export function getAuthToken(): string | null {
  return _authToken;
}

async function request<T>(
  path: string,
  init?: RequestInit & { params?: Record<string, string | number | boolean | undefined> },
): Promise<T> {
  let url = `${BASE}${path}`;
  if (init?.params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(init.params)) {
      if (v !== undefined) qs.set(k, String(v));
    }
    const qsStr = qs.toString();
    if (qsStr) url += `?${qsStr}`;
  }

  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && (init?.body instanceof FormData) === false) {
    headers.set("Content-Type", "application/json");
  }
  if (_authToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${_authToken}`);
  }

  const res = await fetch(url, { ...init, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    const err = new Error(`${res.status}: ${text}`) as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  // ── Auth ────────────────────────────────────────────────────────────
  register: (body: { email: string; password: string; name: string; role: "consumer" | "producer" }) =>
    request<{ token: string; user: ConsumerProfile | Producer }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: ConsumerProfile | Producer }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  me: () => request<ConsumerProfile | Producer>("/auth/me"),

  // ── Producers ───────────────────────────────────────────────────────
  getProducers: (params?: { lat?: number; lng?: number; radius?: number; category?: string }) =>
    request<{ producers: Producer[]; total: number }>("/producers", { params }),

  getProducer: (slug: string) =>
    request<Producer>(`/producers/${encodeURIComponent(slug)}`),

  getProducerProducts: (producerId: string) =>
    request<{ products: Product[] }>(`/producers/${producerId}/products`),

  // ── Consumer ───────────────────────────────────────────────────────
  updatePreferences: (body: Partial<ConsumerProfile>) =>
    request<ConsumerProfile>("/consumers/me/preferences", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  getPreferenceFile: () =>
    request<AgentPreferenceFile>("/consumers/me/preferences.json"),

  // ── Subscriptions ──────────────────────────────────────────────────
  getSubscriptions: () =>
    request<{ subscriptions: Subscription[] }>("/subscriptions"),

  createSubscription: (body: {
    producer_id: string;
    frequency: "weekly" | "biweekly" | "monthly";
    items: Array<{ product_id: string; quantity: number }>;
  }) =>
    request<Subscription>("/subscriptions", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateSubscription: (id: string, body: Partial<Subscription>) =>
    request<Subscription>(`/subscriptions/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  cancelSubscription: (id: string) =>
    request<{ ok: boolean }>(`/subscriptions/${id}`, { method: "DELETE" }),

  // ── Orders ─────────────────────────────────────────────────────────
  getOrders: (params?: { status?: string; limit?: number; offset?: number }) =>
    request<{ orders: Order[]; total: number }>("/orders", { params }),

  getOrder: (id: string) => request<Order>(`/orders/${id}`),

  approveOrder: (id: string) =>
    request<Order>(`/orders/${id}/approve`, { method: "POST" }),

  cancelOrder: (id: string) =>
    request<Order>(`/orders/${id}/cancel`, { method: "POST" }),

  // ── Issues ─────────────────────────────────────────────────────────
  getIssues: () => request<{ issues: Issue[] }>("/issues"),

  createIssue: (body: {
    order_id: string;
    type: Issue["type"];
    description: string;
  }) =>
    request<Issue>("/issues", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // ── Agent Endpoints ─────────────────────────────────────────────────
  getAgentProducerFeed: (params: { lat: number; lng: number; radius: number }) =>
    request<AgentProducerFeed>("/agents/producers", { params }),

  agentSubmitOrder: (body: {
    producer_id: string;
    items: Array<{ product_id: string; quantity: number }>;
    delivery_type: "delivery" | "pickup";
    delivery_date: string;
    notes?: string;
  }) =>
    request<Order>("/agents/orders", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
