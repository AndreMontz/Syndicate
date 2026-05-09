import { Router } from "express";
import { authMiddleware } from "../auth";
import {
  getActiveSeason,
  getReputationLeaderboard,
  getSeasonLeaderboard,
  getWealthLeaderboard,
} from "../game/season";

const router = Router();
router.use(authMiddleware);

router.get("/season", (_req, res) => {
  res.json({ season: getActiveSeason(), board: getSeasonLeaderboard() });
});

router.get("/reputation", (_req, res) => {
  res.json(getReputationLeaderboard());
});

router.get("/wealth", (_req, res) => {
  res.json(getWealthLeaderboard());
});

export default router;
