import { Router } from "express";
import { db } from "../db";
import { AuthedRequest, authMiddleware } from "../auth";
import { getGuildOf } from "../game/guild";

const router = Router();
router.use(authMiddleware);

router.get("/history", (req: AuthedRequest, res) => {
  const channel = String(req.query.channel ?? "global");
  const userId = req.userId!;
  let rows: any[] = [];
  if (channel === "global") {
    rows = db
      .prepare(
        `SELECT cm.*, u.agent_name FROM chat_messages cm
         JOIN users u ON u.id = cm.from_id
         WHERE cm.channel = 'global'
         ORDER BY cm.created_at DESC LIMIT 50`
      )
      .all();
  } else if (channel === "guild") {
    const g = getGuildOf(userId);
    if (!g) return res.json([]);
    rows = db
      .prepare(
        `SELECT cm.*, u.agent_name FROM chat_messages cm
         JOIN users u ON u.id = cm.from_id
         WHERE cm.channel = ?
         ORDER BY cm.created_at DESC LIMIT 50`
      )
      .all("guild:" + g.id);
  } else if (channel.startsWith("dm:")) {
    const otherId = Number(channel.slice(3));
    rows = db
      .prepare(
        `SELECT cm.*, u.agent_name FROM chat_messages cm
         JOIN users u ON u.id = cm.from_id
         WHERE (cm.from_id = ? AND cm.to_id = ?) OR (cm.from_id = ? AND cm.to_id = ?)
         ORDER BY cm.created_at DESC LIMIT 50`
      )
      .all(userId, otherId, otherId, userId);
  }
  res.json(rows.reverse());
});

export default router;
