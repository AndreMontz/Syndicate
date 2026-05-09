// Resolve server URL: in dev, vite proxy is used (relative URLs). In prod build,
// VITE_SERVER_URL points to the server.
export const SERVER_URL = (import.meta.env.VITE_SERVER_URL as string) || "";

export function apiUrl(path: string) {
  return SERVER_URL ? SERVER_URL.replace(/\/+$/, "") + path : path;
}

const TOKEN_KEY = "syndicate_token";

export function setToken(t: string | null) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;
  const r = await fetch(apiUrl("/api" + path), { ...options, headers });
  if (!r.ok) {
    let body: any;
    try {
      body = await r.json();
    } catch {
      body = { error: r.statusText };
    }
    throw new ApiError(r.status, body?.error || "request_failed", body);
  }
  if (r.status === 204) return undefined as unknown as T;
  return r.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, public body: any) {
    super(code);
  }
}

export const Api = {
  // Auth
  register: (email: string, password: string, agent_name: string) =>
    api<{ token: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, agent_name }),
    }),
  login: (email: string, password: string) =>
    api<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  // Profile
  me: () => api<import("./types").MeResponse>("/profile/me"),
  setTactic: (tactic: string) =>
    api("/profile/tactic", { method: "POST", body: JSON.stringify({ tactic }) }),
  setTitle: (title: string) =>
    api("/profile/title", { method: "POST", body: JSON.stringify({ title }) }),
  notifications: () => api<any[]>("/profile/notifications"),
  markNotificationsRead: () => api("/profile/notifications/read", { method: "POST" }),
  searchPlayers: (q?: string) =>
    api<any[]>("/profile/players" + (q ? "?q=" + encodeURIComponent(q) : "")),

  // Inventory
  inventory: () => api<import("./types").InventoryItem[]>("/inventory"),
  equip: (itemId: number) =>
    api("/inventory/equip", { method: "POST", body: JSON.stringify({ itemId }) }),
  unequip: (itemId: number) =>
    api("/inventory/unequip", { method: "POST", body: JSON.stringify({ itemId }) }),

  // Jobs
  jobsTemplates: () => api<import("./types").JobTemplate[]>("/jobs/templates"),
  jobsActive: () =>
    api<{ jobs: import("./types").ActiveJob[]; maxSlots: number }>("/jobs/active"),
  jobStart: (id: string) => api("/jobs/start", { method: "POST", body: JSON.stringify({ id }) }),
  jobClaim: (id: number) => api("/jobs/claim", { method: "POST", body: JSON.stringify({ id }) }),

  // Crafting
  craftRecipes: () => api<import("./types").Recipe[]>("/crafting/recipes"),
  craftActive: () => api<{ crafts: import("./types").ActiveCraft[] }>("/crafting/active"),
  craftStart: (id: string) =>
    api("/crafting/start", { method: "POST", body: JSON.stringify({ id }) }),
  craftClaim: (id: number) =>
    api("/crafting/claim", { method: "POST", body: JSON.stringify({ id }) }),
  dismantle: (itemId: number) =>
    api("/crafting/dismantle", { method: "POST", body: JSON.stringify({ itemId }) }),

  // Market
  marketTemplates: () => api<import("./types").ItemTemplate[]>("/market/templates"),
  marketSearch: (params: Record<string, any>) => {
    const qs = new URLSearchParams(params as any).toString();
    return api<import("./types").MarketListing[]>("/market/search" + (qs ? "?" + qs : ""));
  },
  marketMine: () => api<import("./types").MarketListing[]>("/market/mine"),
  marketHistory: (template_id: string) =>
    api<{ template_id: string; rarity: string; price: number; sold_at: number }[]>(
      "/market/history?template_id=" + encodeURIComponent(template_id)
    ),
  marketSuggest: (template_id: string, rarity: string) =>
    api<{ suggested: number; fee_rate: number }>(
      "/market/suggest?template_id=" + encodeURIComponent(template_id) + "&rarity=" + rarity
    ),
  marketList: (data: { itemId: number; qty: number; price: number; auction?: boolean; buyout?: number }) =>
    api("/market/list", { method: "POST", body: JSON.stringify(data) }),
  marketCancel: (id: number) =>
    api("/market/cancel", { method: "POST", body: JSON.stringify({ id }) }),
  marketBuy: (id: number) => api("/market/buy", { method: "POST", body: JSON.stringify({ id }) }),
  marketBid: (id: number, amount: number) =>
    api("/market/bid", { method: "POST", body: JSON.stringify({ id, amount }) }),

  // Combat
  npcs: () => api<import("./types").NpcTemplate[]>("/combat/npcs"),
  combatHistory: () => api<any[]>("/combat/history"),
  fightNpc: (npcId: string) =>
    api("/combat/fight-npc", { method: "POST", body: JSON.stringify({ npcId }) }),
  fightPlayer: (targetId: number) =>
    api("/combat/fight-player", { method: "POST", body: JSON.stringify({ targetId }) }),

  // Guild
  guildList: () => api<any[]>("/guild"),
  guildMine: () => api<{ guild: any | null; members?: any[] }>("/guild/me"),
  guildView: (id: number) => api<{ guild: any; members: any[] }>("/guild/" + id),
  guildCreate: (name: string, tag: string, faction: string) =>
    api("/guild/create", { method: "POST", body: JSON.stringify({ name, tag, faction }) }),
  guildJoin: (id: number) =>
    api("/guild/join", { method: "POST", body: JSON.stringify({ id }) }),
  guildLeave: () => api("/guild/leave", { method: "POST", body: JSON.stringify({}) }),
  guildDonate: (amount: number) =>
    api("/guild/donate", { method: "POST", body: JSON.stringify({ amount }) }),

  // Leaderboard / Season
  season: () =>
    api<{ season: { name: string; ends_at: number; starts_at: number }; board: any[] }>(
      "/leaderboard/season"
    ),
  reputationBoard: () => api<any[]>("/leaderboard/reputation"),
  wealthBoard: () => api<any[]>("/leaderboard/wealth"),

  // Research
  research: () => api<{ nodes: import("./types").ResearchNode[]; unlocked: string[]; points: number }>("/research"),
  researchUnlock: (id: string) =>
    api("/research/unlock", { method: "POST", body: JSON.stringify({ id }) }),

  // Chat
  chatHistory: (channel: string) =>
    api<import("./types").ChatMessage[]>(
      "/chat/history?channel=" + encodeURIComponent(channel)
    ),

  // News
  news: () => api<string[]>("/news"),

  // Health
  health: () => api<any>("/health"),
};
