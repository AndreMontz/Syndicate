import { Router } from "express";
import { AuthedRequest, authMiddleware } from "../auth";
import { ITEMS } from "../game/data";
import {
  bid,
  buyListing,
  cancelListing,
  getMarketHistory,
  getMyListings,
  HOUSE_FEE_RATE,
  listItem,
  searchMarket,
  suggestPrice,
} from "../game/market";

const router = Router();
router.use(authMiddleware);

router.get("/templates", (_req, res) => {
  res.json(ITEMS);
});

router.get("/search", (req: AuthedRequest, res) => {
  const filter = {
    template_id: req.query.template_id ? String(req.query.template_id) : undefined,
    rarity: req.query.rarity ? String(req.query.rarity) : undefined,
    category: req.query.category ? String(req.query.category) : undefined,
    auction:
      req.query.auction === "true" ? true : req.query.auction === "false" ? false : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    offset: req.query.offset ? Number(req.query.offset) : undefined,
  };
  res.json(searchMarket(filter));
});

router.get("/mine", (req: AuthedRequest, res) => {
  res.json(getMyListings(req.userId!));
});

router.get("/history", (req: AuthedRequest, res) => {
  const tid = String(req.query.template_id ?? "");
  if (!tid) return res.status(400).json({ error: "missing_template_id" });
  res.json(getMarketHistory(tid));
});

router.get("/suggest", (req: AuthedRequest, res) => {
  const tid = String(req.query.template_id ?? "");
  const rarity = String(req.query.rarity ?? "common");
  res.json({ suggested: suggestPrice(tid, rarity), fee_rate: HOUSE_FEE_RATE });
});

router.post("/list", (req: AuthedRequest, res) => {
  const itemId = Number(req.body?.itemId);
  const qty = Number(req.body?.qty ?? 1);
  const price = Number(req.body?.price ?? 0);
  const auction = !!req.body?.auction;
  const buyout = Number(req.body?.buyout ?? 0);
  const r = listItem(req.userId!, itemId, qty, price, { auction, buyout });
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/cancel", (req: AuthedRequest, res) => {
  const id = Number(req.body?.id);
  const r = cancelListing(req.userId!, id);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/buy", (req: AuthedRequest, res) => {
  const id = Number(req.body?.id);
  const r = buyListing(req.userId!, id);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

router.post("/bid", (req: AuthedRequest, res) => {
  const id = Number(req.body?.id);
  const amount = Number(req.body?.amount);
  const r = bid(req.userId!, id, amount);
  if ((r as any).error) return res.status(400).json(r);
  res.json(r);
});

export default router;
