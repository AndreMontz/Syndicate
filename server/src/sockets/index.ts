import { Server as SocketIOServer, Socket } from "socket.io";
import { db } from "../db";
import { verifyToken } from "../auth";
import { getGuildOf } from "../game/guild";

interface ChatMsgPayload {
  channel: string; // "global" | "guild" | "dm:USERID"
  content: string;
  to?: number;
}

const onlineUsers = new Map<number, Set<string>>(); // userId -> set of socketIds

function broadcastOnline(io: SocketIOServer) {
  io.emit("online_count", { count: onlineUsers.size });
}

export function setupSockets(io: SocketIOServer) {
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("missing_token"));
    const payload = verifyToken(String(token));
    if (!payload) return next(new Error("invalid_token"));
    (socket.data as any).userId = payload.uid;
    (socket.data as any).agentName = payload.an;
    next();
  });

  io.on("connection", (socket) => {
    const userId: number = socket.data.userId;
    const agentName: string = socket.data.agentName;

    // Track online users
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId)!.add(socket.id);

    socket.join("user:" + userId);
    socket.join("global");
    const guild = getGuildOf(userId);
    if (guild) socket.join("guild:" + guild.id);
    broadcastOnline(io);

    socket.emit("welcome", { userId, agentName, online: onlineUsers.size });

    socket.on("chat:send", (payload: ChatMsgPayload) => {
      const content = String(payload?.content ?? "").trim().slice(0, 240);
      if (!content) return;
      const channel = String(payload?.channel ?? "global");
      let target = "global";
      let toId: number | null = null;
      let storedChannel = "global";
      if (channel === "global") {
        target = "global";
        storedChannel = "global";
      } else if (channel === "guild") {
        const g = getGuildOf(userId);
        if (!g) return;
        target = "guild:" + g.id;
        storedChannel = "guild:" + g.id;
      } else if (channel.startsWith("dm:")) {
        toId = Number(channel.slice(3));
        target = "user:" + toId;
        storedChannel = "dm:" + Math.min(userId, toId) + ":" + Math.max(userId, toId);
      } else {
        return;
      }
      db.prepare(
        "INSERT INTO chat_messages (channel, from_id, to_id, content, created_at) VALUES (?, ?, ?, ?, ?)"
      ).run(storedChannel, userId, toId, content, Date.now());
      const message = {
        channel,
        from_id: userId,
        agent_name: agentName,
        to_id: toId,
        content,
        created_at: Date.now(),
      };
      io.to(target).emit("chat:message", message);
      if (channel.startsWith("dm:")) {
        // Also send back to sender so DM shows up in their UI
        socket.emit("chat:message", message);
      }
    });

    socket.on("disconnect", () => {
      const set = onlineUsers.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) onlineUsers.delete(userId);
      }
      broadcastOnline(io);
    });
  });
}

export function emitToUser(io: SocketIOServer, userId: number, event: string, payload: any) {
  io.to("user:" + userId).emit(event, payload);
}

export function broadcastMarketEvent(io: SocketIOServer, event: string, payload: any) {
  io.emit("market:" + event, payload);
}

export function getOnlineCount() {
  return onlineUsers.size;
}
