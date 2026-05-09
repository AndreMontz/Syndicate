import { db } from "../db";
import { RECIPES_BY_ID } from "./data";
import { addItemToInventory, consumeItem, rollAffix, rollRarity } from "./items";
import { getProfile } from "./profile";

const MAX_CONCURRENT_CRAFTS = 1;

export function getActiveCrafts(userId: number) {
  return db
    .prepare("SELECT * FROM crafts WHERE user_id = ? AND claimed = 0 ORDER BY started_at DESC")
    .all(userId) as {
      id: number;
      recipe_id: string;
      started_at: number;
      ends_at: number;
      claimed: number;
    }[];
}

export function startCraft(userId: number, recipeId: string) {
  const recipe = RECIPES_BY_ID[recipeId];
  if (!recipe) return { error: "unknown_recipe" };
  const profile = getProfile(userId);
  if (profile.level < recipe.minLevel) return { error: "level_too_low" };

  const active = getActiveCrafts(userId);
  if (active.length >= MAX_CONCURRENT_CRAFTS) return { error: "all_slots_busy" };

  // Validate inputs
  for (const inp of recipe.inputs) {
    const have = db
      .prepare(
        "SELECT COALESCE(SUM(qty), 0) AS total FROM items WHERE owner_id = ? AND template_id = ? AND prefix IS NULL AND suffix IS NULL"
      )
      .get(userId, inp.templateId) as { total: number };
    if (!have || have.total < inp.qty) return { error: "missing_input:" + inp.templateId };
  }

  const tx = db.transaction(() => {
    for (const inp of recipe.inputs) {
      consumeItem(userId, inp.templateId, inp.qty);
    }
    const now = Date.now();
    const r = db
      .prepare(
        "INSERT INTO crafts (user_id, recipe_id, started_at, ends_at, claimed) VALUES (?, ?, ?, ?, 0)"
      )
      .run(userId, recipeId, now, now + recipe.durationSec * 1000);
    return Number(r.lastInsertRowid);
  });
  const id = tx();
  return { id };
}

export function claimCraft(userId: number, dbCraftId: number) {
  const craft = db
    .prepare("SELECT * FROM crafts WHERE id = ? AND user_id = ?")
    .get(dbCraftId, userId) as
    | { id: number; recipe_id: string; ends_at: number; claimed: number }
    | undefined;
  if (!craft) return { error: "craft_not_found" };
  if (craft.claimed) return { error: "already_claimed" };
  if (Date.now() < craft.ends_at) return { error: "not_done_yet" };

  const recipe = RECIPES_BY_ID[craft.recipe_id];
  if (!recipe) return { error: "unknown_recipe" };

  // Outputs roll a rarity slightly biased upward
  const rarity = rollRarity(20);
  const tpl = require("./data").ITEMS_BY_ID[recipe.output.templateId];
  const { prefix, suffix } = tpl ? rollAffix(tpl, rarity) : { prefix: null, suffix: null };
  addItemToInventory({
    ownerId: userId,
    templateId: recipe.output.templateId,
    qty: recipe.output.qty,
    rarity,
    prefix,
    suffix,
  });
  db.prepare("UPDATE crafts SET claimed = 1 WHERE id = ?").run(dbCraftId);
  return { output: { templateId: recipe.output.templateId, qty: recipe.output.qty, rarity, prefix, suffix } };
}

export function dismantleItem(userId: number, itemId: number) {
  const item = db
    .prepare("SELECT * FROM items WHERE id = ? AND owner_id = ?")
    .get(itemId, userId) as
    | { id: number; template_id: string; rarity: string; equipped_slot: string | null }
    | undefined;
  if (!item) return { error: "item_not_found" };
  if (item.equipped_slot) return { error: "item_equipped" };
  const tpl = require("./data").ITEMS_BY_ID[item.template_id];
  if (!tpl) return { error: "unknown_template" };

  // Reciclagem dá scrap proporcional ao valor
  const refund: Record<string, number> = {};
  const value = require("./items").computeItemPrice(tpl, item.rarity);
  refund.mat_scrap = Math.max(1, Math.round(value / 50));
  if (item.rarity !== "common") refund.mat_chip = Math.max(1, Math.round(value / 200));
  if (["epic", "legendary", "mythic", "unique"].includes(item.rarity))
    refund.mat_data = Math.max(1, Math.round(value / 250));

  for (const [tid, qty] of Object.entries(refund)) {
    addItemToInventory({ ownerId: userId, templateId: tid, qty, rarity: "common" });
  }
  db.prepare("DELETE FROM items WHERE id = ?").run(itemId);
  return { refund };
}
