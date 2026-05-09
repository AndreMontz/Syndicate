import { useEffect, useState } from "react";
import { Api } from "../api";
import { useApp } from "../store";

export default function Footer() {
  const online = useApp((s) => s.online);
  const [latency, setLatency] = useState<number | null>(null);
  const [season, setSeason] = useState<string>("");
  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      const t0 = performance.now();
      try {
        await Api.health();
        const t1 = performance.now();
        if (mounted) setLatency(Math.round(t1 - t0));
      } catch {
        if (mounted) setLatency(null);
      }
    };
    ping();
    const i = setInterval(ping, 8000);
    Api.season()
      .then((s) => mounted && setSeason(s.season.name))
      .catch(() => {});
    return () => {
      mounted = false;
      clearInterval(i);
    };
  }, []);
  return (
    <footer className="border-t border-edge text-[11px] text-muted px-4 py-2 flex flex-wrap items-center gap-4 bg-surface/60">
      <span className="text-accent">●</span>
      <span>SYNDICATE NET</span>
      <span>•</span>
      <span>Online: {online}</span>
      <span>•</span>
      <span>Latência: {latency != null ? latency + "ms" : "—"}</span>
      <span>•</span>
      <span>Temporada: {season || "—"}</span>
      <span className="flex-1" />
      <span className="text-accent2">v0.1.0 // jack-in</span>
    </footer>
  );
}
