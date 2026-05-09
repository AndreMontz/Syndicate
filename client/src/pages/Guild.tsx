import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

export default function Guild() {
  const [mine, setMine] = useState<any>(null);
  const [list, setList] = useState<any[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const me = useApp((s) => s.me);
  const refreshMe = useApp((s) => s.refreshMe);

  // Create form
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [faction, setFaction] = useState("syndicate");
  const [donation, setDonation] = useState(100);

  function refresh() {
    Api.guildMine().then(setMine).catch(() => {});
    Api.guildList().then(setList).catch(() => {});
  }
  useEffect(refresh, []);

  async function create() {
    setErr(null);
    try {
      await Api.guildCreate(name, tag, faction);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function join(id: number) {
    setErr(null);
    try {
      await Api.guildJoin(id);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function leave() {
    try {
      await Api.guildLeave();
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }
  async function donate() {
    try {
      await Api.guildDonate(donation);
      refresh();
      refreshMe();
    } catch (e: any) {
      setErr(e.code);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="h1">Guild Hall</h1>
      {err && <div className="text-danger text-xs">erro: {err}</div>}

      {mine?.guild ? (
        <>
          <div className="panel p-4">
            <div className="text-lg font-bold text-accent">
              [{mine.guild.tag}] {mine.guild.name}
            </div>
            <div className="text-xs text-muted">
              Facção: {mine.guild.faction} · Tesouro: ₡{mine.guild.treasury} · Score: {mine.guild.score}
            </div>
            <div className="text-xs text-muted mt-1">Seu cargo: {mine.guild.role}</div>
            <div className="flex gap-2 mt-3">
              <input
                type="number"
                className="input max-w-[8rem]"
                value={donation}
                min={1}
                onChange={(e) => setDonation(Number(e.target.value))}
              />
              <button className="btn-purple" onClick={donate}>
                doar
              </button>
              <button className="btn-danger" onClick={leave}>
                sair
              </button>
            </div>
          </div>
          <div>
            <h2 className="h2">Membros</h2>
            <div className="space-y-1">
              {mine.members?.map((m: any) => (
                <div key={m.id} className="panel p-2 flex items-center gap-3 text-sm">
                  <span className="flex-1">{m.agent_name}</span>
                  <span className="chip border-edge text-muted">{m.role}</span>
                  <span className="text-xs text-muted">lv {m.level}</span>
                  <span className="text-xs text-accent">contrib: ₡{m.contribution}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="panel p-4">
            <div className="label">Criar Guilda (custo: ₡5000)</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
              <input className="input" placeholder="nome" value={name} onChange={(e) => setName(e.target.value)} />
              <input
                className="input"
                placeholder="tag (2-5 letras maiúsculas)"
                value={tag}
                onChange={(e) => setTag(e.target.value.toUpperCase())}
              />
              <select className="input" value={faction} onChange={(e) => setFaction(e.target.value)}>
                {me?.factions
                  .filter((f) => f.id !== "unaligned")
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>
            </div>
            <button className="btn-primary mt-3" onClick={create}>
              criar
            </button>
          </div>

          <div>
            <h2 className="h2">Guildas Existentes</h2>
            <div className="space-y-1">
              {list.map((g) => (
                <div key={g.id} className="panel p-2 flex items-center gap-3 text-sm">
                  <span className="font-bold text-accent">[{g.tag}]</span>
                  <span className="flex-1">{g.name}</span>
                  <span className="chip border-edge text-muted">{g.faction}</span>
                  <span className="text-xs text-muted">{g.members} membros</span>
                  <span className="text-xs text-accent2">score {g.score}</span>
                  <button className="btn" onClick={() => join(g.id)}>
                    entrar
                  </button>
                </div>
              ))}
              {list.length === 0 && <div className="text-muted text-xs">Nenhuma guilda. Crie a primeira!</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
