import express from "express";
import http from "http";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";
import path from "path";
import fs from "fs";
import { config } from "./config";
import { migrate } from "./db";
import { setupSockets } from "./sockets";
import { startTicker } from "./ticker";
import { ensureSeason } from "./game/season";

import authRouter from "./routes/auth";
import profileRouter from "./routes/profile";
import inventoryRouter from "./routes/inventory";
import jobsRouter from "./routes/jobs";
import craftingRouter from "./routes/crafting";
import marketRouter from "./routes/market";
import combatRouter from "./routes/combat";
import guildRouter from "./routes/guild";
import leaderboardRouter from "./routes/leaderboard";
import researchRouter from "./routes/research";
import chatRouter from "./routes/chat";
import newsRouter from "./routes/news";

migrate();
ensureSeason();

const app = express();
app.use(express.json({ limit: "256kb" }));

const corsOpts: cors.CorsOptions = {
  origin: config.corsOrigin.includes("*") ? true : config.corsOrigin,
  credentials: true,
};
app.use(cors(corsOpts));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    name: "Syndicate Server",
    version: "0.1.0",
    time: Date.now(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/crafting", craftingRouter);
app.use("/api/market", marketRouter);
app.use("/api/combat", combatRouter);
app.use("/api/guild", guildRouter);
app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/research", researchRouter);
app.use("/api/chat", chatRouter);
app.use("/api/news", newsRouter);

// Optionally serve frontend build (when running in production).
// Resolve from a few likely locations regardless of cwd.
const candidates = [
  path.resolve(__dirname, "../../client/dist"),
  path.resolve(process.cwd(), "client/dist"),
  path.resolve(process.cwd(), "../client/dist"),
];
const clientDist = candidates.find((p) => fs.existsSync(p));
if (clientDist) {
  console.log("[server] Servindo cliente buildado de:", clientDist);
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  console.log("[server] (info) client/dist não encontrado — rode `npm run build --workspace client`.");
}

const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: { origin: config.corsOrigin.includes("*") ? "*" : config.corsOrigin, credentials: true },
});
setupSockets(io);
startTicker(io);

server.listen(config.port, config.host, () => {
  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║   SYNDICATE - Cyberpunk Idle MMO Server  ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log(`║   Bind:  ${config.host}:${config.port}`.padEnd(43) + "║");
  console.log(`║   Local: http://localhost:${config.port}`.padEnd(43) + "║");
  console.log("║   LAN:   http://<seu-ip>:" + config.port + " (acessível p/ amigos)".slice(0, 14).padEnd(0) + "  ║");
  console.log("╚══════════════════════════════════════════╝\n");
});
