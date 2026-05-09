import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

function timeLeft(ts: number) {
  const d = ts - Date.now();
  if (d <= 0) return "PRONTO";
  const s = Math.floor(d / 1000);
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  return m + "m " + (s % 60) + "s";
}

export default function Craft() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [active, setActive] = useState<any[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [, force] = useState(0);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    Api.craftRecipes().then(setRecipes).catch(() => {});
    Api.craftActive().then((d) => setActive(d.crafts)).catch(() => {});
  }
  useEffect(() => {
    refresh();
    const i = setInterval(() => force((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, []);

  async function start(id: string) {
    setErr(null);
    try {
      await Api.craftStart(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function claim(id: number) {
    try {
      await Api.craftClaim(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1">Crafting</h1>
      {err && <div className="text-danger text-xs">erro: {err}</div>}
      <div>
        <h2 className="h2">Em produção</h2>
        {active.length === 0 && <div className="text-muted text-xs">Nada em produção.</div>}
        <div className="space-y-2">
          {active.map((c) => {
            const t = timeLeft(c.ends_at);
            const done = t === "PRONTO";
            return (
              <div key={c.id} className="panel p-3 flex items-center gap-3">
                <div className="flex-1 text-sm">
                  {c.recipe_id} <span className="text-muted">— {t}</span>
                </div>
                <button
                  className={done ? "btn-primary" : "btn"}
                  disabled={!done}
                  onClick={() => claim(c.id)}
                >
                  {done ? "coletar" : "..."}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <h2 className="h2">Receitas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recipes.map((r) => (
            <div key={r.id} className="panel p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-accent">{r.name}</span>
                <span className="chip border-edge text-muted">{r.durationSec}s</span>
              </div>
              <div className="text-xs text-muted mt-1">min lvl: {r.minLevel}</div>
              <div className="text-[11px] text-ink mt-1">
                requer:{" "}
                {r.inputs.map((i: any, idx: number) => (
                  <span key={idx} className="mr-2">
                    {i.qty}× {i.templateId}
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-accent2 mt-1">
                produz: {r.output.qty}× {r.output.templateId}
              </div>
              <button className="btn-primary mt-2" onClick={() => start(r.id)}>
                iniciar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
