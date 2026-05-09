import { useEffect, useState } from "react";
import { Api } from "../api";

export default function Leaderboard() {
  const [tab, setTab] = useState<"season" | "rep" | "wealth">("season");
  const [season, setSeason] = useState<any | null>(null);
  const [board, setBoard] = useState<any[]>([]);

  useEffect(() => {
    if (tab === "season") {
      Api.season().then((s) => {
        setSeason(s.season);
        setBoard(s.board);
      });
    } else if (tab === "rep") {
      Api.reputationBoard().then(setBoard);
      setSeason(null);
    } else {
      Api.wealthBoard().then(setBoard);
      setSeason(null);
    }
  }, [tab]);

  return (
    <div className="space-y-4">
      <h1 className="h1">Leaderboard</h1>
      <div className="flex gap-2">
        <button
          className={"chip " + (tab === "season" ? "border-accent text-accent" : "border-edge text-muted")}
          onClick={() => setTab("season")}
        >
          temporada
        </button>
        <button
          className={"chip " + (tab === "rep" ? "border-accent2 text-accent2" : "border-edge text-muted")}
          onClick={() => setTab("rep")}
        >
          reputação
        </button>
        <button
          className={"chip " + (tab === "wealth" ? "border-warn text-warn" : "border-edge text-muted")}
          onClick={() => setTab("wealth")}
        >
          riqueza
        </button>
      </div>
      {season && (
        <div className="panel p-3 text-xs text-muted">
          {season.name} · termina {new Date(season.ends_at).toLocaleString("pt-BR")}
        </div>
      )}
      <div className="panel p-2">
        <div className="grid grid-cols-12 px-3 py-1 text-[10px] uppercase text-muted">
          <div className="col-span-1">#</div>
          <div className="col-span-4">Agente</div>
          <div className="col-span-2">LV</div>
          <div className="col-span-3">Facção</div>
          <div className="col-span-2 text-right">Score</div>
        </div>
        {board.map((r: any, i: number) => (
          <div
            key={r.id}
            className="grid grid-cols-12 px-3 py-1 text-xs border-t border-edge items-center"
          >
            <div className="col-span-1 text-accent2">{i + 1}</div>
            <div className="col-span-4">{r.agent_name}</div>
            <div className="col-span-2 text-accent">{r.level}</div>
            <div className="col-span-3 text-muted">{r.faction}</div>
            <div className="col-span-2 text-right text-warn">
              {tab === "season" ? r.season_score : tab === "rep" ? r.reputation : r.credits}
            </div>
          </div>
        ))}
        {board.length === 0 && <div className="p-3 text-muted text-xs">Sem dados.</div>}
      </div>
    </div>
  );
}
