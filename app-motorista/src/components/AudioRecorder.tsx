"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, CheckCircle, Loader2, MicOff } from "lucide-react";

interface AudioRecorderProps {
  onSave: (blob: Blob, url: string) => void;
  onClear?: () => void;
  audioUrl?: string;
  maxSeconds?: number;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function AudioRecorder({ onSave, onClear, audioUrl, maxSeconds = 30 }: AudioRecorderProps) {
  const [state, setState] = useState<"idle" | "requesting" | "recording" | "done" | "error">(
    audioUrl ? "done" : "idle"
  );
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [savedUrl, setSavedUrl] = useState(audioUrl ?? "");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  function clearTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }

  async function startRecording() {
    setError("");
    setState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const mr = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setSavedUrl(url);
        setState("done");
        onSave(blob, url);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      mr.start(250);
      setState("recording");
      setDuration(0);
      let elapsed = 0;
      timerRef.current = setInterval(() => {
        elapsed += 1;
        setDuration(elapsed);
        if (elapsed >= maxSeconds) stopRecording();
      }, 1000);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg.includes("Permission") || msg.includes("NotAllowed")
        ? "Microfone bloqueado — verifique permissões"
        : "Microfone indisponível neste dispositivo");
      setState("error");
    }
  }

  function stopRecording() {
    clearTimer();
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  function handleClear() {
    stopRecording();
    setSavedUrl("");
    setDuration(0);
    setState("idle");
    onClear?.();
  }

  useEffect(() => {
    return () => {
      clearTimer();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const pct = Math.min(100, (duration / maxSeconds) * 100);

  if (state === "done" && savedUrl) {
    return (
      <div className="space-y-3">
        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={18} className="text-green-600" />
            <p className="text-sm font-bold text-green-700">Áudio gravado ({formatTime(duration)})</p>
          </div>
          <audio src={savedUrl} controls className="w-full h-10 rounded-xl" />
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600 active:bg-gray-50"
        >
          <RotateCcw size={14} /> Regravar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gray-900 rounded-2xl p-5 flex flex-col items-center gap-4">
        {/* Visualizer */}
        <div className="relative">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
            state === "recording" ? "bg-red-600 animate-pulse" : "bg-gray-700"
          }`}>
            {state === "requesting" ? (
              <Loader2 size={32} className="text-white animate-spin" />
            ) : state === "error" ? (
              <MicOff size={32} className="text-red-400" />
            ) : (
              <Mic size={32} className={state === "recording" ? "text-white" : "text-gray-400"} />
            )}
          </div>
          {state === "recording" && (
            <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-30" />
          )}
        </div>

        {state === "recording" && (
          <div className="w-full space-y-1.5">
            <div className="flex justify-between text-xs text-gray-400">
              <span className="font-bold text-white">{formatTime(duration)}</span>
              <span>{formatTime(maxSeconds)}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1.5">
              <div
                className="h-1.5 bg-red-500 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {state === "idle" && (
          <p className="text-gray-400 text-sm text-center leading-relaxed">
            Solicite ao cliente:<br />
            <span className="text-gray-300 italic">"Eu [nome], confirmo o recebimento do pedido"</span>
          </p>
        )}

        {error && (
          <p className="text-red-400 text-xs text-center">{error}</p>
        )}
      </div>

      {state !== "recording" ? (
        <button
          type="button"
          onClick={startRecording}
          disabled={state === "requesting"}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-red-600 text-white rounded-2xl font-bold text-sm active:bg-red-700 disabled:opacity-50"
        >
          {state === "requesting" ? (
            <><Loader2 size={16} className="animate-spin" /> Aguardando permissão...</>
          ) : (
            <><Mic size={16} /> Iniciar gravação</>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={stopRecording}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gray-800 text-white rounded-2xl font-bold text-sm active:bg-gray-900"
        >
          <Square size={16} /> Parar gravação
        </button>
      )}
    </div>
  );
}
