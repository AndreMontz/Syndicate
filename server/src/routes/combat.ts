import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { NPCS } from "../game/data";
import { fightNpc, fightPlayer, getCombatHistory } from "../game/combat";

const router = Router();
router.use(authMiddleware);

router.get("/npcs", (_req, res) => {
  res.json(NPCS);
});

router.get("/history", (req: AuthedRequest, res) => {
  const rows = getCombatHistory(req.userId!).map((r: any) => ({
    ...r,
    log: JSON.parse(r.log || "[]"),
    rewards: JSON.parse(r.rewards || "{}"),
  }));
  res.json(rows);
});

router.post("/fight-npc", (req: AuthedRequest, res) => {
  const npcId = String(req.body?.npcId ?? "");
  const r = fightNpc(req.userId!, npcId);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/fight-player", (req: AuthedRequest, res) => {
  const targetId = Number(req.body?.targetId);
  const r = fightPlayer(req.userId!, targetId);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

export default router;
