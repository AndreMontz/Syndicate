import { useEffect, useState } from "react";
import { Api } from "../api";
import type { MarketListing } from "../types";
import { useApp } from "../store";

const HIGH_TIERS = ["epic", "legendary", "mythic", "unique"];

export default function BlackMarket() {
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    Api.marketSearch({ auction: "true" })
      .then((all) => setListings(all.filter((l: MarketListing) => HIGH_TIERS.includes(l.rarity))))
      .catch(() => {});
  }
  useEffect(refresh, []);

  async function buy(id: number) {
    try {
      await Api.marketBuy(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1 text-danger">Black Market</h1>
      <div className="text-xs text-muted">
        Apenas itens de alta raridade em leilão. Cuidado: contratos sem garantia.
      </div>
      {err && <div className="text-danger text-xs">erro: {err}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {listings.map((l) => (
          <div key={l.id} className={"panel p-3 border-2 rarity-" + l.rarity}>
            <div className="flex items-center gap-2">
              <span className={"chip rarity-" + l.rarity}>{l.rarity}</span>
              <span className="text-sm flex-1 truncate">{l.template?.name} ×{l.qty}</span>
            </div>
            <div className="text-xs text-muted">por {l.seller_name ?? "?"}</div>
            <div className="text-sm text-warn mt-1">
              lance: ₡{l.top_bid ?? l.price}
              {l.buyout > 0 && <span className="ml-2 text-accent">buyout: ₡{l.buyout}</span>}
            </div>
            {l.buyout > 0 && (
              <button className="btn-danger mt-2" onClick={() => buy(l.id)}>
                comprar agora
              </button>
            )}
          </div>
        ))}
        {listings.length === 0 && <div className="text-muted text-xs">Sem ofertas raras.</div>}
      </div>
    </div>
  );
}
