"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Zap, Swords, Trophy, MapPin, GraduationCap, Calendar, Settings, UserPlus, UserCheck, Share2, Mic, Target } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { api, cn } from "@/lib/client";
import { getLanguage } from "@/lib/languages";
import { BADGES, BADGE_MAP, BANNER_MAP, arenaRank, leagueFor, levelFromXp } from "@/lib/gamification";
import { TOTAL_LESSONS, proficiency } from "@/lib/curriculum";

type Profile = {
  user: {
    id: string;
    username: string;
    name: string;
    avatar: string;
    avatarColor: string;
    bio: string;
    country: string;
    region: string;
    city: string;
    college: string;
    nativeLanguage: string;
    xp: number;
    gems: number;
    streak: number;
    longestStreak: number;
    arenaRating: number;
    duelsPlayed: number;
    duelsWon: number;
    roomsWon: number;
    voiceTurns: number;
    perfectLessons: number;
    title: string;
    banner?: string;
    ownedItems: string[];
    createdAt: string;
  };
  languages: { lang: string; xp: number; lessonsCompleted: number }[];
  badges: { badgeId: string; earnedAt: string }[];
  followers: number;
  following: number;
  globalRank: number;
  isMe: boolean;
  isFollowing: boolean;
  duels: { id: string; lang: string; won: boolean; draw: boolean; my: number; their: number; opp?: { username: string; name: string; avatar: string } }[];
};

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const { refresh } = useMe();
  const toast = useToast();
  const [p, setP] = useState<Profile | null>(null);
  const [err, setErr] = useState("");
  const load = () => api<Profile>(`/api/users/${username}`).then(setP).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  if (err) return <div className="card p-10 text-center font-bold">{err}</div>;
  if (!p) return <div className="card h-80 animate-pulse" />;
  const u = p.user;
  const lvl = levelFromXp(u.xp);
  const league = leagueFor(u.xp);
  const rank = arenaRank(u.arenaRating);
  const owned = new Set(p.badges.map((b) => b.badgeId));
  const native = getLanguage(u.nativeLanguage);

  async function follow() {
    try {
      await api("/api/follow", { method: "POST", json: { username: u.username, follow: !p!.isFollowing } });
      await load();
      refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }

  return (
    <div className="space-y-6">
      {/* passport header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[2rem] border border-line">
        <div className="relative h-36 overflow-hidden sm:h-44" style={{ background: (BANNER_MAP[u.banner ?? "aurora"] ?? BANNER_MAP.aurora).bg }}>
          <div className="h-full w-full opacity-25 [background-image:radial-gradient(rgba(0,0,0,.4)_1px,transparent_1px)] [background-size:14px_14px]" />
          <motion.div initial={{ x: "-120%" }} animate={{ x: "220%" }} transition={{ duration: 2.4, delay: 0.4, ease: "easeInOut" }} className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-white/25 blur-md" />
          <span className="absolute bottom-3 right-4 text-4xl drop-shadow-lg">{(BANNER_MAP[u.banner ?? "aurora"] ?? BANNER_MAP.aurora).emoji}</span>
        </div>
        <div className="bg-card px-6 pb-6">
          <div className="-mt-14 flex flex-wrap items-end gap-4">
            <div className="rounded-full border-4 border-bg">
              <Avatar emoji={u.avatar} color={u.avatarColor} size={112} ring={u.ownedItems} />
            </div>
            <div className="flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-black sm:text-3xl">{u.name}</h1>
                <span className="chip border-iris/40 bg-iris/15">✨ {u.title}</span>
              </div>
              <div className="text-sm text-muted">
                @{u.username} · {p.followers} followers · {p.following} following
              </div>
            </div>
            <div className="flex gap-2 pb-1">
              {p.isMe ? (
                <Link href="/settings" className="btn btn-ghost py-2 text-sm">
                  <Settings size={16} /> Edit profile
                </Link>
              ) : (
                <>
                  <button onClick={follow} className={cn("btn py-2 text-sm", p.isFollowing ? "btn-ghost" : "btn-primary")}>
                    {p.isFollowing ? <UserCheck size={16} /> : <UserPlus size={16} />} {p.isFollowing ? "Following" : "Follow"}
                  </button>
                  <Link href={`/arena?challenge=${u.username}`} className="btn btn-iris py-2 text-sm">
                    <Swords size={16} /> Duel
                  </Link>
                </>
              )}
              <button
                onClick={() => {
                  navigator.clipboard.writeText(location.href);
                  toast("Profile link copied", "success");
                }}
                className="btn btn-ghost px-3 py-2"
                aria-label="Share profile"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>
          {u.bio && <p className="mt-4 max-w-2xl">{u.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted">
            {(u.city || u.region || u.country) && (
              <span className="chip">
                <MapPin size={13} /> {[u.city, u.region, u.country].filter(Boolean).join(", ")}
              </span>
            )}
            {u.college && (
              <span className="chip">
                <GraduationCap size={13} /> {u.college}
              </span>
            )}
            {native && (
              <span className="chip">
                {native.flag} Speaks {native.name}
              </span>
            )}
            <span className="chip">
              <Calendar size={13} /> Joined {new Date(u.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
            </span>
          </div>
        </div>
      </motion.div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { icon: <Flame className="text-coral" />, v: u.streak, l: "Day streak", s: `Best ${u.longestStreak}` },
          { icon: <Zap className="text-amber" />, v: u.xp.toLocaleString(), l: "Total XP", s: `Level ${lvl.level}` },
          { icon: <span className="text-2xl">{league.emoji}</span>, v: league.name, l: "League", s: `#${p.globalRank} worldwide` },
          { icon: <span className="text-2xl">{rank.emoji}</span>, v: u.arenaRating, l: "Arena rating", s: `${rank.name} · ${u.duelsWon}W` },
          { icon: <Swords className="text-pink" />, v: `${u.duelsWon}/${u.duelsPlayed}`, l: "Duels won", s: `${u.roomsWon} rooms won` },
          { icon: <Target className="text-lime" />, v: u.perfectLessons, l: "Perfect lessons", s: "100% accuracy" },
          { icon: <Mic className="text-cyan" />, v: u.voiceTurns, l: "Voice chats", s: "with the tutor" },
          { icon: <Trophy className="text-amber" />, v: `${owned.size}/${BADGES.length}`, l: "Badges", s: "collected" },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-4">
            <div className="flex h-8 items-center">{s.icon}</div>
            <div className="mt-2 font-display text-2xl font-black">{s.v}</div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">{s.l}</div>
            <div className="text-xs text-muted">{s.s}</div>
          </motion.div>
        ))}
      </div>

      {/* languages = passport stamps */}
      <section className="card p-6">
        <h2 className="font-display text-xl font-black">Languages learnt</h2>
        {p.languages.length === 0 ? (
          <p className="mt-3 text-muted">No languages yet.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.languages.map((l, i) => {
              const lg = getLanguage(l.lang);
              const pr = proficiency(l.lessonsCompleted);
              return (
                <motion.div key={l.lang} initial={{ rotate: i % 2 ? 3 : -3, opacity: 0 }} animate={{ rotate: i % 2 ? 1 : -1, opacity: 1 }} whileHover={{ rotate: 0, scale: 1.02 }} className="relative rounded-2xl border-2 border-dashed border-line-strong p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{lg?.flag}</span>
                    <div className="flex-1">
                      <div className="font-display font-black">{lg?.name}</div>
                      <div className="font-mono text-xs text-muted">{l.xp.toLocaleString()} XP</div>
                    </div>
                    <span className="rounded-lg border-2 border-lime px-2 py-1 font-mono text-sm font-black text-lime" style={{ transform: "rotate(-8deg)" }}>
                      {pr.code}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-card-2">
                    <div className="h-full rounded-full bg-gradient-to-r from-lime to-iris" style={{ width: `${(l.lessonsCompleted / TOTAL_LESSONS) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {pr.label} · {l.lessonsCompleted}/{TOTAL_LESSONS} lessons
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <h2 className="font-display text-xl font-black">Badges</h2>
          <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6">
            {BADGES.map((b) => {
              const has = owned.has(b.id);
              return (
                <div key={b.id} title={`${b.name}: ${b.desc}`} className={cn("flex aspect-square items-center justify-center rounded-2xl border border-line bg-card-2 text-3xl transition hover:scale-110", !has && "opacity-25 grayscale")}>
                  {b.emoji}
                </div>
              );
            })}
          </div>
          {p.badges.length > 0 && (
            <div className="mt-4 text-sm text-muted">
              Latest: {BADGE_MAP[p.badges[0].badgeId]?.emoji} <b className="text-fg">{BADGE_MAP[p.badges[0].badgeId]?.name}</b>
            </div>
          )}
        </section>
        <section className="card p-6">
          <h2 className="font-display text-xl font-black">Duel history</h2>
          <div className="mt-4 space-y-2">
            {p.duels.length === 0 && <p className="text-sm text-muted">No duels yet.</p>}
            {p.duels.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-xl bg-card-2 p-2.5 text-sm">
                <span className={cn("w-12 rounded-md py-0.5 text-center text-[10px] font-black", d.draw ? "bg-line" : d.won ? "bg-lime text-lime-ink" : "bg-coral text-white")}>{d.draw ? "DRAW" : d.won ? "WIN" : "LOSS"}</span>
                <span>{getLanguage(d.lang)?.flag}</span>
                <span className="flex-1 truncate">
                  vs {d.opp?.avatar} {d.opp?.name ?? "someone"}
                </span>
                <span className="font-mono">
                  {d.my}–{d.their}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
