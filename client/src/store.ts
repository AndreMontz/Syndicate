import { create } from "zustand";
import { Api } from "./api";
import type { ChatMessage, MeResponse } from "./types";

interface AppState {
  me: MeResponse | null;
  loading: boolean;
  error: string | null;
  online: number;
  lastIdleTick: number;
  globalChat: ChatMessage[];
  guildChat: ChatMessage[];
  dmChats: Record<number, ChatMessage[]>;
  notifications: any[];
  setMe: (me: MeResponse | null) => void;
  refreshMe: () => Promise<void>;
  setOnline: (n: number) => void;
  pushChat: (m: ChatMessage) => void;
  setHistory: (channel: string, msgs: ChatMessage[]) => void;
  refreshNotifications: () => Promise<void>;
}

export const useApp = create<AppState>((set, get) => ({
  me: null,
  loading: false,
  error: null,
  online: 0,
  lastIdleTick: Date.now(),
  globalChat: [],
  guildChat: [],
  dmChats: {},
  notifications: [],
  setMe: (me) => set({ me }),
  refreshMe: async () => {
    set({ loading: true });
    try {
      const me = await Api.me();
      set({ me, loading: false, error: null });
    } catch (e: any) {
      set({ error: e.message || "Erro", loading: false });
    }
  },
  setOnline: (n) => set({ online: n }),
  pushChat: (m) => {
    if (m.channel === "global") {
      set({ globalChat: [...get().globalChat, m].slice(-200) });
    } else if (m.channel === "guild") {
      set({ guildChat: [...get().guildChat, m].slice(-200) });
    } else if (m.channel.startsWith("dm:")) {
      const otherId = m.from_id === get().me?.user.id ? m.to_id! : m.from_id;
      const dm = get().dmChats[otherId] || [];
      set({ dmChats: { ...get().dmChats, [otherId]: [...dm, m].slice(-200) } });
    }
  },
  setHistory: (channel, msgs) => {
    if (channel === "global") set({ globalChat: msgs });
    else if (channel === "guild") set({ guildChat: msgs });
    else if (channel.startsWith("dm:")) {
      const otherId = Number(channel.slice(3));
      set({ dmChats: { ...get().dmChats, [otherId]: msgs } });
    }
  },
  refreshNotifications: async () => {
    try {
      const list = await Api.notifications();
      set({ notifications: list });
    } catch {
      // ignore
    }
  },
}));
