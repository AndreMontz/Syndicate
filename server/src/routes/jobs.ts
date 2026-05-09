import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { JOBS } from "../game/data";
import { claimJob, getActiveJobs, getJobMaxSlots, startJob } from "../game/jobs";

const router = Router();
router.use(authMiddleware);

router.get("/templates", (_req, res) => {
  res.json(JOBS);
});

router.get("/active", (req: AuthedRequest, res) => {
  res.json({ jobs: getActiveJobs(req.userId!), maxSlots: getJobMaxSlots(req.userId!) });
});

router.post("/start", (req: AuthedRequest, res) => {
  const id = String(req.body?.id ?? "");
  const r = startJob(req.userId!, id);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

router.post("/claim", (req: AuthedRequest, res) => {
  const dbJobId = Number(req.body?.id);
  if (!dbJobId) return res.status(400).json({ error: "missing_id" });
  const r = claimJob(req.userId!, dbJobId);
  if (r.error) return res.status(400).json(r);
  res.json(r);
});

export default router;
