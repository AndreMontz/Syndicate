import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

const BRANCHES = [
  { id: "automation", label: "Automação", color: "text-accent" },
  { id: "combat", label: "Combate", color: "text-danger" },
  { id: "trade", label: "Comércio", color: "text-warn" },
  { id: "espionage", label: "Espionagem", color: "text-accent2" },
];

export default function Research() {
  const [data, setData] = useState<{ nodes: any[]; unlocked: string[]; points: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const refreshMe = useApp((s) => s.refreshMe);

  function refresh() {
    Api.research().then(setData).catch(() => {});
  }
  useEffect(refresh, []);

  async function unlock(id: string) {
    setErr(null);
    try {
      await Api.researchUnlock(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  if (!data) return null;

  return (
    <div className="space-y-4">
      <h1 className="h1">Research Tree</h1>
      <div className="text-xs text-muted">
        Pontos disponíveis:{" "}
        <span className="text-accent2 font-bold">{data.points}</span> · cada level concede 1
      </div>
      {err && <div className="text-danger text-xs">erro: {err}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {BRANCHES.map((b) => (
          <div key={b.id} className="panel p-3">
            <div className={"label " + b.color}>{b.label}</div>
            <div className="space-y-2 mt-2">
              {data.nodes
                .filter((n) => n.branch === b.id)
                .map((n) => {
                  const have = data.unlocked.includes(n.id);
                  const canUnlock =
                    !have &&
                    data.points >= n.cost &&
                    (!n.prereq || n.prereq.every((p: string) => data.unlocked.includes(p)));
                  return (
                    <div
                      key={n.id}
                      className={"panel p-2 " + (have ? "border-accent/40" : "")}
                    >
                      <div className="text-sm font-bold">{n.name}</div>
                      <div className="text-xs text-muted">{n.description}</div>
                      <div className="text-[10px] text-muted">
                        custo: {n.cost} pt
                        {n.prereq?.length ? " · req: " + n.prereq.join(", ") : ""}
                      </div>
                      {have ? (
                        <span className="chip border-ok text-ok mt-1 inline-block">desbloqueado</span>
                      ) : (
                        <button
                          className={"btn " + (canUnlock ? "border-accent text-accent" : "opacity-50 cursor-not-allowed")}
                          disabled={!canUnlock}
                          onClick={() => unlock(n.id)}
                        >
                          desbloquear
                        </button>
                      )}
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
