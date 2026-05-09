import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { getInventory } from "../game/items";
import { equip, unequip } from "../game/equip";

const router = Router();
router.use(authMiddleware);

router.get("/", (req: AuthedRequest, res) => {
  const items = getInventory(req.userId!);
  res.json(items);
});

router.post("/equip", (req: AuthedRequest, res) => {
  const itemId = Number(req.body?.itemId);
  if (!itemId) return res.status(400).json({ error: "missing_itemId" });
  const r = equip(req.userId!, itemId);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

router.post("/unequip", (req: AuthedRequest, res) => {
  const itemId = Number(req.body?.itemId);
  if (!itemId) return res.status(400).json({ error: "missing_itemId" });
  const r = unequip(req.userId!, itemId);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

export default router;
