import { db } from "../db";
import {
  ITEMS_BY_ID,
  ItemTemplate,
  PREFIXES,
  RARITIES,
  RARITY_POWER_MULT,
  RARITY_PRICE_MULT,
  RARITY_WEIGHTS,
  Rarity,
  SUFFIXES,
} from "./data";

export function rollRarity(luckBonus = 0): Rarity {
  const weights = { ...RARITY_WEIGHTS };
  // luck shifts weight from common to higher rarities
  if (luckBonus > 0) {
    const shift = Math.min(weights.common, luckBonus * 0.4);
    weights.common -= shift;
    weights.uncommon += shift * 0.6;
    weights.rare += shift * 0.25;
    weights.epic += shift * 0.1;
    weights.legendary += shift * 0.04;
    weights.mythic += shift * 0.01;
  }
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const rarity of RARITIES) {
    r -= weights[rarity];
    if (r <= 0) return rarity;
  }
  return "common";
}

export function rollAffix(template: ItemTemplate, rarity: Rarity) {
  const tier = RARITIES.indexOf(rarity);
  let prefix: string | null = null;
  let suffix: string | null = null;
  if (tier >= 1) prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)].id;
  if (tier >= 3) suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)].id;
  return { prefix, suffix };
}

export function computeItemPower(template: ItemTemplate, rarity: Rarity): number {
  const base = template.basePower || 0;
  return Math.round(base * RARITY_POWER_MULT[rarity]);
}

export function computeItemPrice(template: ItemTemplate, rarity: Rarity): number {
  return Math.round(template.basePrice * RARITY_PRICE_MULT[rarity]);
}

export function applyAffixStats(
  template: ItemTemplate,
  rarity: Rarity,
  prefix: string | null,
  suffix: string | null
) {
  const stats: Record<string, number> = {};
  if (template.stats) {
    for (const [k, v] of Object.entries(template.stats)) {
      stats[k] = Math.round((v as number) * RARITY_POWER_MULT[rarity]);
    }
  }
  const apply = (id: string | null, list: typeof PREFIXES) => {
    if (!id) return;
    const a = list.find((p) => p.id === id);
    if (!a) return;
    for (const [k, mult] of Object.entries(a.mult)) {
      if (stats[k] !== undefined) stats[k] = Math.round(stats[k] * (mult as number));
    }
  };
  apply(prefix, PREFIXES);
  apply(suffix, SUFFIXES as unknown as typeof PREFIXES);
  return stats;
}

export interface AddItemInput {
  ownerId: number;
  templateId: string;
  qty?: number;
  rarity?: Rarity;
  prefix?: string | null;
  suffix?: string | null;
  bound?: boolean;
}

export function addItemToInventory(input: AddItemInput): number {
  const template = ITEMS_BY_ID[input.templateId];
  if (!template) throw new Error("unknown_template:" + input.templateId);
  const qty = input.qty ?? 1;
  const rarity = input.rarity ?? "common";
  const power = computeItemPower(template, rarity);
  const stats = applyAffixStats(template, rarity, input.prefix ?? null, input.suffix ?? null);

  // Stack stackable common materials/consumables of same template+rarity for the owner
  if (template.stackable && (rarity === "common" || template.category === "material" || template.category === "consumable")) {
    const existing = db
      .prepare(
        `SELECT id, qty FROM items WHERE owner_id = ? AND template_id = ? AND rarity = ? AND prefix IS NULL AND suffix IS NULL AND equipped_slot IS NULL`
      )
      .get(input.ownerId, input.templateId, rarity) as { id: number; qty: number } | undefined;
    if (existing) {
      db.prepare("UPDATE items SET qty = qty + ? WHERE id = ?").run(qty, existing.id);
      return existing.id;
    }
  }

  const result = db
    .prepare(
      `INSERT INTO items (owner_id, template_id, rarity, prefix, suffix, power, stats, qty, bound, acquired_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.ownerId,
      input.templateId,
      rarity,
      input.prefix ?? null,
      input.suffix ?? null,
      power,
      JSON.stringify(stats),
      qty,
      input.bound ? 1 : 0,
      Date.now()
    );
  return Number(result.lastInsertRowid);
}

export interface InventoryItemRow {
  id: number;
  owner_id: number;
  template_id: string;
  rarity: Rarity;
  prefix: string | null;
  suffix: string | null;
  power: number;
  stats: string;
  qty: number;
  bound: number;
  equipped_slot: string | null;
  acquired_at: number;
}

export function getInventory(userId: number): (InventoryItemRow & { template: ItemTemplate })[] {
  const rows = db
    .prepare("SELECT * FROM items WHERE owner_id = ? ORDER BY acquired_at DESC")
    .all(userId) as InventoryItemRow[];
  return rows.map((r) => ({ ...r, template: ITEMS_BY_ID[r.template_id] }));
}

export function getItem(itemId: number): InventoryItemRow | null {
  return (
    (db.prepare("SELECT * FROM items WHERE id = ?").get(itemId) as InventoryItemRow | undefined) ??
    null
  );
}

export function consumeItem(userId: number, templateId: string, qty: number): boolean {
  const row = db
    .prepare(
      "SELECT id, qty FROM items WHERE owner_id = ? AND template_id = ? AND prefix IS NULL AND suffix IS NULL ORDER BY qty DESC LIMIT 1"
    )
    .get(userId, templateId) as { id: number; qty: number } | undefined;
  if (!row || row.qty < qty) return false;
  if (row.qty === qty) {
    db.prepare("DELETE FROM items WHERE id = ?").run(row.id);
  } else {
    db.prepare("UPDATE items SET qty = qty - ? WHERE id = ?").run(qty, row.id);
  }
  return true;
}

export function deleteItem(itemId: number, userId: number): boolean {
  const r = db.prepare("DELETE FROM items WHERE id = ? AND owner_id = ?").run(itemId, userId);
  return r.changes > 0;
}

export function rollDropFromPool(
  pool: { templateId: string; weight: number }[],
  luckBonus = 0
): { templateId: string; rarity: Rarity; prefix: string | null; suffix: string | null } {
  const totalWeight = pool.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = pool[0].templateId;
  for (const p of pool) {
    r -= p.weight;
    if (r <= 0) {
      chosen = p.templateId;
      break;
    }
  }
  const template = ITEMS_BY_ID[chosen];
  // Materials/consumables stay common
  let rarity: Rarity = "common";
  if (template && template.category !== "material" && template.category !== "consumable") {
    rarity = rollRarity(luckBonus);
  }
  const { prefix, suffix } = template ? rollAffix(template, rarity) : { prefix: null, suffix: null };
  return { templateId: chosen, rarity, prefix, suffix };
}

export function totalEquippedPower(userId: number): {
  power: number;
  stats: Record<string, number>;
  equipped: InventoryItemRow[];
} {
  const equipped = db
    .prepare("SELECT * FROM items WHERE owner_id = ? AND equipped_slot IS NOT NULL")
    .all(userId) as InventoryItemRow[];
  let power = 0;
  const stats: Record<string, number> = {};
  for (const it of equipped) {
    power += it.power;
    const parsed = JSON.parse(it.stats || "{}") as Record<string, number>;
    for (const [k, v] of Object.entries(parsed)) {
      stats[k] = (stats[k] ?? 0) + v;
    }
  }
  return { power, stats, equipped };
}
