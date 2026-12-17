"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Swords, Shuffle, UserPlus, Bot, DoorOpen, Plus, Users, Loader2 } from "lucide-react";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { api, cn } from "@/lib/client";
import { LANGUAGES, getLanguage } from "@/lib/languages";
import { arenaRank } from "@/lib/gamification";
import { DUEL_FORMATS } from "@/lib/arena-formats";

type Invite = { id: string; lang: string; format?: string; from: string; fromName: string; avatar: string };
type Recent = { id: string; lang: string; format?: string; isBot: boolean; won: boolean; draw: boolean; my: number; their: number; delta: number };
type RoomItem = { code: string; name: string; lang: string; format?: string; host: string; hostAvatar: string; players: number };

export default function ArenaPage() {
  const { me } = useMe();
  const router = useRouter();
  const toast = useToast();
  const [lang, setLang] = useState("");
  const [format, setFormat] = useState("classic");
  const [friend, setFriend] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [roomName, setRoomName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState("");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [rooms, setRooms] = useState<RoomItem[]>([]);

  useEffect(() => {
    if (me && !lang) setLang(me.user.activeLanguage ?? "es");
  }, [me, lang]);
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("challenge");
    if (c) setFriend(c);
  }, []);
  useEffect(() => {
    const load = () => {
      api<{ invites: Invite[]; recent: Recent[] }>("/api/duel").then((d) => {
        setInvites(d.invites);
        setRecent(d.recent);
      });
      api<{ rooms: RoomItem[] }>("/api/rooms").then((d) => setRooms(d.rooms));
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  async function duel(mode: "random" | "friend" | "bot") {
    setBusy(mode);
    try {
      const r = await api<{ id: string }>("/api/duel", { method: "POST", json: { lang, mode, username: friend, format } });
      router.push(`/arena/duel/${r.id}${mode === "random" ? "?random=1" : ""}`);
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy("");
    }
  }
  async function createRoom() {
    setBusy("room");
    try {
      const r = await api<{ code: string }>("/api/rooms", { method: "POST", json: { lang, name: roomName, isPublic, format } });
      router.push(`/arena/room/${r.code}`);
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy("");
    }
  }

  const rank = arenaRank(me?.user.arenaRating ?? 1000);
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-8" style={{ background: "linear-gradient(135deg,#2a0b33,#0b0918)" }}>
        <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-pink/40 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <motion.div animate={{ rotate: [0, -12, 12, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-7xl">
            ⚔️
          </motion.div>
          <div className="flex-1">
            <h1 className="font-display text-3xl font-black md:text-4xl">The Arena</h1>
            <p className="text-white/70">Duel 1v1 or battle in rooms of up to 12. Fast answers score more.</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur">
            <div className="text-3xl">{rank.emoji}</div>
            <div className="font-display text-2xl font-black">{me?.user.arenaRating ?? 1000}</div>
            <div className="text-xs font-bold text-white/70">
              {rank.name} · {me?.user.duelsWon ?? 0}W / {(me?.user.duelsPlayed ?? 0) - (me?.user.duelsWon ?? 0)}L
            </div>
          </div>
        </div>
      </div>

      {invites.length > 0 && (
        <div className="card border-amber/50 p-5">
          <div className="font-bold">⚡ Duel invites</div>
          <div className="mt-3 space-y-2">
            {invites.map((i) => (
              <div key={i.id} className="flex items-center gap-3 rounded-2xl bg-card-2 p-3">
                <span className="text-2xl">{i.avatar}</span>
                <div className="flex-1 text-sm">
                  <b>{i.fromName}</b> (@{i.from}) challenged you to {DUEL_FORMATS.find((f) => f.id === i.format)?.emoji} {DUEL_FORMATS.find((f) => f.id === i.format)?.name ?? "Classic"} in {getLanguage(i.lang)?.flag} {getLanguage(i.lang)?.name}
                </div>
                <button
                  className="btn btn-primary py-2 text-sm"
                  onClick={async () => {
                    try {
                      await api(`/api/duel/${i.id}`, { method: "POST", json: { action: "join" } });
                      router.push(`/arena/duel/${i.id}`);
                    } catch (e) {
                      toast((e as Error).message, "error");
                    }
                  }}
                >
                  Accept
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-muted">Battle language</span>
        <select className="input w-auto rounded-full py-2" value={lang} onChange={(e) => setLang(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.name}
            </option>
          ))}
        </select>
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-xl font-black">Pick your battle</h2>
            <p className="text-sm text-muted">{DUEL_FORMATS.length} duel types. Harder modes pay more XP.</p>
          </div>
        </div>
        <div className="no-scrollbar -mx-1 grid auto-cols-[minmax(200px,1fr)] grid-flow-col gap-3 overflow-x-auto px-1 pb-2 lg:grid-flow-row lg:grid-cols-4">
          {DUEL_FORMATS.map((f) => (
            <motion.button
              key={f.id}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setFormat(f.id)}
              className={cn(
                "relative overflow-hidden rounded-3xl border-2 p-4 text-left transition",
                format === f.id ? "border-lime bg-lime/10 shadow-[0_6px_0_var(--lime)]" : "border-line bg-card hover:bg-card-2",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{f.emoji}</span>
                <span className="rounded-full bg-card-2 px-2 py-0.5 font-mono text-[10px] font-bold text-muted">
                  {f.count}Q · {f.ms / 1000}s
                </span>
              </div>
              <div className="mt-2 font-display font-black">{f.name}</div>
              <p className="mt-1 text-xs leading-snug text-muted">{f.desc}</p>
              <div className="mt-2 text-xs font-bold text-lime">Win: +{f.xpWin} XP{f.mult > 1 ? ` · ${f.mult}x points` : ""}</div>
              {format === f.id && <span className="absolute right-3 top-3 h-2.5 w-2.5 animate-pulse rounded-full bg-lime" />}
            </motion.button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <ModeCard icon={<Shuffle />} color="lime" title="Quick match" text="Get matched with a random learner. If nobody shows up in 15s, Lingo Bot steps in.">
          <button onClick={() => duel("random")} disabled={!!busy} className="btn btn-primary w-full">
            {busy === "random" ? <Loader2 className="animate-spin" size={16} /> : <Swords size={16} />} Find opponent
          </button>
        </ModeCard>
        <ModeCard icon={<UserPlus />} color="pink" title="Challenge a friend" text="Send a duel to any username. They'll see it in their Arena.">
          <div className="flex gap-2">
            <input className="input py-2.5" placeholder="@username" value={friend} onChange={(e) => setFriend(e.target.value)} />
            <button onClick={() => duel("friend")} disabled={!friend || !!busy} className="btn btn-iris shrink-0 px-4">
              {busy === "friend" ? <Loader2 className="animate-spin" size={16} /> : "Send"}
            </button>
          </div>
        </ModeCard>
        <ModeCard icon={<Bot />} color="cyan" title="Practice vs Lingo Bot" text="Warm up against the bot. Still counts for XP and rating.">
          <button onClick={() => duel("bot")} disabled={!!busy} className="btn btn-ghost w-full">
            {busy === "bot" ? <Loader2 className="animate-spin" size={16} /> : <Bot size={16} />} Fight the bot
          </button>
        </ModeCard>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="card space-y-4 p-6">
          <div className="flex items-center gap-2 font-display text-xl font-black">
            <DoorOpen className="text-amber" /> Rooms
          </div>
          <div className="flex gap-2">
            <input className="input py-2.5 font-mono uppercase tracking-widest" maxLength={6} placeholder="JOIN CODE" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} />
            <button onClick={() => router.push(`/arena/room/${joinCode}`)} disabled={joinCode.length < 6} className="btn btn-primary shrink-0">
              Join
            </button>
          </div>
          <div className="border-t border-line pt-4">
            <div className="mb-2 text-sm font-bold">Host a new room</div>
            <input className="input py-2.5" placeholder="Room name (optional)" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="h-4 w-4 accent-[var(--lime)]" /> Show in public lobby
            </label>
            <button onClick={createRoom} disabled={!!busy} className="btn btn-iris mt-3 w-full">
              {busy === "room" ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />} Create {DUEL_FORMATS.find((f) => f.id === format)?.name} room
            </button>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 font-display text-xl font-black">
            <Users className="text-cyan" /> Open lobbies
          </div>
          <div className="mt-4 space-y-2">
            {rooms.length === 0 && <div className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">No open rooms right now. Host one and invite friends with the code!</div>}
            {rooms.map((r) => (
              <Link key={r.code} href={`/arena/room/${r.code}`} className="flex items-center gap-3 rounded-2xl bg-card-2 p-3 transition hover:bg-line">
                <span className="text-2xl">{getLanguage(r.lang)?.flag}</span>
                <div className="flex-1">
                  <div className="font-bold">{r.name}</div>
                  <div className="text-xs text-muted">
                    {DUEL_FORMATS.find((f) => f.id === r.format)?.emoji} {DUEL_FORMATS.find((f) => f.id === r.format)?.name ?? "Classic"} · {r.hostAvatar} @{r.host} · {r.players}/12 players
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-lime">{r.code}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="card p-6">
          <div className="font-display text-xl font-black">Recent duels</div>
          <div className="mt-4 space-y-2">
            {recent.map((d) => (
              <Link key={d.id} href={`/arena/duel/${d.id}`} className="flex items-center gap-3 rounded-2xl bg-card-2 p-3">
                <span className={cn("w-14 rounded-lg py-1 text-center text-xs font-black", d.draw ? "bg-line" : d.won ? "bg-lime text-lime-ink" : "bg-coral text-white")}>{d.draw ? "DRAW" : d.won ? "WIN" : "LOSS"}</span>
                <span className="text-xl">{getLanguage(d.lang)?.flag}</span>
                <span className="flex-1 text-sm">
                  {DUEL_FORMATS.find((f) => f.id === d.format)?.emoji ?? "⚔️"} {d.isBot ? "vs Lingo Bot" : "vs learner"}
                </span>
                <span className="font-mono text-sm">
                  {d.my} – {d.their}
                </span>
                <span className={cn("w-12 text-right font-mono text-xs font-bold", d.delta >= 0 ? "text-lime" : "text-coral")}>
                  {d.delta >= 0 ? "+" : ""}
                  {d.delta}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ModeCard({ icon, color, title, text, children }: { icon: React.ReactNode; color: string; title: string; text: string; children: React.ReactNode }) {
  const c = { lime: "bg-lime/15 text-lime", pink: "bg-pink/15 text-pink", cyan: "bg-cyan/15 text-cyan" }[color];
  return (
    <motion.div whileHover={{ y: -4 }} className="card flex flex-col p-6">
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", c)}>{icon}</div>
      <div className="mt-4 font-display text-lg font-black">{title}</div>
      <p className="mb-4 mt-1 flex-1 text-sm text-muted">{text}</p>
      {children}
    </motion.div>
  );
}
