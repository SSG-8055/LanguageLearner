"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Crown, Loader2, Send, Play, LogOut } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { QuizPlayer } from "@/components/quiz-player";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { api, cn, confetti, sfx } from "@/lib/client";
import { getLanguage } from "@/lib/languages";

type Player = { id: string; username: string; name: string; avatar: string; avatarColor: string; score: number; progress: number; finished: boolean };
type Room = {
  code: string;
  name: string;
  lang: string;
  status: "lobby" | "active" | "finished";
  isHost: boolean;
  hostId: string;
  startedAt: string | null;
  questionMs: number;
  format?: { id: string; name: string; emoji: string; suddenDeath?: boolean };
  questions: { prompt: string; options: string[]; hint?: string; audio?: string; visual?: string }[];
  players: Player[];
  joined: boolean;
  myProgress: number;
  messages: { id: number; text: string; username: string; avatar: string }[];
};

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const toast = useToast();
  const { me, refresh } = useMe();
  const [r, setR] = useState<Room | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [now, setNow] = useState(Date.now());
  const joinedOnce = useRef(false);
  const celebrated = useRef(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<Room>(`/api/rooms/${code}`);
      if (!data.joined && data.status === "lobby" && !joinedOnce.current) {
        joinedOnce.current = true;
        setR(await api<Room>(`/api/rooms/${code}`, { method: "POST", json: { action: "join" } }));
      } else setR(data);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code]);

  useEffect(() => {
    load();
    const t = setInterval(load, 1500);
    const n = setInterval(() => setNow(Date.now()), 250);
    return () => {
      clearInterval(t);
      clearInterval(n);
    };
  }, [load]);
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight });
  }, [r?.messages.length]);
  useEffect(() => {
    if (r?.status === "finished" && !celebrated.current) {
      celebrated.current = true;
      if (r.players[0]?.id === me?.user.id) {
        sfx.win();
        confetti({ big: true });
      }
      refresh();
    }
  }, [r, me, refresh]);

  async function act(body: Record<string, unknown>) {
    try {
      setR(await api<Room>(`/api/rooms/${code}`, { method: "POST", json: body }));
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }

  if (err)
    return (
      <div className="card p-10 text-center">
        <div className="text-5xl">🚪</div>
        <p className="mt-3 font-bold">{err}</p>
        <Link href="/arena" className="btn btn-primary mt-4">
          Back to Arena
        </Link>
      </div>
    );
  if (!r)
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin" />
      </div>
    );
  const lang = getLanguage(r.lang);
  const startsIn = r.startedAt ? Math.ceil((new Date(r.startedAt).getTime() - now) / 1000) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <span className="text-4xl">{lang?.flag}</span>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-black">{r.name}</h1>
            <div className="text-sm text-muted">
              {r.format?.emoji} {r.format?.name} · {lang?.name} · {r.players.length}/12 players · {r.status === "lobby" ? "In lobby" : r.status === "active" ? "Battle in progress" : "Finished"}
            </div>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(r.code);
              toast("Room code copied!", "success");
            }}
            className="rounded-2xl border-2 border-dashed border-lime/50 bg-lime/10 px-4 py-2 font-mono text-2xl font-black tracking-[0.3em] text-lime"
            title="Copy code"
          >
            {r.code} <Copy size={14} className="inline" />
          </button>
        </div>

        {r.status === "lobby" && (
          <div className="card p-6">
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
              <AnimatePresence>
                {r.players.map((p) => (
                  <motion.div key={p.id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="flex flex-col items-center gap-1 text-center">
                    <div className="relative">
                      <Avatar emoji={p.avatar} color={p.avatarColor} size={56} />
                      {p.id === r.hostId && <Crown size={16} className="absolute -top-2 left-1/2 -translate-x-1/2 text-amber" />}
                    </div>
                    <div className="max-w-full truncate text-xs font-bold">@{p.username}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {Array.from({ length: Math.max(0, 6 - r.players.length) }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-1 opacity-40">
                  <div className="h-14 w-14 rounded-full border-2 border-dashed border-line-strong" />
                  <div className="text-xs">open</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">Share the code with friends. {r.isHost ? "Start when everyone's in." : "Waiting for the host to start…"}</p>
              <div className="flex gap-2">
                <button
                  className="btn btn-ghost"
                  onClick={async () => {
                    await api(`/api/rooms/${code}`, { method: "POST", json: { action: "leave" } }).catch(() => {});
                    router.push("/arena");
                  }}
                >
                  <LogOut size={16} /> Leave
                </button>
                {r.isHost && (
                  <button className="btn btn-primary" onClick={() => act({ action: "start" })}>
                    <Play size={16} /> Start battle
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {r.status === "active" && (
          <div className="card relative min-h-[420px] p-6">
            {startsIn > 0 ? (
              <div className="flex h-[380px] items-center justify-center font-display text-9xl font-black text-lime">{startsIn}</div>
            ) : !r.joined ? (
              <div className="p-10 text-center text-muted">This battle already started. Watch the scoreboard!</div>
            ) : r.myProgress < r.questions.length ? (
              <QuizPlayer
                questions={r.questions}
                progress={r.myProgress}
                questionMs={r.questionMs}
                speech={lang?.speech}
                suddenDeath={r.format?.suddenDeath}
                onAnswer={async (q, choice, ms) => {
                  try {
                    const res = await api<{ correct: boolean; answer: number; points: number; state: Room }>(`/api/rooms/${code}`, { method: "POST", json: { action: "answer", q, choice, ms } });
                    setTimeout(() => setR(res.state), 900);
                    return res;
                  } catch {
                    load();
                    return null;
                  }
                }}
              />
            ) : (
              <div className="flex h-[380px] flex-col items-center justify-center">
                <Loader2 className="animate-spin text-lime" size={40} />
                <div className="mt-4 font-display text-xl font-black">Finished! Waiting for the others…</div>
              </div>
            )}
          </div>
        )}

        {r.status === "finished" && (
          <div className="card p-8 text-center">
            <div className="text-6xl">🏆</div>
            <h2 className="mt-2 font-display text-3xl font-black">{r.players[0]?.name} wins!</h2>
            <div className="mx-auto mt-6 max-w-md space-y-2">
              {r.players.map((p, i) => (
                <div key={p.id} className={cn("flex items-center gap-3 rounded-2xl p-3", i === 0 ? "bg-amber/15" : "bg-card-2")}>
                  <span className="w-6 font-mono font-black">{i + 1}</span>
                  <Avatar emoji={p.avatar} color={p.avatarColor} size={36} />
                  <span className="flex-1 text-left font-bold">{p.name}</span>
                  <span className="font-mono font-black">{p.score}</span>
                </div>
              ))}
            </div>
            <Link href="/arena" className="btn btn-primary mt-6">
              Back to Arena
            </Link>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card p-4">
          <div className="mb-3 font-bold">Live scoreboard</div>
          <div className="space-y-2">
            {r.players.map((p, i) => (
              <motion.div layout key={p.id} className={cn("flex items-center gap-2 rounded-xl p-2", p.id === me?.user.id && "bg-lime/10")}>
                <span className="w-5 font-mono text-xs font-black text-muted">{i + 1}</span>
                <Avatar emoji={p.avatar} color={p.avatarColor} size={28} />
                <span className="flex-1 truncate text-sm font-bold">{p.name}</span>
                <span className="font-mono text-sm font-black">{p.score}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="card flex h-80 flex-col">
          <div className="border-b border-line p-3 text-sm font-bold">Room chat</div>
          <div ref={chatRef} className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {r.messages.length === 0 && <div className="text-center text-muted">Say hi 👋</div>}
            {r.messages.map((m) => (
              <div key={m.id}>
                <span className="mr-1">{m.avatar}</span>
                <b>@{m.username}</b> <span className="text-muted">{m.text}</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!msg.trim()) return;
              act({ action: "chat", text: msg });
              setMsg("");
            }}
            className="flex gap-2 border-t border-line p-2"
          >
            <input className="input rounded-full py-2 text-sm" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message…" maxLength={200} />
            <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime text-lime-ink">
              <Send size={16} />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
