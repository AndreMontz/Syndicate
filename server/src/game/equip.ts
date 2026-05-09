import { db } from "../db";
import { ITEMS_BY_ID } from "./data";

export function equip(userId: number, itemId: number) {
  const item = db.prepare("SELECT * FROM items WHERE id = ? AND owner_id = ?").get(itemId, userId) as
    | { id: number; template_id: string; equipped_slot: string | null }
    | undefined;
  if (!item) return { error: "item_not_found" };
  const tpl = ITEMS_BY_ID[item.template_id];
  if (!tpl || !tpl.slot) return { error: "not_equippable" };
  // Unequip any item in same slot
  db.prepare(
    "UPDATE items SET equipped_slot = NULL WHERE owner_id = ? AND equipped_slot = ?"
  ).run(userId, tpl.slot);
  db.prepare("UPDATE items SET equipped_slot = ? WHERE id = ?").run(tpl.slot, itemId);
  return { ok: true, slot: tpl.slot };
}

export function unequip(userId: number, itemId: number) {
  const r = db
    .prepare("UPDATE items SET equipped_slot = NULL WHERE id = ? AND owner_id = ?")
    .run(itemId, userId);
  if (r.changes === 0) return { error: "item_not_found" };
  return { ok: true };
}
