import { db } from "../db";
import { ITEMS_BY_ID } from "./data";
import { addItemToInventory, computeItemPrice } from "./items";
import { addCredits, chargeCredits, getProfile } from "./profile";

const HOUSE_FEE = 0.05; // 5% taxa do mercado
const AUCTION_DEFAULT_DURATION_MS = 1000 * 60 * 60 * 4; // 4 horas

export interface MarketListing {
  id: number;
  seller_id: number;
  item_id: number | null;
  template_id: string;
  rarity: string;
  qty: number;
  price: number;
  buyout: number;
  auction: number;
  ends_at: number | null;
  top_bid: number | null;
  top_bidder_id: number | null;
  created_at: number;
  status: string;
  payload: string;
}

export function listItem(
  userId: number,
  itemId: number,
  qty: number,
  price: number,
  opts: { auction?: boolean; buyout?: number; durationMs?: number } = {}
) {
  const item = db.prepare("SELECT * FROM items WHERE id = ? AND owner_id = ?").get(itemId, userId) as
    | {
        id: number;
        template_id: string;
        rarity: string;
        qty: number;
        bound: number;
        prefix: string | null;
        suffix: string | null;
        power: number;
        stats: string;
        equipped_slot: string | null;
      }
    | undefined;
  if (!item) return { error: "item_not_found" };
  if (item.bound) return { error: "item_bound" };
  if (item.equipped_slot) return { error: "item_equipped" };
  if (qty <= 0 || qty > item.qty) return { error: "invalid_qty" };
  if (price <= 0) return { error: "invalid_price" };

  const auction = !!opts.auction;
  const buyout = opts.buyout ?? 0;
  const ends_at = auction ? Date.now() + (opts.durationMs ?? AUCTION_DEFAULT_DURATION_MS) : null;

  const payload = JSON.stringify({
    prefix: item.prefix,
    suffix: item.suffix,
    power: item.power,
    stats: JSON.parse(item.stats || "{}"),
  });

  const tx = db.transaction(() => {
    if (item.qty === qty) {
      db.prepare("DELETE FROM items WHERE id = ?").run(item.id);
    } else {
      db.prepare("UPDATE items SET qty = qty - ? WHERE id = ?").run(qty, item.id);
    }
    const r = db
      .prepare(
        `INSERT INTO market_listings
        (seller_id, item_id, template_id, rarity, qty, price, buyout, auction, ends_at, top_bid, top_bidder_id, created_at, status, payload)
        VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, 'active', ?)`
      )
      .run(
        userId,
        item.template_id,
        item.rarity,
        qty,
        price,
        buyout,
        auction ? 1 : 0,
        ends_at,
        Date.now(),
        payload
      );
    return Number(r.lastInsertRowid);
  });
  return { id: tx() };
}

export function cancelListing(userId: number, listingId: number) {
  const listing = db
    .prepare("SELECT * FROM market_listings WHERE id = ? AND seller_id = ? AND status = 'active'")
    .get(listingId, userId) as MarketListing | undefined;
  if (!listing) return { error: "listing_not_found" };
  if (listing.auction && listing.top_bid) return { error: "auction_has_bids" };

  const payload = JSON.parse(listing.payload || "{}") as { prefix?: string | null; suffix?: string | null };
  const tx = db.transaction(() => {
    db.prepare("UPDATE market_listings SET status = 'cancelled' WHERE id = ?").run(listingId);
    addItemToInventory({
      ownerId: userId,
      templateId: listing.template_id,
      qty: listing.qty,
      rarity: listing.rarity as any,
      prefix: payload.prefix ?? null,
      suffix: payload.suffix ?? null,
    });
  });
  tx();
  return { ok: true };
}

export function buyListing(buyerId: number, listingId: number) {
  const listing = db
    .prepare("SELECT * FROM market_listings WHERE id = ? AND status = 'active'")
    .get(listingId) as MarketListing | undefined;
  if (!listing) return { error: "listing_not_found" };
  if (listing.seller_id === buyerId) return { error: "self_buy" };
  if (listing.auction && !listing.buyout) return { error: "auction_no_buyout" };

  const price = listing.auction ? listing.buyout : listing.price;
  if (!chargeCredits(buyerId, price)) return { error: "not_enough_credits" };

  const fee = Math.round(price * HOUSE_FEE);
  const sellerEarn = price - fee;
  addCredits(listing.seller_id, sellerEarn);

  const payload = JSON.parse(listing.payload || "{}") as { prefix?: string | null; suffix?: string | null };
  addItemToInventory({
    ownerId: buyerId,
    templateId: listing.template_id,
    qty: listing.qty,
    rarity: listing.rarity as any,
    prefix: payload.prefix ?? null,
    suffix: payload.suffix ?? null,
  });

  db.prepare("UPDATE market_listings SET status = 'sold' WHERE id = ?").run(listingId);
  db.prepare(
    "INSERT INTO market_history (template_id, rarity, qty, price, sold_at) VALUES (?, ?, ?, ?, ?)"
  ).run(listing.template_id, listing.rarity, listing.qty, price, Date.now());

  db.prepare("INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, 'sale', ?, ?)").run(
    listing.seller_id,
    JSON.stringify({ template: listing.template_id, qty: listing.qty, price, fee, earned: sellerEarn }),
    Date.now()
  );

  return { ok: true, earned: sellerEarn, fee };
}

export function bid(userId: number, listingId: number, amount: number) {
  const listing = db
    .prepare("SELECT * FROM market_listings WHERE id = ? AND status = 'active' AND auction = 1")
    .get(listingId) as MarketListing | undefined;
  if (!listing) return { error: "auction_not_found" };
  if (listing.seller_id === userId) return { error: "self_bid" };
  if (listing.ends_at && Date.now() > listing.ends_at) return { error: "auction_ended" };
  const minBid = (listing.top_bid ?? listing.price) + 1;
  if (amount < minBid) return { error: "bid_too_low", minBid };

  const profile = getProfile(userId);
  if (profile.credits < amount) return { error: "not_enough_credits" };

  const tx = db.transaction(() => {
    if (listing.top_bidder_id) {
      addCredits(listing.top_bidder_id, listing.top_bid ?? 0);
      db.prepare("INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, 'outbid', ?, ?)").run(
        listing.top_bidder_id,
        JSON.stringify({ listingId }),
        Date.now()
      );
    }
    chargeCredits(userId, amount);
    db.prepare(
      "UPDATE market_listings SET top_bid = ?, top_bidder_id = ? WHERE id = ?"
    ).run(amount, userId, listingId);
  });
  tx();
  return { ok: true };
}

export function settleAuction(listing: MarketListing) {
  if (listing.status !== "active" || !listing.auction) return;
  const fee = Math.round((listing.top_bid ?? 0) * HOUSE_FEE);
  if (listing.top_bid && listing.top_bidder_id) {
    const sellerEarn = listing.top_bid - fee;
    addCredits(listing.seller_id, sellerEarn);
    const payload = JSON.parse(listing.payload || "{}") as { prefix?: string | null; suffix?: string | null };
    addItemToInventory({
      ownerId: listing.top_bidder_id,
      templateId: listing.template_id,
      qty: listing.qty,
      rarity: listing.rarity as any,
      prefix: payload.prefix ?? null,
      suffix: payload.suffix ?? null,
    });
    db.prepare("UPDATE market_listings SET status = 'sold' WHERE id = ?").run(listing.id);
    db.prepare(
      "INSERT INTO market_history (template_id, rarity, qty, price, sold_at) VALUES (?, ?, ?, ?, ?)"
    ).run(listing.template_id, listing.rarity, listing.qty, listing.top_bid, Date.now());
    db.prepare("INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, 'auction_won', ?, ?)").run(
      listing.top_bidder_id,
      JSON.stringify({ listingId: listing.id, template: listing.template_id, price: listing.top_bid }),
      Date.now()
    );
    db.prepare("INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, 'auction_sold', ?, ?)").run(
      listing.seller_id,
      JSON.stringify({ listingId: listing.id, template: listing.template_id, price: listing.top_bid, earned: sellerEarn }),
      Date.now()
    );
  } else {
    // No bids: return item to seller
    const payload = JSON.parse(listing.payload || "{}") as { prefix?: string | null; suffix?: string | null };
    addItemToInventory({
      ownerId: listing.seller_id,
      templateId: listing.template_id,
      qty: listing.qty,
      rarity: listing.rarity as any,
      prefix: payload.prefix ?? null,
      suffix: payload.suffix ?? null,
    });
    db.prepare("UPDATE market_listings SET status = 'expired' WHERE id = ?").run(listing.id);
    db.prepare("INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, 'auction_expired', ?, ?)").run(
      listing.seller_id,
      JSON.stringify({ listingId: listing.id, template: listing.template_id }),
      Date.now()
    );
  }
}

export function searchMarket(filter: {
  template_id?: string;
  rarity?: string;
  category?: string;
  auction?: boolean;
  maxPrice?: number;
  limit?: number;
  offset?: number;
}) {
  let where = "status = 'active'";
  const args: any[] = [];
  if (filter.template_id) {
    where += " AND template_id = ?";
    args.push(filter.template_id);
  }
  if (filter.rarity) {
    where += " AND rarity = ?";
    args.push(filter.rarity);
  }
  if (filter.auction !== undefined) {
    where += " AND auction = ?";
    args.push(filter.auction ? 1 : 0);
  }
  if (filter.maxPrice) {
    where += " AND price <= ?";
    args.push(filter.maxPrice);
  }
  const limit = Math.min(100, filter.limit ?? 50);
  const offset = filter.offset ?? 0;
  let rows = db
    .prepare(
      `SELECT m.*, u.agent_name AS seller_name FROM market_listings m
       JOIN users u ON u.id = m.seller_id
       WHERE ${where} ORDER BY m.created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...args, limit, offset) as any[];
  if (filter.category) {
    rows = rows.filter((r) => ITEMS_BY_ID[r.template_id]?.category === filter.category);
  }
  return rows.map((r) => ({
    ...r,
    payload: JSON.parse(r.payload || "{}"),
    template: ITEMS_BY_ID[r.template_id],
  }));
}

export function getMyListings(userId: number) {
  const rows = db
    .prepare("SELECT * FROM market_listings WHERE seller_id = ? AND status = 'active' ORDER BY created_at DESC")
    .all(userId) as MarketListing[];
  return rows.map((r) => ({
    ...r,
    payload: JSON.parse(r.payload || "{}"),
    template: ITEMS_BY_ID[r.template_id],
  }));
}

export function getMarketHistory(template_id: string, limit = 20) {
  return db
    .prepare(
      "SELECT * FROM market_history WHERE template_id = ? ORDER BY sold_at DESC LIMIT ?"
    )
    .all(template_id, limit);
}

export function suggestPrice(template_id: string, rarity: string): number {
  const tpl = ITEMS_BY_ID[template_id];
  if (!tpl) return 100;
  const baseline = computeItemPrice(tpl, rarity as any);
  const recent = db
    .prepare(
      "SELECT AVG(price) AS avg_price FROM market_history WHERE template_id = ? AND rarity = ? AND sold_at > ?"
    )
    .get(template_id, rarity, Date.now() - 86400000) as { avg_price: number | null };
  if (recent.avg_price) return Math.round((recent.avg_price + baseline) / 2);
  return baseline;
}

export function processAuctionTick() {
  const due = db
    .prepare("SELECT * FROM market_listings WHERE status = 'active' AND auction = 1 AND ends_at <= ?")
    .all(Date.now()) as MarketListing[];
  for (const l of due) settleAuction(l);
  return due.length;
}

export const HOUSE_FEE_RATE = HOUSE_FEE;
