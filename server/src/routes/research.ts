import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { RESEARCH } from "../game/data";
import { unlock } from "../game/research";
import { getProfile } from "../game/profile";

const router = Router();
router.use(authMiddleware);

router.get("/", (req: AuthedRequest, res) => {
  const profile = getProfile(req.userId!);
  res.json({
    nodes: RESEARCH,
    unlocked: JSON.parse(profile.research_unlocked || "[]"),
    points: profile.research_points,
  });
});

router.post("/unlock", (req: AuthedRequest, res) => {
  const id = String(req.body?.id ?? "");
  const r = unlock(req.userId!, id);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

export default router;
