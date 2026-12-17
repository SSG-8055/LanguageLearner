"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Copy, Loader2, Swords } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { QuizPlayer } from "@/components/quiz-player";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { api, cn, confetti, sfx } from "@/lib/client";
import { getLanguage } from "@/lib/languages";

type P = { id: string; username: string; name: string; avatar: string; avatarColor: string; arenaRating: number; country: string; score: number; progress: number } | null;
type Duel = {
  id: string;
  lang: string;
  status: "waiting" | "active" | "finished";
  isBot: boolean;
  winner: string | null;
  ratingDelta: number;
  startedAt: string | null;
  questionMs: number;
  format: { id: string; name: string; emoji: string; desc: string; suddenDeath?: boolean; xpWin: number };
  questions: { prompt: string; options: string[]; hint?: string; audio?: string; visual?: string }[];
  answers?: number[];
  me: P;
  opponent: P;
  meId: string;
};

export default function DuelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const random = useSearchParams().get("random") === "1";
  const router = useRouter();
  const toast = useToast();
  const { refresh } = useMe();
  const [d, setD] = useState<Duel | null>(null);
  const [err, setErr] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [waitSecs, setWaitSecs] = useState(0);
  const celebrated = useRef(false);

  const load = useCallback(async () => {
    try {
      setD(await api<Duel>(`/api/duel/${id}`));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 1200);
    return () => clearInterval(t);
  }, [load]);

  // waiting room timer; quick match falls back to the bot after 15s
  useEffect(() => {
    if (d?.status !== "waiting") return;
    const t = setInterval(() => setWaitSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [d?.status]);
  useEffect(() => {
    if (random && d?.status === "waiting" && waitSecs >= 15) api(`/api/duel/${id}`, { method: "POST", json: { action: "bot" } }).then(load).catch(() => {});
  }, [random, waitSecs, d?.status, id, load]);

  // 3-2-1 when the duel starts
  useEffect(() => {
    if (d?.status === "active" && countdown === null && (d.me?.progress ?? 0) === 0) {
      setCountdown(3);
      sfx.tap();
    }
  }, [d?.status, d?.me?.progress, countdown]);
  useEffect(() => {
    if (countdown === null || countdown <= 0) return;
    const t = setTimeout(() => {
      setCountdown(countdown - 1);
      sfx.tap();
    }, 800);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (d?.status === "finished" && !celebrated.current) {
      celebrated.current = true;
      if (d.winner === d.meId) {
        sfx.win();
        confetti({ big: true });
      }
      refresh();
    }
  }, [d, refresh]);

  if (err)
    return (
      <div className="card p-10 text-center">
        <p className="font-bold">{err}</p>
        <Link href="/arena" className="btn btn-primary mt-4">
          Back to Arena
        </Link>
      </div>
    );
  if (!d)
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin" />
      </div>
    );
  const lang = getLanguage(d.lang);
  const total = d.questions.length || 10;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* scoreboard */}
      <div className="card grid grid-cols-[1fr_auto_1fr] items-center gap-4 p-5">
        <PlayerBox p={d.me} total={total} label="You" />
        <div className="text-center">
          <div className="font-display text-3xl font-black text-coral">VS</div>
          <div className="mt-1 rounded-full bg-card-2 px-3 py-1 text-xs font-bold">
            {d.format?.emoji} {d.format?.name}
          </div>
          <div className="mt-1 text-xs text-muted">
            {lang?.flag} {lang?.name}
          </div>
        </div>
        <PlayerBox p={d.opponent} total={total} label={d.isBot ? "Bot" : "Rival"} right />
      </div>

      {d.status === "waiting" && (
        <div className="card p-10 text-center">
          <div className="relative mx-auto h-28 w-28">
            <motion.div className="absolute inset-0 rounded-full border-4 border-line border-t-lime" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />
            <Swords className="absolute inset-0 m-auto text-lime" size={40} />
          </div>
          <h2 className="mt-6 font-display text-2xl font-black">{random ? "Finding an opponent…" : "Waiting for your friend…"}</h2>
          <p className="mt-1 text-muted">{random ? `${Math.max(0, 15 - waitSecs)}s until Lingo Bot jumps in` : "They'll see your challenge in their Arena tab."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              className="btn btn-ghost"
              onClick={() => {
                navigator.clipboard.writeText(location.href);
                toast("Link copied", "success");
              }}
            >
              <Copy size={16} /> Copy link
            </button>
            <button className="btn btn-iris" onClick={() => api(`/api/duel/${id}`, { method: "POST", json: { action: "bot" } }).then(load)}>
              <Bot size={16} /> Play the bot now
            </button>
            <button
              className="btn btn-ghost text-coral"
              onClick={async () => {
                await api(`/api/duel/${id}`, { method: "POST", json: { action: "cancel" } }).catch(() => {});
                router.push("/arena");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {d.status === "active" && (
        <div className="card relative min-h-[420px] p-6">
          <AnimatePresence>
            {countdown !== null && countdown > 0 && (
              <motion.div key={countdown} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-bg/80 font-display text-9xl font-black text-lime backdrop-blur">
                {countdown}
              </motion.div>
            )}
          </AnimatePresence>
          {(d.me?.progress ?? 0) < total ? (
            (countdown === null || countdown <= 0) && (
              <QuizPlayer
                questions={d.questions}
                progress={d.me?.progress ?? 0}
                questionMs={d.questionMs}
                speech={lang?.speech}
                suddenDeath={d.format?.suddenDeath}
                onAnswer={async (q, choice, ms) => {
                  try {
                    const r = await api<{ correct: boolean; answer: number; points: number; state: Duel }>(`/api/duel/${id}`, { method: "POST", json: { action: "answer", q, choice, ms } });
                    setTimeout(() => setD(r.state), 900);
                    return r;
                  } catch {
                    load();
                    return null;
                  }
                }}
              />
            )
          ) : (
            <div className="flex h-[380px] flex-col items-center justify-center text-center">
              <Loader2 className="animate-spin text-lime" size={40} />
              <div className="mt-4 font-display text-xl font-black">{d.format?.suddenDeath ? "💀 Your run is over! Waiting for your rival…" : "You're done! Waiting for your rival…"}</div>
            </div>
          )}
        </div>
      )}

      {d.status === "finished" && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-8 text-center">
          <div className="text-7xl">{d.winner === d.meId ? "🏆" : d.winner === "draw" ? "🤝" : "💪"}</div>
          <h2 className="mt-4 font-display text-4xl font-black">{d.winner === d.meId ? "Victory!" : d.winner === "draw" ? "Draw!" : "Defeat"}</h2>
          <div className="mt-2 font-mono text-2xl">
            {d.me?.score} – {d.opponent?.score}
          </div>
          <div className={cn("mt-3 inline-block rounded-full px-4 py-1 font-mono font-bold", d.ratingDelta >= 0 ? "bg-lime/15 text-lime" : "bg-coral/15 text-coral")}>
            Rating {d.ratingDelta >= 0 ? "+" : ""}
            {d.ratingDelta}
          </div>
          <p className="mt-3 text-sm text-muted">{d.winner === d.meId ? `+${d.format?.xpWin ?? 25} XP · +10 💎` : "+10 XP for showing up"}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              className="btn btn-primary"
              onClick={async () => {
                const r = await api<{ id: string }>("/api/duel", { method: "POST", json: { lang: d.lang, mode: d.isBot ? "bot" : "random", format: d.format?.id } });
                router.push(`/arena/duel/${r.id}${d.isBot ? "" : "?random=1"}`);
              }}
            >
              <Swords size={16} /> Rematch
            </button>
            <Link href="/arena" className="btn btn-ghost">
              Back to Arena
            </Link>
          </div>
          {d.answers && (
            <div className="mt-8 space-y-2 text-left">
              {d.questions.map((q, i) => (
                <div key={i} className="rounded-xl bg-card-2 px-4 py-2 text-sm">
                  <span className="text-muted">{i + 1}.</span> {q.prompt} <b className="text-lime">→ {q.options[d.answers![i]]}</b>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

function PlayerBox({ p, total, label, right }: { p: P; total: number; label: string; right?: boolean }) {
  if (!p)
    return (
      <div className={cn("flex flex-col items-center gap-2", right && "opacity-50")}>
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-line-strong text-2xl">?</div>
        <div className="text-sm font-bold">Waiting…</div>
      </div>
    );
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <Avatar emoji={p.avatar} color={p.avatarColor} size={64} />
      <div className="max-w-full truncate text-sm font-bold">{p.name}</div>
      <div className="text-xs text-muted">
        {label} · {p.arenaRating}
      </div>
      <motion.div key={p.score} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="font-mono text-2xl font-black">
        {p.score}
      </motion.div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-card-2">
        <motion.div className={cn("h-full rounded-full", right ? "bg-coral" : "bg-lime")} animate={{ width: `${(p.progress / total) * 100}%` }} />
      </div>
    </div>
  );
}
