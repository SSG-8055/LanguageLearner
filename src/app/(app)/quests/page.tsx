"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Gift, Lock, Flame } from "lucide-react";
import { useMe } from "@/components/me";
import { useCelebrate } from "@/components/celebrate";
import { useToast } from "@/components/toast";
import { QUESTS, STREAK_REWARDS, BADGES } from "@/lib/gamification";
import { api, cn } from "@/lib/client";

export default function QuestsPage() {
  const { me, refresh } = useMe();
  const celebrate = useCelebrate();
  const toast = useToast();
  const [busy, setBusy] = useState("");
  if (!me) return null;
  const u = me.user;
  const owned = new Set(me.badges.map((b) => b.badgeId));

  async function claimQuest(id: string) {
    setBusy(id);
    try {
      const r = await api<{ gems: number; chest: boolean }>("/api/quests/claim", { method: "POST", json: { questId: id } });
      celebrate({ kind: "gems", gems: r.gems, title: r.chest ? "All quests done: bonus chest!" : "Quest complete", emoji: r.chest ? "🎁" : "💎" });
      await refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }
  async function claimReward(id: string) {
    setBusy(id);
    try {
      const r = await api<{ gems: number; freezes: number }>("/api/rewards/claim", { method: "POST", json: { rewardId: id } });
      celebrate({ kind: "gems", gems: r.gems, title: r.freezes ? `Streak reward + ${r.freezes} freeze${r.freezes > 1 ? "s" : ""}` : "Streak reward", emoji: "🎁" });
      await refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }
  const allClaimed = QUESTS.every((q) => me.daily.claimed.includes(q.id));

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-8" style={{ background: "linear-gradient(135deg,#3a0d1a,#120712)" }}>
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-coral/40 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <motion.div animate={{ scale: [1, 1.08, 1], rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 1.4 }} className="text-8xl">
            🔥
          </motion.div>
          <div>
            <div className="font-display text-5xl font-black">{u.streak}</div>
            <div className="text-lg font-bold text-white/80">day streak</div>
            <div className="mt-2 text-sm text-white/60">
              Longest: {u.longestStreak} days · 🧊 {u.streakFreezes} streak freeze{u.streakFreezes === 1 ? "" : "s"} equipped
            </div>
          </div>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-black">Daily quests</h2>
          <span className="chip">{allClaimed ? "🎁 Chest claimed" : "Finish all 6 for a bonus chest (+50 💎)"}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {QUESTS.map((q) => {
            const v = Math.min(q.goal, me.daily[q.key] as number);
            const doneQ = v >= q.goal;
            const claimed = me.daily.claimed.includes(q.id);
            return (
              <div key={q.id} className={cn("card flex items-center gap-4 p-5", claimed && "opacity-60")}>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-card-2 text-3xl">{q.emoji}</span>
                <div className="flex-1">
                  <div className="font-bold">{q.title}</div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-card-2">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-lime to-cyan" initial={{ width: 0 }} animate={{ width: `${(v / q.goal) * 100}%` }} />
                  </div>
                  <div className="mt-1 font-mono text-xs text-muted">
                    {v}/{q.goal} · +{q.gems} 💎
                  </div>
                </div>
                {claimed ? (
                  <Check className="text-lime" />
                ) : (
                  <button disabled={!doneQ || busy === q.id} onClick={() => claimQuest(q.id)} className="btn btn-primary px-4 py-2 text-sm">
                    <Gift size={16} /> Claim
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-black">Streak rewards</h2>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
          {STREAK_REWARDS.map((r) => {
            const reached = u.longestStreak >= r.days;
            const claimed = me.claimedRewards.includes(r.id);
            return (
              <div key={r.id} className={cn("card relative w-44 shrink-0 p-5 text-center", reached && !claimed && "border-amber/60 shadow-[0_0_40px_-10px_var(--amber)]")}>
                <div className="text-5xl">{reached ? r.emoji : "🎁"}</div>
                <div className="mt-2 flex items-center justify-center gap-1 font-display text-2xl font-black">
                  <Flame size={18} className="text-coral" /> {r.days}
                </div>
                <div className="text-sm font-bold">{r.title}</div>
                <div className="mt-1 text-xs text-muted">
                  +{r.gems} 💎{r.freezes ? ` · +${r.freezes} 🧊` : ""}
                </div>
                {claimed ? (
                  <div className="mt-3 text-sm font-bold text-lime">Claimed ✓</div>
                ) : reached ? (
                  <button onClick={() => claimReward(r.id)} disabled={busy === r.id} className="btn btn-primary mt-3 w-full py-2 text-sm">
                    Open
                  </button>
                ) : (
                  <div className="mt-3 flex items-center justify-center gap-1 text-xs text-muted">
                    <Lock size={12} /> {r.days - u.longestStreak} days to go
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-black">Badges</h2>
          <span className="chip">
            {owned.size}/{BADGES.length} collected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BADGES.map((b) => {
            const has = owned.has(b.id);
            return (
              <motion.div key={b.id} whileHover={{ y: -4, rotate: has ? 2 : 0 }} className={cn("card p-4 text-center", !has && "opacity-50 grayscale")}>
                <div className={cn("mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-4xl", { bronze: "bg-[#cd7f32]/20", silver: "bg-white/10", gold: "bg-amber/20", legend: "bg-gradient-to-br from-iris/40 to-pink/40" }[b.tier])}>{b.emoji}</div>
                <div className="mt-2 text-sm font-bold">{b.name}</div>
                <div className="text-xs text-muted">{b.desc}</div>
                <div className="mt-1 font-mono text-[10px] uppercase text-muted">{b.tier}</div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
