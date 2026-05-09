import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Api, getToken, setToken } from "./api";
import { connectSocket, disconnectSocket } from "./socket";
import { useApp } from "./store";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Inventory from "./pages/Inventory";
import Market from "./pages/Market";
import Craft from "./pages/Craft";
import Combat from "./pages/Combat";
import Guild from "./pages/Guild";
import Collection from "./pages/Collection";
import Research from "./pages/Research";
import Leaderboard from "./pages/Leaderboard";
import BlackMarket from "./pages/BlackMarket";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const me = useApp((s) => s.me);
  const loading = useApp((s) => s.loading);
  const refreshMe = useApp((s) => s.refreshMe);
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    if (!me) refreshMe();
  }, [me, refreshMe, navigate]);

  if (!getToken()) return <Navigate to="/login" />;
  if (!me) {
    return (
      <div className="h-screen flex items-center justify-center text-accent animate-flicker">
        <div className="font-mono">[CONECTANDO À MAINFRAME...]</div>
      </div>
    );
  }
  return <>{children}</>;
}

export default function App() {
  const setOnline = useApp((s) => s.setOnline);
  const pushChat = useApp((s) => s.pushChat);
  const refreshMe = useApp((s) => s.refreshMe);
  const refreshNotif = useApp((s) => s.refreshNotifications);
  const me = useApp((s) => s.me);

  useEffect(() => {
    if (!me) return;
    const sock = connectSocket();
    const onOnline = (data: { count: number }) => setOnline(data.count);
    const onMessage = (msg: any) => pushChat(msg);
    const onJobReady = () => {
      refreshMe();
    };
    const onCraftReady = () => {
      refreshMe();
    };
    const onSale = () => {
      refreshMe();
      refreshNotif();
    };
    sock.on("online_count", onOnline);
    sock.on("chat:message", onMessage);
    sock.on("idle:job_ready", onJobReady);
    sock.on("idle:craft_ready", onCraftReady);
    sock.on("market:settled", onSale);
    return () => {
      sock.off("online_count", onOnline);
      sock.off("chat:message", onMessage);
      sock.off("idle:job_ready", onJobReady);
      sock.off("idle:craft_ready", onCraftReady);
      sock.off("market:settled", onSale);
    };
  }, [me, setOnline, pushChat, refreshMe, refreshNotif]);

  // Periodic refresh as a fallback for timers/energy
  useEffect(() => {
    if (!me) return;
    const i = setInterval(() => refreshMe(), 30_000);
    return () => clearInterval(i);
  }, [me, refreshMe]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/market" element={<Market />} />
                <Route path="/craft" element={<Craft />} />
                <Route path="/combat" element={<Combat />} />
                <Route path="/guild" element={<Guild />} />
                <Route path="/collection" element={<Collection />} />
                <Route path="/research" element={<Research />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/blackmarket" element={<BlackMarket />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export function logout() {
  setToken(null);
  disconnectSocket();
  window.location.href = "/login";
}
