import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import {
  createGuild,
  donateCredits,
  getGuild,
  getGuildOf,
  joinGuild,
  leaveGuild,
  listAllGuilds,
  listMembers,
} from "../game/guild";

const router = Router();
router.use(authMiddleware);

router.get("/", (req: AuthedRequest, res) => {
  res.json(listAllGuilds());
});

router.get("/me", (req: AuthedRequest, res) => {
  const g = getGuildOf(req.userId!);
  if (!g) return res.json({ guild: null });
  const members = listMembers(g.id);
  res.json({ guild: g, members });
});

router.get("/:id", (req: AuthedRequest, res) => {
  const id = Number(req.params.id);
  const g = getGuild(id);
  if (!g) return res.status(404).json({ error: "not_found" });
  res.json({ guild: g, members: listMembers(id) });
});

router.post("/create", (req: AuthedRequest, res) => {
  const name = String(req.body?.name ?? "");
  const tag = String(req.body?.tag ?? "");
  const faction = String(req.body?.faction ?? "unaligned");
  const r = createGuild(req.userId!, name, tag, faction);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/join", (req: AuthedRequest, res) => {
  const id = Number(req.body?.id);
  const r = joinGuild(req.userId!, id);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/leave", (req: AuthedRequest, res) => {
  const r = leaveGuild(req.userId!);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/donate", (req: AuthedRequest, res) => {
  const amount = Number(req.body?.amount);
  const r = donateCredits(req.userId!, amount);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

export default router;
