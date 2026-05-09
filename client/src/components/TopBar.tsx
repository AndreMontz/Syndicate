import { useApp } from "../store";
import { logout } from "../App";
import { Link } from "react-router-dom";

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

export default function TopBar() {
  const me = useApp((s) => s.me);
  const online = useApp((s) => s.online);
  if (!me) return null;
  const p = me.profile;
  const factionInfo = me.factions.find((f) => f.id === p.faction);
  return (
    <header className="border-b border-edge bg-surface/80 backdrop-blur-md sticky top-0 z-30">
      <div className="px-4 py-2 flex items-center gap-4 text-sm">
        <Link to="/" className="font-bold text-accent glitch-title text-base">
          // SYNDICATE
        </Link>
        <span className="hidden md:inline text-muted">|</span>
        <div className="hidden md:flex items-center gap-3">
          <span className="text-ink">{me.user.agent_name}</span>
          {p.title && <span className="text-muted text-xs italic">"{p.title}"</span>}
          <span className="chip text-accent border-accent/40">LV {p.level}</span>
          {factionInfo && (
            <span
              className="chip"
              style={{ color: factionInfo.color, borderColor: factionInfo.color + "55" }}
            >
              {factionInfo.name}
            </span>
          )}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <Stat label="₡" value={fmt(p.credits)} color="text-accent" />
          <Stat label="DATA" value={fmt(p.data_shards)} color="text-cyan-400" />
          <Stat label="SUC" value={fmt(p.scrap)} color="text-yellow-400" />
          <Stat label="CHIP" value={fmt(p.chips)} color="text-pink-400" />
          <Stat
            label={`E ${p.energy}/${p.energy_max}`}
            value={`${Math.round((p.energy / p.energy_max) * 100)}%`}
            color="text-ok"
          />
          <span className="hidden sm:inline chip border-edge text-muted">
            ON {online}
          </span>
          <button onClick={logout} className="btn text-xs">
            sair
          </button>
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-end leading-tight">
      <span className="text-[9px] uppercase tracking-widest text-muted">{label}</span>
      <span className={`text-xs font-bold ${color}`}>{value}</span>
    </div>
  );
}
