import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";
import type { MarketListing } from "../types";

const RARITIES = ["", "common", "uncommon", "rare", "epic", "legendary", "mythic", "unique"];
const CATS = ["", "software_off", "software_def", "implant", "drone", "module", "material", "consumable", "relic", "skin"];

export default function Market() {
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [mine, setMine] = useState<MarketListing[]>([]);
  const [rarity, setRarity] = useState("");
  const [category, setCategory] = useState("");
  const [auctionOnly, setAuctionOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"browse" | "mine">("browse");
  const [err, setErr] = useState<string | null>(null);
  const [bidFor, setBidFor] = useState<MarketListing | null>(null);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    const params: any = {};
    if (rarity) params.rarity = rarity;
    if (category) params.category = category;
    if (auctionOnly) params.auction = "true";
    Api.marketSearch(params).then(setListings).catch(() => {});
    Api.marketMine().then(setMine).catch(() => {});
  }
  useEffect(refresh, [rarity, category, auctionOnly]);

  const filtered = listings.filter((l) =>
    !search || l.template?.name.toLowerCase().includes(search.toLowerCase())
  );

  async function buy(id: number) {
    setErr(null);
    try {
      await Api.marketBuy(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function cancel(id: number) {
    try {
      await Api.marketCancel(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1">Market</h1>
      <div className="flex gap-2">
        <button
          className={"chip " + (tab === "browse" ? "border-accent text-accent" : "border-edge text-muted")}
          onClick={() => setTab("browse")}
        >
          comprar
        </button>
        <button
          className={"chip " + (tab === "mine" ? "border-accent2 text-accent2" : "border-edge text-muted")}
          onClick={() => setTab("mine")}
        >
          minhas listagens ({mine.length})
        </button>
      </div>

      {tab === "browse" && (
        <>
          <div className="flex flex-wrap gap-2">
            <input
              className="input max-w-xs"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="input max-w-[12rem]"
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
            >
              {RARITIES.map((r) => (
                <option key={r} value={r}>
                  {r || "qualquer raridade"}
                </option>
              ))}
            </select>
            <select
              className="input max-w-[12rem]"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {c || "qualquer categoria"}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={auctionOnly}
                onChange={(e) => setAuctionOnly(e.target.checked)}
              />
              só leilões
            </label>
            <button className="btn" onClick={refresh}>
              atualizar
            </button>
          </div>
          {err && <div className="text-danger text-xs">erro: {err}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filtered.map((l) => (
              <ListingRow
                key={l.id}
                l={l}
                onBuy={() => buy(l.id)}
                onBid={() => setBidFor(l)}
              />
            ))}
            {filtered.length === 0 && <div className="text-muted text-xs">Nenhuma oferta.</div>}
          </div>
        </>
      )}

      {tab === "mine" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {mine.map((l) => (
            <div key={l.id} className="panel p-3">
              <div className="flex items-center gap-2">
                <span className={"chip rarity-" + l.rarity}>{l.rarity}</span>
                <span className="text-sm flex-1 truncate">{l.template?.name} ×{l.qty}</span>
              </div>
              <div className="text-xs text-muted">
                {l.auction ? `leilão · top ₡${l.top_bid ?? l.price}` : `preço: ₡${l.price}`}
              </div>
              {l.ends_at && (
                <div className="text-[10px] text-warn">termina: {new Date(l.ends_at).toLocaleString()}</div>
              )}
              <button className="btn-danger mt-2" onClick={() => cancel(l.id)}>
                cancelar
              </button>
            </div>
          ))}
          {mine.length === 0 && <div className="text-muted text-xs">Sem listagens ativas.</div>}
        </div>
      )}

      {bidFor && (
        <BidModal listing={bidFor} onClose={() => setBidFor(null)} onDone={() => { setBidFor(null); refresh(); refreshMe(); }} />
      )}
    </div>
  );
}

function ListingRow({ l, onBuy, onBid }: { l: MarketListing; onBuy: () => void; onBid: () => void }) {
  const stats = l.payload?.stats ?? {};
  return (
    <div className="panel p-3">
      <div className="flex items-center gap-2">
        <span className={"chip rarity-" + l.rarity}>{l.rarity}</span>
        <span className="text-sm flex-1 truncate">
          {l.payload?.prefix && <span className="text-accent2">{l.payload.prefix} </span>}
          {l.template?.name}
          {l.payload?.suffix && <span className="text-accent2"> {l.payload.suffix}</span>}
          {l.qty > 1 && <span className="text-muted"> ×{l.qty}</span>}
        </span>
        {l.auction ? (
          <span className="chip border-warn text-warn">LEILÃO</span>
        ) : (
          <span className="chip border-accent text-accent">FIXO</span>
        )}
      </div>
      <div className="text-xs text-muted mt-1">por {l.seller_name ?? "?"}</div>
      {Object.keys(stats).length > 0 && (
        <div className="text-[11px] text-cyan-400 mt-1">
          {Object.entries(stats).map(([k, v]) => (
            <span key={k} className="mr-2">
              +{v} {k}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <div>
          {l.auction ? (
            <>
              <div className="text-sm text-warn">lance: ₡{l.top_bid ?? l.price}</div>
              {l.buyout > 0 && <div className="text-xs text-muted">buyout: ₡{l.buyout}</div>}
            </>
          ) : (
            <div className="text-sm text-accent">₡{l.price}</div>
          )}
        </div>
        <div className="flex gap-1">
          {l.auction && (
            <button className="btn" onClick={onBid}>
              dar lance
            </button>
          )}
          {(!l.auction || l.buyout > 0) && (
            <button className="btn-primary" onClick={onBuy}>
              {l.auction ? "buyout" : "comprar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function BidModal({
  listing,
  onClose,
  onDone,
}: {
  listing: MarketListing;
  onClose: () => void;
  onDone: () => void;
}) {
  const minBid = (listing.top_bid ?? listing.price) + 1;
  const [amount, setAmount] = useState(minBid);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 bg-bg/80 z-50 flex items-center justify-center p-4">
      <div className="panel p-4 w-full max-w-sm">
        <div className="label">Dar lance</div>
        <div className="text-sm">
          {listing.template?.name} · mínimo ₡{minBid}
        </div>
        <input
          type="number"
          className="input mt-2"
          min={minBid}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
        {err && <div className="text-danger text-xs mt-2">{err}</div>}
        <div className="flex gap-2 mt-3">
          <button className="btn" onClick={onClose}>cancelar</button>
          <button
            className="btn-primary flex-1"
            onClick={async () => {
              try {
                await Api.marketBid(listing.id, amount);
                onDone();
              } catch (e: any) {
                setErr(e.code);
              }
            }}
          >
            confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
