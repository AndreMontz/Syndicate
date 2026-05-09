import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Api, setToken } from "../api";
import { useApp } from "../store";

export default function Register() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [agent, setAgent] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const refreshMe = useApp((s) => s.refreshMe);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const r = await Api.register(email, pw, agent);
      setToken(r.token);
      await refreshMe();
      navigate("/");
    } catch (e: any) {
      const msg =
        e.code === "email_taken"
          ? "Email já cadastrado."
          : e.code === "name_taken"
          ? "Nome de agente já existe."
          : e.code;
      setErr(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="panel-glow p-8 w-full max-w-sm relative">
        <div className="absolute inset-0 scanline-bg pointer-events-none" />
        <div className="relative z-10">
          <h1 className="glitch-title text-2xl text-accent2 mb-1">// NEW AGENT</h1>
          <div className="text-muted text-xs mb-6">crie sua identidade no submundo</div>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <div className="label">Email</div>
              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
              />
            </div>
            <div>
              <div className="label">Nome de Agente</div>
              <input
                className="input"
                value={agent}
                onChange={(e) => setAgent(e.target.value)}
                pattern="[a-zA-Z0-9_-]{3,20}"
                required
                placeholder="ex: ghost_007"
              />
              <div className="text-[10px] text-muted mt-1">3-20 chars, letras/números/_/-</div>
            </div>
            <div>
              <div className="label">Senha</div>
              <input className="input" value={pw} onChange={(e) => setPw(e.target.value)} type="password" minLength={6} required />
            </div>
            {err && <div className="text-danger text-xs">{err}</div>}
            <button className="btn-purple w-full" disabled={loading}>
              {loading ? "criando..." : "registrar agente"}
            </button>
          </form>
          <div className="text-xs mt-4 text-muted">
            Já tem conta?{" "}
            <Link to="/login" className="text-accent underline">
              entrar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
