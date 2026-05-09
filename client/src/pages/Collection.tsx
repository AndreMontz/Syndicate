import { useEffect, useState } from "react";
import { Api } from "../api";
import type { InventoryItem, ItemTemplate } from "../types";

export default function Collection() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [templates, setTemplates] = useState<ItemTemplate[]>([]);

  useEffect(() => {
    Api.inventory().then(setItems).catch(() => {});
    Api.marketTemplates().then(setTemplates).catch(() => {});
  }, []);

  const owned = new Set(items.map((i) => i.template_id));
  const byCat = new Map<string, ItemTemplate[]>();
  templates.forEach((t) => {
    if (!byCat.has(t.category)) byCat.set(t.category, []);
    byCat.get(t.category)!.push(t);
  });

  const totalOwned = templates.filter((t) => owned.has(t.id)).length;
  const total = templates.length;

  return (
    <div className="space-y-4">
      <h1 className="h1">Coleção</h1>
      <div className="text-xs text-muted">
        Coletados: <span className="text-accent">{totalOwned}</span> / {total} ({Math.round((totalOwned / total) * 100)}%)
      </div>
      <div className="space-y-3">
        {Array.from(byCat.entries()).map(([cat, list]) => (
          <div key={cat}>
            <div className="label mb-1">{cat}</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {list.map((t) => {
                const have = owned.has(t.id);
                return (
                  <div
                    key={t.id}
                    className={
                      "panel p-2 text-xs " +
                      (have ? "border-accent/40 text-ink" : "opacity-40 text-muted")
                    }
                  >
                    <div className="font-bold truncate">{t.name}</div>
                    <div className="text-[10px] text-muted truncate">{t.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
