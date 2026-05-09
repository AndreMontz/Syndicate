import { Router } from "express";
import { db } from "../db";
import { AuthedRequest, authMiddleware } from "../auth";
import { getProfile, setTactic } from "../game/profile";
import { totalEquippedPower } from "../game/items";
import { getGuildOf } from "../game/guild";
import { FACTIONS } from "../game/data";

const router = Router();
router.use(authMiddleware);

router.get("/me", (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const user = db.prepare("SELECT id, email, agent_name, avatar, created_at FROM users WHERE id = ?").get(userId);
  const profile = getProfile(userId);
  const { power, stats, equipped } = totalEquippedPower(userId);
  const guild = getGuildOf(userId);
  res.json({
    user,
    profile,
    combat: { power, stats },
    equipped,
    guild,
    factions: FACTIONS,
    research_unlocked: JSON.parse(profile.research_unlocked || "[]"),
  });
});

router.post("/tactic", (req: AuthedRequest, res) => {
  const tactic = String(req.body?.tactic ?? "");
  if (!setTactic(req.userId!, tactic)) return res.status(400).json({ error: "invalid_tactic" });
  res.json({ ok: true });
});

router.post("/title", (req: AuthedRequest, res) => {
  const title = String(req.body?.title ?? "").slice(0, 24);
  db.prepare("UPDATE profiles SET title = ? WHERE user_id = ?").run(title, req.userId!);
  res.json({ ok: true });
});

router.get("/notifications", (req: AuthedRequest, res) => {
  const rows = db.prepare(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50"
  ).all(req.userId!);
  res.json(rows.map((r: any) => ({ ...r, payload: JSON.parse(r.payload || "{}") })));
});

router.post("/notifications/read", (req: AuthedRequest, res) => {
  db.prepare("UPDATE notifications SET read = 1 WHERE user_id = ?").run(req.userId!);
  res.json({ ok: true });
});

router.get("/players", (req: AuthedRequest, res) => {
  const search = String(req.query.q ?? "");
  const me = req.userId!;
  let rows;
  if (search) {
    rows = db
      .prepare(
        `SELECT u.id, u.agent_name, p.level, p.reputation, p.faction
         FROM users u JOIN profiles p ON p.user_id = u.id
         WHERE u.agent_name LIKE ? AND u.id != ?
         ORDER BY p.level DESC LIMIT 30`
      )
      .all("%" + search + "%", me);
  } else {
    rows = db
      .prepare(
        `SELECT u.id, u.agent_name, p.level, p.reputation, p.faction
         FROM users u JOIN profiles p ON p.user_id = u.id
         WHERE u.id != ?
         ORDER BY u.last_seen_at DESC LIMIT 30`
      )
      .all(me);
  }
  res.json(rows);
});

export default router;
