import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";
import type { InventoryItem } from "../types";

const CATS = [
  { id: "all", name: "Todos" },
  { id: "software_off", name: "Ofensivo" },
  { id: "software_def", name: "Defensivo" },
  { id: "implant", name: "Implante" },
  { id: "drone", name: "Drone" },
  { id: "module", name: "Módulo" },
  { id: "material", name: "Material" },
  { id: "consumable", name: "Consumível" },
  { id: "relic", name: "Relíquia" },
  { id: "skin", name: "Skin" },
];

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [cat, setCat] = useState("all");
  const [search, setSearch] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sellModal, setSellModal] = useState<InventoryItem | null>(null);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    Api.inventory().then(setItems).catch(() => {});
  }
  useEffect(refresh, []);

  const filtered = items.filter((it) => {
    if (cat !== "all" && it.template?.category !== cat) return false;
    if (search && !it.template?.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <h1 className="h1">Inventory</h1>
      <div className="flex flex-wrap gap-2 items-center">
        <input
          className="input max-w-xs"
          placeholder="Buscar item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex flex-wrap gap-1">
          {CATS.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={"chip " + (cat === c.id ? "border-accent text-accent" : "border-edge text-muted")}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      {err && <div className="text-danger text-xs">{err}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {filtered.map((it) => (
          <ItemRow
            key={it.id}
            it={it}
            onChange={() => {
              refresh();
              refreshMe();
            }}
            onError={(e) => setErr(e)}
            onSell={() => setSellModal(it)}
          />
        ))}
        {filtered.length === 0 && <div className="text-muted text-xs">Inventário vazio.</div>}
      </div>
      {sellModal && (
        <SellModal item={sellModal} onClose={() => setSellModal(null)} onDone={() => { setSellModal(null); refresh(); refreshMe(); }} />
      )}
    </div>
  );
}

function ItemRow({
  it,
  onChange,
  onError,
  onSell,
}: {
  it: InventoryItem;
  onChange: () => void;
  onError: (e: string) => void;
  onSell: () => void;
}) {
  const stats = JSON.parse(it.stats || "{}") as Record<string, number>;
  const isEquippable = !!it.template?.slot;
  return (
    <div className="panel p-3">
      <div className="flex items-center gap-2">
        <span className={"chip rarity-" + it.rarity}>{it.rarity}</span>
        <span className="text-sm flex-1 truncate">
          {it.prefix && <span className="text-accent2">{it.prefix} </span>}
          {it.template?.name}
          {it.suffix && <span className="text-accent2"> {it.suffix}</span>}
          {it.qty > 1 && <span className="text-muted"> ×{it.qty}</span>}
        </span>
        {it.equipped_slot && <span className="chip border-ok text-ok">EQUIPADO</span>}
      </div>
      <div className="text-xs text-muted mt-1">{it.template?.description}</div>
      {it.power > 0 && (
        <div className="text-[11px] text-warn mt-1">power: {it.power}</div>
      )}
      {Object.keys(stats).length > 0 && (
        <div className="text-[11px] text-cyan-400 mt-1">
          {Object.entries(stats).map(([k, v]) => (
            <span key={k} className="mr-2">
              +{v} {k}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-1 mt-2">
        {isEquippable &&
          (it.equipped_slot ? (
            <button
              className="btn"
              onClick={async () => {
                try {
                  await Api.unequip(it.id);
                  onChange();
                } catch (e: any) {
                  onError(e.code);
                }
              }}
            >
              desequipar
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={async () => {
                try {
                  await Api.equip(it.id);
                  onChange();
                } catch (e: any) {
                  onError(e.code);
                }
              }}
            >
              equipar
            </button>
          ))}
        {!it.equipped_slot && it.template?.category !== "material" && (
          <button className="btn-purple" onClick={onSell}>
            vender
          </button>
        )}
        {!it.equipped_slot && (
          <button
            className="btn-danger"
            onClick={async () => {
              try {
                await Api.dismantle(it.id);
                onChange();
              } catch (e: any) {
                onError(e.code);
              }
            }}
          >
            desmontar
          </button>
        )}
      </div>
    </div>
  );
}

function SellModal({ item, onClose, onDone }: { item: InventoryItem; onClose: () => void; onDone: () => void }) {
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(100);
  const [auction, setAuction] = useState(false);
  const [buyout, setBuyout] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Api.marketSuggest(item.template_id, item.rarity)
      .then((s) => setPrice(s.suggested))
      .catch(() => {});
  }, [item.template_id, item.rarity]);

  return (
    <div className="fixed inset-0 bg-bg/80 z-50 flex items-center justify-center p-4">
      <div className="panel p-4 w-full max-w-md">
        <div className="label">Listar no mercado</div>
        <div className={"text-sm rarity-" + item.rarity}>
          {item.template?.name} ({item.rarity}) ×{item.qty}
        </div>
        <div className="space-y-2 mt-3">
          <div>
            <div className="label">Quantidade</div>
            <input
              type="number"
              min={1}
              max={item.qty}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="input"
            />
          </div>
          <div>
            <div className="label">{auction ? "Lance inicial" : "Preço (₡)"}</div>
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="input"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={auction} onChange={(e) => setAuction(e.target.checked)} />
            Leilão (4h, com lances)
          </label>
          {auction && (
            <div>
              <div className="label">Buyout opcional (₡)</div>
              <input
                type="number"
                min={0}
                value={buyout}
                onChange={(e) => setBuyout(Number(e.target.value))}
                className="input"
              />
            </div>
          )}
          {err && <div className="text-danger text-xs">{err}</div>}
        </div>
        <div className="flex gap-2 mt-4">
          <button className="btn" onClick={onClose}>
            cancelar
          </button>
          <button
            className="btn-primary flex-1"
            onClick={async () => {
              setErr(null);
              try {
                await Api.marketList({ itemId: item.id, qty, price, auction, buyout });
                onDone();
              } catch (e: any) {
                setErr(e.code);
              }
            }}
          >
            listar
          </button>
        </div>
      </div>
    </div>
  );
}
