import { useEffect, useRef, useState } from "react";
import { useApp } from "../store";
import { Api } from "../api";
import { getSocket } from "../socket";

type Tab = "global" | "guild";

export default function ChatDock() {
  const [tab, setTab] = useState<Tab>("global");
  const [text, setText] = useState("");
  const me = useApp((s) => s.me);
  const setHistory = useApp((s) => s.setHistory);
  const globalChat = useApp((s) => s.globalChat);
  const guildChat = useApp((s) => s.guildChat);
  const guildId = me?.guild?.id;
  const messages = tab === "global" ? globalChat : guildChat;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Api.chatHistory(tab).then((msgs) => setHistory(tab, msgs)).catch(() => {});
  }, [tab, guildId, setHistory]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages.length]);

  function send() {
    const sock = getSocket();
    if (!sock) return;
    if (!text.trim()) return;
    sock.emit("chat:send", { channel: tab, content: text });
    setText("");
  }

  return (
    <div className="panel p-3">
      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={() => setTab("global")}
          className={"chip " + (tab === "global" ? "border-accent text-accent" : "border-edge text-muted")}
        >
          global
        </button>
        <button
          onClick={() => setTab("guild")}
          disabled={!guildId}
          className={
            "chip " +
            (tab === "guild" ? "border-accent2 text-accent2" : "border-edge text-muted") +
            (!guildId ? " opacity-40 cursor-not-allowed" : "")
          }
        >
          guild
        </button>
      </div>
      <div ref={scrollRef} className="h-44 overflow-y-auto text-xs space-y-1 bg-bg/40 p-2 rounded border border-edge">
        {messages.length === 0 && <div className="text-muted">Sem mensagens.</div>}
        {messages.map((m, i) => (
          <div key={i}>
            <span className="text-accent">{m.agent_name}:</span> <span className="text-ink">{m.content}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-1 mt-2">
        <input
          className="input"
          placeholder={`Mensagem ${tab}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />
        <button className="btn-primary" onClick={send}>
          ›
        </button>
      </div>
    </div>
  );
}
