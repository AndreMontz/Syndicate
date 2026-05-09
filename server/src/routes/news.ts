import { Router } from "express";
import { authMiddleware } from "../auth";
import { NEWS_HEADLINES } from "../game/data";

const router = Router();
router.use(authMiddleware);

router.get("/", (_req, res) => {
  // Pick 5 rotating headlines based on hour
  const hour = Math.floor(Date.now() / 3600000);
  const out: string[] = [];
  for (let i = 0; i < 5; i++) {
    out.push(NEWS_HEADLINES[(hour + i) % NEWS_HEADLINES.length]);
  }
  res.json(out);
});

export default router;
