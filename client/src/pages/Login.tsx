import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Api, setToken } from "../api";
import { useApp } from "../store";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const refreshMe = useApp((s) => s.refreshMe);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const r = await Api.login(email, pw);
      setToken(r.token);
      await refreshMe();
      navigate("/");
    } catch (e: any) {
      setErr(e.code === "invalid_credentials" ? "Credenciais inválidas." : e.code);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="panel-glow p-8 w-full max-w-sm relative">
        <div className="absolute inset-0 scanline-bg pointer-events-none" />
        <div className="relative z-10">
          <h1 className="glitch-title text-2xl text-accent mb-1">// SYNDICATE</h1>
          <div className="text-muted text-xs mb-6">jack-in: autenticação obrigatória</div>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <div className="label">Email</div>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </div>
            <div>
              <div className="label">Senha</div>
              <input className="input" value={pw} onChange={(e) => setPw(e.target.value)} type="password" required />
            </div>
            {err && <div className="text-danger text-xs">{err}</div>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? "conectando..." : "conectar"}
            </button>
          </form>
          <div className="text-xs mt-4 text-muted">
            Sem conta?{" "}
            <Link to="/register" className="text-accent2 underline">
              cadastrar agente
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
