import { Server as SocketIOServer } from "socket.io";
import { db } from "./db";
import { config } from "./config";
import { processAuctionTick } from "./game/market";
import { clearOldJobs } from "./game/jobs";
import { ensureSeason } from "./game/season";

export function startTicker(io: SocketIOServer) {
  setInterval(() => {
    try {
      const settled = processAuctionTick();
      if (settled > 0) io.emit("market:settled", { count: settled });
      clearOldJobs();
      ensureSeason();
      // Notify users with completed jobs
      const completedJobs = db.prepare(
        "SELECT user_id FROM jobs WHERE claimed = 0 AND ends_at <= ?"
      ).all(Date.now()) as { user_id: number }[];
      const userIds = new Set(completedJobs.map((j) => j.user_id));
      for (const uid of userIds) {
        io.to("user:" + uid).emit("idle:job_ready");
      }
      const completedCrafts = db.prepare(
        "SELECT user_id FROM crafts WHERE claimed = 0 AND ends_at <= ?"
      ).all(Date.now()) as { user_id: number }[];
      const craftUsers = new Set(completedCrafts.map((c) => c.user_id));
      for (const uid of craftUsers) {
        io.to("user:" + uid).emit("idle:craft_ready");
      }
    } catch (err) {
      console.error("[ticker] error", err);
    }
  }, config.tickIntervalMs);
}
