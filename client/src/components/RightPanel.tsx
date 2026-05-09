import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";
import { Link } from "react-router-dom";
import ChatDock from "./ChatDock";

function timeLeft(ts: number): string {
  const d = ts - Date.now();
  if (d <= 0) return "PRONTO";
  const s = Math.floor(d / 1000);
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m " + (s % 60) + "s";
  const h = Math.floor(m / 60);
  return h + "h " + (m % 60) + "m";
}

export default function RightPanel() {
  const me = useApp((s) => s.me);
  const [news, setNews] = useState<string[]>([]);
  const [active, setActive] = useState<{ jobs: any[]; maxSlots: number } | null>(null);
  const [crafts, setCrafts] = useState<any[]>([]);
  const [, force] = useState(0);

  useEffect(() => {
    Api.news().then(setNews).catch(() => {});
    const refresh = () => {
      Api.jobsActive()
        .then((d) => setActive(d))
        .catch(() => {});
      Api.craftActive()
        .then((d) => setCrafts(d.crafts))
        .catch(() => {});
    };
    refresh();
    const t = setInterval(refresh, 5000);
    const tick = setInterval(() => force((x) => x + 1), 1000);
    return () => {
      clearInterval(t);
      clearInterval(tick);
    };
  }, [me?.user.id]);

  return (
    <div className="space-y-3 sticky top-[60px]">
      <div className="panel p-3">
        <div className="label">Operações Ativas</div>
        <div className="mt-2 space-y-2 text-xs">
          {active && active.jobs.length === 0 && crafts.length === 0 && (
            <div className="text-muted">Nenhuma operação rodando.</div>
          )}
          {active?.jobs.map((j) => (
            <div key={"j" + j.id} className="flex justify-between">
              <span className="truncate text-ink">JOB :: {j.job_template_id}</span>
              <span className={timeLeft(j.ends_at) === "PRONTO" ? "text-ok" : "text-accent"}>
                {timeLeft(j.ends_at)}
              </span>
            </div>
          ))}
          {crafts.map((c) => (
            <div key={"c" + c.id} className="flex justify-between">
              <span className="truncate text-ink">CRAFT :: {c.recipe_id}</span>
              <span
                className={timeLeft(c.ends_at) === "PRONTO" ? "text-ok" : "text-accent2"}
              >
                {timeLeft(c.ends_at)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-3">
        <div className="label">Atalhos</div>
        <div className="flex flex-wrap gap-2 mt-2">
          <Link className="btn-primary" to="/jobs">
            iniciar job
          </Link>
          <Link className="btn-purple" to="/market">
            mercado
          </Link>
          <Link className="btn" to="/combat">
            combate
          </Link>
        </div>
      </div>

      <div className="panel p-3">
        <div className="label">Manchetes do Terminal</div>
        <ul className="mt-2 space-y-1 text-xs text-muted">
          {news.map((h, i) => (
            <li key={i} className="border-l border-accent/40 pl-2">
              {h}
            </li>
          ))}
        </ul>
      </div>

      <ChatDock />
    </div>
  );
}
