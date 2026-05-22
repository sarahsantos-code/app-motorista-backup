"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Radio } from "lucide-react";
import { getMensagens, saveMensagem } from "@/lib/db";
import { mensagensMock } from "@/lib/mock-data";
import { formatTime } from "@/lib/utils";
import type { MensagemTorre } from "@/types";

export function TorreChat() {
  const [mensagens, setMensagens] = useState<MensagemTorre[]>([]);
  const [texto, setTexto] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/motorista/torre/mensagens");
        if (res.ok) {
          const data: MensagemTorre[] = await res.json();
          setMensagens(data);
          data.forEach((m) => saveMensagem(m));
          return;
        }
      } catch {
        // fall through to cache
      }
      const cached = await getMensagens();
      setMensagens(cached.length > 0 ? cached : mensagensMock);
    }

    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim() || sending) return;

    setSending(true);
    const msg: MensagemTorre = {
      id: crypto.randomUUID(),
      de: "MOTORISTA",
      texto: texto.trim(),
      timestamp: new Date().toISOString(),
      lida: false,
    };

    await saveMensagem(msg);
    setMensagens((prev) => [...prev, msg]);
    setTexto("");

    try {
      await fetch("/api/motorista/torre/mensagens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: msg.texto }),
      });
    } catch {
      // saved locally, will sync later
    }

    setSending(false);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {mensagens.map((msg) => {
          const isMine = msg.de === "MOTORISTA";
          return (
            <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                isMine
                  ? "bg-blue-600 text-white rounded-br-sm"
                  : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
              }`}>
                {!isMine && (
                  <div className="flex items-center gap-1.5 mb-1">
                    <Radio size={10} className="text-blue-500" />
                    <span className="text-xs font-semibold text-blue-600">Torre de Controle</span>
                  </div>
                )}
                <p className="text-sm leading-relaxed">{msg.texto}</p>
                <p className={`text-xs mt-1 ${isMine ? "text-blue-200" : "text-gray-400"}`}>
                  {formatTime(msg.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-gray-100 bg-white flex gap-2">
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Mensagem para a torre..."
          className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400"
        />
        <button
          type="submit"
          disabled={!texto.trim() || sending}
          className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center text-white disabled:opacity-50 active:scale-95 transition-transform"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
