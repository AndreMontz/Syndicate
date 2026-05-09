import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

export default function Dashboard() {
  const me = useApp((s) => s.me);
  const refreshMe = useApp((s) => s.refreshMe);
  const refreshNotifs = useApp((s) => s.refreshNotifications);
  const notifs = useApp((s) => s.notifications);
  const [season, setSeason] = useState<{ name: string; ends_at: number } | null>(null);

  useEffect(() => {
    refreshNotifs();
    Api.season()
      .then((s) => setSeason(s.season))
      .catch(() => {});
  }, [refreshNotifs]);

  if (!me) return null;
  const p = me.profile;
  const xpForNext = Math.floor(50 + Math.pow(p.level, 2.1) * 30);
  const xpPct = Math.min(100, Math.round((p.xp / xpForNext) * 100));
  const energyPct = Math.round((p.energy / p.energy_max) * 100);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="h1">Dashboard</h1>
        <div className="text-xs text-muted">
          Bem-vindo de volta, {me.user.agent_name}. Sistema: <span className="text-accent">conectado</span>.
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Tile label="Créditos" value={"₡ " + fmt(p.credits)} accent="accent" />
        <Tile label="Reputação" value={fmt(p.reputation)} accent="accent2" />
        <Tile label="Power" value={fmt(me.combat.power)} accent="warn" />
        <Tile label="Score Sazonal" value={fmt(p.season_score)} accent="ok" />
        <Tile label="Data Shards" value={fmt(p.data_shards)} accent="cyan-400" />
        <Tile label="Sucata" value={fmt(p.scrap)} accent="warn" />
        <Tile label="Chips" value={fmt(p.chips)} accent="pink-400" />
        <Tile label="Pontos de Pesquisa" value={fmt(p.research_points)} accent="accent2" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="panel p-4">
          <div className="label">Progresso de Nível</div>
          <div className="text-2xl font-bold text-accent">LV {p.level}</div>
          <div className="w-full h-2 bg-bg rounded mt-2 overflow-hidden">
            <div className="h-full bg-accent" style={{ width: xpPct + "%" }} />
          </div>
          <div className="text-xs text-muted mt-1">
            XP {fmt(p.xp)} / {fmt(xpForNext)}
          </div>
        </div>
        <div className="panel p-4">
          <div className="label">Energia</div>
          <div className="text-2xl font-bold text-ok">
            {p.energy}/{p.energy_max}
          </div>
          <div className="w-full h-2 bg-bg rounded mt-2 overflow-hidden">
            <div className="h-full bg-ok" style={{ width: energyPct + "%" }} />
          </div>
          <div className="text-xs text-muted mt-1">+1 energia/min · regen automática</div>
        </div>
      </div>

      <div className="panel p-4">
        <div className="label">Tática de Combate Ativa</div>
        <div className="flex flex-wrap gap-2 mt-2">
          {["aggressive", "balanced", "defensive", "stealth", "economic"].map((t) => (
            <button
              key={t}
              onClick={async () => {
                await Api.setTactic(t);
                refreshMe();
              }}
              className={"btn " + (p.tactic === t ? "border-accent text-accent bg-accent/10" : "")}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="panel p-4">
        <div className="label">Notificações</div>
        {notifs.length === 0 && <div className="text-muted text-xs mt-2">Nenhuma.</div>}
        <div className="mt-2 space-y-1">
          {notifs.slice(0, 8).map((n: any) => (
            <div key={n.id} className="text-xs border-l-2 border-accent/40 pl-2 py-1">
              <span className="text-accent">[{n.kind}]</span> {JSON.stringify(n.payload)}
            </div>
          ))}
        </div>
        {notifs.length > 0 && (
          <button
            className="btn mt-2"
            onClick={async () => {
              await Api.markNotificationsRead();
              refreshNotifs();
            }}
          >
            marcar lidas
          </button>
        )}
      </div>

      {season && (
        <div className="panel p-4">
          <div className="label">Temporada Atual</div>
          <div className="text-lg text-accent2">{season.name}</div>
          <div className="text-xs text-muted">
            Termina em{" "}
            {new Date(season.ends_at).toLocaleString("pt-BR")}
          </div>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="panel p-3">
      <div className="text-[10px] uppercase tracking-widest text-muted">{label}</div>
      <div className={`text-lg font-bold text-${accent}`}>{value}</div>
    </div>
  );
}
