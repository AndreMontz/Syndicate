import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

function timeLeft(ts: number) {
  const d = ts - Date.now();
  if (d <= 0) return "PRONTO";
  const s = Math.floor(d / 1000);
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m " + (s % 60) + "s";
  const h = Math.floor(m / 60);
  return h + "h " + (m % 60) + "m";
}

export default function Jobs() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [active, setActive] = useState<{ jobs: any[]; maxSlots: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [reward, setReward] = useState<any | null>(null);
  const [, force] = useState(0);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    Api.jobsTemplates().then(setTemplates).catch(() => {});
    Api.jobsActive().then(setActive).catch(() => {});
  }
  useEffect(() => {
    refresh();
    const i = setInterval(() => force((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, []);

  async function start(id: string) {
    setErr(null);
    try {
      await Api.jobStart(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function claim(id: number) {
    setErr(null);
    try {
      const r: any = await Api.jobClaim(id);
      setReward(r.rewards);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1">Jobs / Operações</h1>
      <div className="text-xs text-muted">
        Slots ativos: {active?.jobs.length ?? 0} / {active?.maxSlots ?? 1}. Operações continuam mesmo offline.
      </div>
      {err && <div className="text-danger text-xs">erro: {err}</div>}
      {reward && (
        <div className="panel p-3 border-accent/40">
          <div className="label">Recompensa</div>
          <div className="text-sm">
            ₡{reward.credits} · XP {reward.xp}
            {reward.data ? " · DATA " + reward.data : ""}
            {reward.scrap ? " · SUC " + reward.scrap : ""}
            {reward.chips ? " · CHIP " + reward.chips : ""}
            {reward.rep ? " · REP +" + reward.rep : ""}
          </div>
          {reward.items?.length > 0 && (
            <div className="text-xs text-muted mt-1">
              Itens: {reward.items.map((i: any) => `${i.templateId} (${i.rarity})`).join(", ")}
            </div>
          )}
          <button className="btn mt-2" onClick={() => setReward(null)}>
            ok
          </button>
        </div>
      )}

      <div>
        <h2 className="h2">Em andamento</h2>
        {(!active || active.jobs.length === 0) && <div className="text-muted text-xs">Nada rodando.</div>}
        <div className="space-y-2">
          {active?.jobs.map((j) => {
            const t = timeLeft(j.ends_at);
            const done = t === "PRONTO";
            return (
              <div key={j.id} className="panel p-3 flex items-center gap-3">
                <div className="flex-1">
                  <div className="text-sm">{j.job_template_id}</div>
                  <div className="text-xs text-muted">termina em: {t}</div>
                </div>
                <button
                  className={done ? "btn-primary" : "btn"}
                  onClick={() => claim(j.id)}
                  disabled={!done}
                >
                  {done ? "coletar" : "aguardando"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="h2">Operações disponíveis</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {templates.map((t) => (
            <div key={t.id} className="panel p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-accent">{t.name}</span>
                <span className="chip border-edge text-muted">{t.category}</span>
              </div>
              <div className="text-xs text-muted">{t.description}</div>
              <div className="text-[11px] text-muted flex flex-wrap gap-2">
                <span>distrito: {t.district}</span>
                <span>•</span>
                <span>duração: {t.durationSec}s</span>
                <span>•</span>
                <span>energia: {t.energy}</span>
                <span>•</span>
                <span>min lvl: {t.minLevel}</span>
                {t.reqRep && <span>• req rep: {t.reqRep}</span>}
              </div>
              <div className="text-[11px] text-ink">
                ₡{t.rewards.credits[0]}-{t.rewards.credits[1]} · XP {t.rewards.xp}
                {t.rewards.rep ? " · +" + t.rewards.rep + " REP" : ""}
              </div>
              <button className="btn-primary" onClick={() => start(t.id)}>
                iniciar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
