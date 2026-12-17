"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Globe2, MapPin, Building2, GraduationCap, Languages, Users, Flag } from "lucide-react";
import { useMe } from "@/components/me";
import { Avatar } from "@/components/avatar";
import { api, cn } from "@/lib/client";
import { LANGUAGES, getLanguage } from "@/lib/languages";
import { arenaRank, leagueFor } from "@/lib/gamification";

type Row = { id: string; username: string; name: string; avatar: string; avatarColor: string; country: string; college: string; ownedItems: string[]; score: number; rank: number; streak: number; arenaRating: number };
type Board = { rows: Row[]; me: Row | null; value: string; needsValue?: boolean };

const SCOPES = [
  { id: "global", label: "Global", icon: Globe2 },
  { id: "country", label: "Country", icon: Flag },
  { id: "region", label: "State / region", icon: MapPin },
  { id: "city", label: "City", icon: Building2 },
  { id: "college", label: "College", icon: GraduationCap },
  { id: "language", label: "Language", icon: Languages },
  { id: "friends", label: "Friends", icon: Users },
] as const;

export default function LeaderboardPage() {
  const { me } = useMe();
  const [scope, setScope] = useState<string>("global");
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [metric, setMetric] = useState<"xp" | "arena" | "streak">("xp");
  const [lang, setLang] = useState<string>("");
  const [value, setValue] = useState("");
  const [data, setData] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (me && !lang) setLang(me.user.activeLanguage ?? "es");
  }, [me, lang]);

  useEffect(() => {
    if (!me) return;
    setLoading(true);
    const p = new URLSearchParams({ scope, period, metric, lang: lang || "es" });
    if (value) p.set("value", value);
    api<Board>(`/api/leaderboard?${p}`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [scope, period, metric, lang, value, me]);

  const defaultVal = me ? ({ country: me.user.country, region: me.user.region, city: me.user.city, college: me.user.college } as Record<string, string>)[scope] : "";
  const unit = metric === "arena" ? "rating" : metric === "streak" ? "days" : "XP";
  const top = data?.rows.slice(0, 3) ?? [];
  const rest = data?.rows.slice(3) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black">Leaderboards</h1>
          <p className="text-muted">Compete with your city, college, country, the whole world, or just your friends.</p>
        </div>
        <div className="flex gap-1 rounded-full border border-line bg-card-2 p-1 text-sm font-bold">
          {(["xp", "arena", "streak"] as const).map((m) => (
            <button key={m} onClick={() => setMetric(m)} className={cn("rounded-full px-4 py-1.5", metric === m ? "bg-lime text-lime-ink" : "text-muted")}>
              {m === "xp" ? "⚡ XP" : m === "arena" ? "⚔️ Arena" : "🔥 Streak"}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {SCOPES.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setScope(s.id);
              setValue("");
            }}
            className={cn("chip shrink-0 cursor-pointer px-4 py-2 text-sm", scope === s.id && "border-lime bg-lime/15 text-fg")}
          >
            <s.icon size={15} /> {s.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {metric === "xp" && (
          <div className="flex gap-1 rounded-full border border-line bg-card-2 p-1 text-sm font-bold">
            {(["week", "all"] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={cn("rounded-full px-4 py-1.5", period === p ? "bg-iris text-white" : "text-muted")}>
                {p === "week" ? "This week" : "All time"}
              </button>
            ))}
          </div>
        )}
        {scope === "language" && (
          <select className="input w-auto rounded-full py-2" value={lang} onChange={(e) => setLang(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>
        )}
        {["country", "region", "city", "college"].includes(scope) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setValue(((e.currentTarget.elements.namedItem("v") as HTMLInputElement).value || "").trim());
            }}
            className="flex gap-2"
          >
            <input name="v" key={scope} defaultValue={value || defaultVal} className="input w-56 rounded-full py-2" placeholder={`Enter a ${scope}`} />
            <button className="btn btn-ghost py-2">Show</button>
          </form>
        )}
      </div>

      {data?.needsValue ? (
        <div className="card p-10 text-center">
          <div className="text-5xl">📍</div>
          <p className="mt-3 font-bold">Add your {scope} in Settings to see this leaderboard.</p>
          <Link href="/settings" className="btn btn-primary mt-4">
            Open settings
          </Link>
        </div>
      ) : (
        <>
          {/* podium */}
          <div className="grid grid-cols-3 items-end gap-3 pt-6">
            {[1, 0, 2].map((idx) => {
              const r = top[idx];
              const h = [170, 130, 105][idx];
              const medal = ["🥇", "🥈", "🥉"][idx];
              return (
                <div key={idx} className="flex flex-col items-center">
                  {r ? (
                    <Link href={`/profile/${r.username}`} className="flex flex-col items-center">
                      {idx === 0 && <Crown className="mb-1 text-amber" style={{ animation: "float 3s ease-in-out infinite" }} />}
                      <Avatar emoji={r.avatar} color={r.avatarColor} size={idx === 0 ? 76 : 60} ring={r.ownedItems} />
                      <div className="mt-2 max-w-full truncate text-sm font-bold">{r.name}</div>
                      <div className="font-mono text-xs text-muted">
                        {r.score.toLocaleString()} {unit}
                      </div>
                    </Link>
                  ) : (
                    <div className="h-20 w-16 rounded-full border-2 border-dashed border-line" />
                  )}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: h }}
                    transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.1 * idx }}
                    className={cn("mt-3 flex w-full items-start justify-center rounded-t-2xl pt-3 text-3xl", idx === 0 ? "bg-gradient-to-b from-amber/50 to-amber/5" : idx === 1 ? "bg-gradient-to-b from-white/30 to-white/5" : "bg-gradient-to-b from-[#cd7f32]/50 to-[#cd7f32]/5")}
                  >
                    {medal}
                  </motion.div>
                </div>
              );
            })}
          </div>

          <div className="card overflow-hidden">
            <AnimatePresence initial={false}>
              {loading && !data ? (
                <div className="p-10 text-center text-muted">Loading…</div>
              ) : rest.length === 0 && top.length === 0 ? (
                <div className="p-10 text-center text-muted">Nobody here yet. Be the first! 🚀</div>
              ) : (
                rest.map((r, i) => <RowView key={r.id} r={r} i={i} unit={unit} metric={metric} mine={r.id === me?.user.id} />)
              )}
            </AnimatePresence>
          </div>
          {data?.me && data.me.rank > 3 && (
            <div className="sticky bottom-24 lg:bottom-4">
              <div className="card border-lime/50 bg-bg-2/95 shadow-2xl">
                <RowView r={data.me} i={0} unit={unit} metric={metric} mine />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function RowView({ r, i, unit, metric, mine }: { r: Row; i: number; unit: string; metric: string; mine?: boolean }) {
  const lg = leagueFor(r.score);
  const ar = arenaRank(r.arenaRating);
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.02, 0.3) }}>
      <Link href={`/profile/${r.username}`} className={cn("flex items-center gap-4 border-b border-line px-4 py-3 last:border-0 hover:bg-card-2", mine && "bg-lime/10")}>
        <span className="w-8 text-center font-mono font-black text-muted">{r.rank}</span>
        <Avatar emoji={r.avatar} color={r.avatarColor} size={42} ring={r.ownedItems} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold">
            {r.name} {mine && <span className="text-xs text-lime">(you)</span>}
          </div>
          <div className="truncate text-xs text-muted">
            @{r.username}
            {r.country ? ` · ${r.country}` : ""}
            {r.college ? ` · ${r.college}` : ""}
          </div>
        </div>
        <span className="hidden text-lg sm:inline" title={metric === "arena" ? ar.name : lg.name}>
          {metric === "arena" ? ar.emoji : lg.emoji}
        </span>
        <span className="font-mono font-black">
          {r.score.toLocaleString()} <span className="text-xs font-normal text-muted">{unit}</span>
        </span>
      </Link>
    </motion.div>
  );
}
