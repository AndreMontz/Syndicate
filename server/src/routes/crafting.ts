import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { RECIPES } from "../game/data";
import { claimCraft, dismantleItem, getActiveCrafts, startCraft } from "../game/crafting";

const router = Router();
router.use(authMiddleware);

router.get("/recipes", (_req, res) => {
  res.json(RECIPES);
});

router.get("/active", (req: AuthedRequest, res) => {
  res.json({ crafts: getActiveCrafts(req.userId!) });
});

router.post("/start", (req: AuthedRequest, res) => {
  const id = String(req.body?.id ?? "");
  const r = startCraft(req.userId!, id);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

router.post("/claim", (req: AuthedRequest, res) => {
  const id = Number(req.body?.id);
  if (!id) return res.status(400).json({ error: "missing_id" });
  const r = claimCraft(req.userId!, id);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

router.post("/dismantle", (req: AuthedRequest, res) => {
  const itemId = Number(req.body?.itemId);
  if (!itemId) return res.status(400).json({ error: "missing_itemId" });
  const r = dismantleItem(req.userId!, itemId);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

export default router;
