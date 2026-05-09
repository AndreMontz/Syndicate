import { io, Socket } from "socket.io-client";
import { SERVER_URL, getToken } from "./api";

let socket: Socket | null = null;

export function connectSocket(): Socket {
  if (socket && socket.connected) return socket;
  if (socket) {
    socket.connect();
    return socket;
  }
  const url = SERVER_URL || window.location.origin;
  socket = io(url, {
    auth: { token: getToken() },
    autoConnect: true,
    transports: ["websocket", "polling"],
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): Socket | null {
  return socket;
}
