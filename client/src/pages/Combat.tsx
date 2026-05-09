import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

export default function Combat() {
  const [npcs, setNpcs] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const refreshMe = useApp((s) => s.refreshMe);
  const me = useApp((s) => s.me);

  function refresh() {
    Api.npcs().then(setNpcs).catch(() => {});
    Api.combatHistory().then(setHistory).catch(() => {});
    Api.searchPlayers(search).then(setPlayers).catch(() => {});
  }
  useEffect(refresh, []);
  useEffect(() => {
    Api.searchPlayers(search).then(setPlayers).catch(() => {});
  }, [search]);

  async function fightNpc(id: string) {
    setErr(null);
    try {
      const r: any = await Api.fightNpc(id);
      setResult(r);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function fightPlayer(id: number) {
    setErr(null);
    try {
      const r: any = await Api.fightPlayer(id);
      setResult(r);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1">Combat</h1>
      <div className="text-xs text-muted">
        Power atual: <span className="text-warn">{me?.combat.power}</span> · Tática:{" "}
        <span className="text-accent">{me?.profile.tactic}</span>
      </div>
      {err && <div className="text-danger text-xs">erro: {err}</div>}

      {result && (
        <div className="panel p-3 border-accent/40">
          <div className="flex items-center justify-between">
            <div className="label">Resultado</div>
            <button className="btn" onClick={() => setResult(null)}>
              fechar
            </button>
          </div>
          <div className={"text-lg " + (result.result === "win" ? "text-ok" : "text-danger")}>
            {result.result === "win" ? "VITÓRIA" : "DERROTA"}
          </div>
          <div className="text-xs text-muted">
            ₡{result.rewards.credits} · XP {result.rewards.xp} · REP {result.rewards.rep}
          </div>
          <pre className="mt-2 text-[11px] text-ink whitespace-pre-wrap max-h-60 overflow-y-auto">
            {result.log.join("\n")}
          </pre>
        </div>
      )}

      <div>
        <h2 className="h2">Alvos PvE</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {npcs.map((n) => (
            <div key={n.id} className="panel p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-accent">{n.name}</span>
                <span className="chip border-warn text-warn">{n.difficulty}</span>
              </div>
              <div className="text-[11px] text-muted">
                power {n.power} · energia {n.energy} · ₡{n.rewardCredits[0]}-{n.rewardCredits[1]} · XP {n.rewardXp}
              </div>
              <button className="btn-primary mt-2" onClick={() => fightNpc(n.id)}>
                atacar
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="h2">PvP Assíncrono</h2>
        <input
          className="input max-w-xs mb-2"
          placeholder="buscar agente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {players.map((p) => (
            <div key={p.id} className="panel p-3 flex items-center gap-2">
              <div className="flex-1">
                <div className="text-sm">{p.agent_name}</div>
                <div className="text-xs text-muted">
                  lv {p.level} · rep {p.reputation} · {p.faction}
                </div>
              </div>
              <button className="btn-danger" onClick={() => fightPlayer(p.id)}>
                atacar
              </button>
            </div>
          ))}
          {players.length === 0 && <div className="text-muted text-xs">Nenhum agente.</div>}
        </div>
      </div>

      <div>
        <h2 className="h2">Histórico recente</h2>
        <div className="space-y-1 text-xs">
          {history.slice(0, 10).map((h) => (
            <div key={h.id} className="panel p-2 flex items-center gap-3">
              <span className={h.result === "win" ? "text-ok" : "text-danger"}>{h.result.toUpperCase()}</span>
              <span className="text-muted">vs {h.defender_npc ?? "PVP#" + h.defender_id}</span>
              <span className="text-muted">power {h.attacker_power} → {h.defender_power}</span>
              <span className="text-muted">{new Date(h.created_at).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
