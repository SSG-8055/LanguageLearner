"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Star, Play, Crown, Mic, Flame, Target, Trophy, ChevronRight, Swords, Dumbbell, BookOpen } from "lucide-react";
import { useMe } from "@/components/me";
import { getLanguage } from "@/lib/languages";
import { STAGES, ALL_LESSONS, TOTAL_LESSONS, proficiency, type Lesson } from "@/lib/curriculum";
import { QUESTS, leagueFor, levelFromXp } from "@/lib/gamification";
import { api, cn } from "@/lib/client";

type Done = Record<string, { stars: number; acc: number }>;

export default function LearnPage() {
  const { me } = useMe();
  const lang = me?.user.activeLanguage ?? null;
  const language = getLanguage(lang);
  const ul = me?.languages.find((l) => l.lang === lang);
  const [done, setDone] = useState<Done>({});
  const [stageIdx, setStageIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!lang) return;
    api<{ done: Done }>(`/api/progress?lang=${lang}`).then((r) => setDone(r.done)).catch(() => {});
  }, [lang]);

  const reach = Math.max(ul?.unlocked ?? 0, ul?.lessonsCompleted ?? 0);
  const current = useMemo(() => ALL_LESSONS.find((l) => l.globalIndex >= (ul?.unlocked ?? 0) && !done[l.id]) ?? ALL_LESSONS[Math.min(reach, TOTAL_LESSONS - 1)], [done, reach, ul]);
  const activeStage = stageIdx ?? current?.stage ?? 0;
  const stage = STAGES[activeStage];
  const prof = proficiency(ul?.lessonsCompleted ?? 0);

  if (!me) return <Skeleton />;
  if (!language)
    return (
      <div className="card p-10 text-center">
        <div className="text-5xl">🌍</div>
        <h1 className="mt-4 font-display text-2xl font-black">Pick your first language</h1>
        <Link href="/languages" className="btn btn-primary mt-6">
          Browse languages
        </Link>
      </div>
    );

  const unlockedFn = (l: Lesson) => l.globalIndex <= reach || !!done[l.id];
  const stageDone = stage.units.flatMap((u) => u.lessons).filter((l) => done[l.id]).length;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_330px]">
      <div className="min-w-0 space-y-6">
        {/* hero */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-8" style={{ background: "linear-gradient(135deg,#1a1240,#0b0918 60%)" }}>
          <div className={cn("absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-to-br opacity-40 blur-3xl", language.color)} />
          <div className="absolute right-6 top-4 text-[120px] leading-none opacity-20 sm:text-[160px]">{language.flag}</div>
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur">{prof.label}</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur">
                {ul?.lessonsCompleted ?? 0}/{TOTAL_LESSONS} lessons
              </span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-black sm:text-4xl">
              {language.name} <span className="text-white/50">{language.native !== language.name && language.native}</span>
            </h1>
            <p className="mt-2 max-w-lg text-white/70">{language.fact}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={`/lesson/${lang}/${current.id}`} className="btn btn-primary px-6 py-3.5">
                <Play size={18} fill="currentColor" /> {done[current.id] ? "Review lesson" : "Continue lesson"}
              </Link>
              <Link href="/voice" className="btn border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20">
                <Mic size={18} /> Talk to tutor
              </Link>
            </div>
            <div className="mt-6 h-2.5 max-w-md overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-lime via-cyan to-iris" initial={{ width: 0 }} animate={{ width: `${((ul?.lessonsCompleted ?? 0) / TOTAL_LESSONS) * 100}%` }} transition={{ duration: 1 }} />
            </div>
          </div>
        </motion.div>

        {/* stage selector */}
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {STAGES.map((s) => {
            const first = s.units[0].lessons[0];
            const locked = first.globalIndex > reach;
            return (
              <button
                key={s.code}
                onClick={() => setStageIdx(s.index)}
                className={cn("flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition", activeStage === s.index ? "border-lime bg-lime text-lime-ink" : "border-line bg-card hover:border-line-strong", locked && activeStage !== s.index && "opacity-50")}
              >
                <span className="text-lg">{locked ? "🔒" : s.glyph}</span>
                <span>{s.code}</span>
                <span className="hidden sm:inline">{s.name}</span>
              </button>
            );
          })}
        </div>

        <div className="card p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl" style={{ background: `${stage.color}22`, boxShadow: `inset 0 0 0 1px ${stage.color}66` }}>
              {stage.glyph}
            </span>
            <div className="flex-1">
              <div className="font-mono text-xs font-bold text-muted">
                STAGE {stage.index + 1} · {stage.code} · {stage.subtitle.toUpperCase()}
              </div>
              <div className="font-display text-2xl font-black">{stage.name}</div>
              <p className="text-sm text-muted">{stage.description}</p>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-black">{Math.round((stageDone / 32) * 100)}%</div>
              <div className="text-xs text-muted">{stageDone}/32 done</div>
            </div>
          </div>
        </div>

        {/* path */}
        <div className="space-y-10">
          {stage.units.map((u) => {
            const unitDone = u.lessons.filter((l) => done[l.id]).length;
            return (
              <section key={u.index}>
                <div className="sticky top-16 z-10 mb-6 flex items-center gap-3 rounded-2xl border border-line bg-bg-2/90 p-4 backdrop-blur-xl">
                  <span className="text-3xl">{u.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-muted">
                      Unit {u.index + 1} · {stage.code}
                    </div>
                    <div className="font-display text-lg font-black">{u.title}</div>
                  </div>
                  <div className="flex gap-1">
                    {u.lessons.map((l) => (
                      <span key={l.id} className={cn("h-2 w-5 rounded-full", done[l.id] ? "bg-lime" : "bg-line")} />
                    ))}
                  </div>
                  <span className="hidden font-mono text-xs text-muted sm:inline">{unitDone}/4</span>
                </div>
                <div className="relative mx-auto flex max-w-sm flex-col items-center gap-5">
                  {u.lessons.map((l, i) => {
                    const offset = [0, 70, -70, 0][i] * (u.index % 2 ? -1 : 1);
                    const isDone = !!done[l.id];
                    const isCurrent = l.id === current.id;
                    const unlocked = unlockedFn(l);
                    return (
                      <motion.div key={l.id} initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} style={{ x: offset }} className="relative">
                        {isCurrent && (
                          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-line bg-bg-2 px-3 py-1.5 text-xs font-black text-lime shadow-xl">
                            START
                            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-line bg-bg-2" />
                          </motion.div>
                        )}
                        <LessonNode lesson={l} lang={lang!} done={isDone} stars={done[l.id]?.stars ?? 0} current={isCurrent} unlocked={unlocked} color={stage.color} />
                      </motion.div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <SidePanel />
    </div>
  );
}

const KIND_ICON = { learn: BookOpen, practice: Dumbbell, speak: Mic, boss: Crown };

function LessonNode({ lesson, lang, done, stars, current, unlocked, color }: { lesson: Lesson; lang: string; done: boolean; stars: number; current: boolean; unlocked: boolean; color: string }) {
  const Icon = KIND_ICON[lesson.kind];
  const boss = lesson.kind === "boss";
  const size = boss ? 92 : 76;
  const inner = (
    <div className="group flex flex-col items-center">
      <div
        className={cn("relative flex items-center justify-center rounded-full transition-transform", unlocked ? "group-hover:scale-105 group-active:scale-95" : "")}
        style={{
          width: size,
          height: size,
          background: done ? `linear-gradient(145deg, ${color === "#ffffff" ? "#e9e6ff" : color}, color-mix(in oklab, ${color === "#ffffff" ? "#8b6dff" : color} 55%, black))` : current ? "linear-gradient(145deg,#c6ff3d,#7fbf00)" : "var(--card-2)",
          boxShadow: unlocked ? `0 7px 0 ${done ? "color-mix(in oklab, " + (color === "#ffffff" ? "#8b6dff" : color) + " 45%, black)" : current ? "#4d7a00" : "var(--line-strong)"}` : "0 6px 0 var(--line)",
          border: unlocked ? "none" : "2px dashed var(--line-strong)",
        }}
      >
        {current && <span className="pulse-ring absolute inset-0 rounded-full text-lime" />}
        {unlocked ? <Icon size={boss ? 36 : 30} className={done || current ? "text-[#0b0918]" : "text-muted"} /> : <Lock size={26} className="text-muted" />}
      </div>
      <div className="mt-3 flex h-4 gap-0.5">
        {done && [1, 2, 3].map((s) => <Star key={s} size={14} className={s <= stars ? "fill-amber text-amber" : "text-line-strong"} />)}
      </div>
      <div className={cn("mt-1 max-w-[150px] text-center text-xs font-bold", unlocked ? "text-fg" : "text-muted")}>{lesson.title.split(":")[0]}</div>
    </div>
  );
  return unlocked ? <Link href={`/lesson/${lang}/${lesson.id}`}>{inner}</Link> : <div title="Finish earlier lessons to unlock">{inner}</div>;
}

function SidePanel() {
  const { me } = useMe();
  if (!me) return null;
  const u = me.user;
  const goalPct = Math.min(1, me.daily.xp / u.dailyGoal);
  const league = leagueFor(u.xp);
  const lvl = levelFromXp(u.xp);
  const days = weekDays(u.lastActiveDate, u.streak);
  return (
    <aside className="space-y-4">
      {/* daily goal */}
      <div className="card flex items-center gap-4 p-5">
        <Ring pct={goalPct} />
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-muted">Daily goal</div>
          <div className="font-display text-xl font-black">
            {me.daily.xp}/{u.dailyGoal} XP
          </div>
          <div className="text-sm text-muted">{goalPct >= 1 ? "Goal smashed! 🎉" : `${u.dailyGoal - me.daily.xp} XP to go`}</div>
        </div>
      </div>
      {/* streak */}
      <Link href="/quests" className="card block p-5 transition hover:-translate-y-0.5">
        <div className="flex items-center gap-3">
          <Flame size={34} className={u.streak ? "text-coral" : "text-muted"} style={u.streak ? { animation: "flicker 1.2s infinite" } : undefined} />
          <div>
            <div className="font-display text-2xl font-black">{u.streak} day streak</div>
            <div className="text-sm text-muted">
              Best {u.longestStreak} · 🧊 {u.streakFreezes} freeze{u.streakFreezes === 1 ? "" : "s"}
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
          {days.map((d) => (
            <div key={d.label + d.date}>
              <div className="text-[10px] font-bold text-muted">{d.label}</div>
              <div className={cn("mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm", d.active ? "bg-coral text-white" : d.today ? "border-2 border-dashed border-coral/60" : "bg-card-2")}>{d.active ? "🔥" : ""}</div>
            </div>
          ))}
        </div>
      </Link>
      {/* quests */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Target size={18} className="text-lime" /> Daily quests
          </div>
          <Link href="/quests" className="text-xs font-bold text-lime">
            View all
          </Link>
        </div>
        <div className="space-y-3">
          {QUESTS.slice(0, 3).map((q) => {
            const v = Math.min(q.goal, me.daily[q.key] as number);
            return (
              <div key={q.id}>
                <div className="flex justify-between text-sm">
                  <span>
                    {q.emoji} {q.title}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {v}/{q.goal}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-card-2">
                  <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${(v / q.goal) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* league + level */}
      <Link href="/leaderboard" className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
        <span className="text-4xl">{league.emoji}</span>
        <div className="flex-1">
          <div className="font-display font-black">{league.name} League</div>
          <div className="text-sm text-muted">
            Level {lvl.level} · {u.xp.toLocaleString()} XP
          </div>
        </div>
        <Trophy size={18} className="text-amber" />
      </Link>
      <Link href="/arena" className="card group flex items-center gap-4 overflow-hidden p-5">
        <Swords size={30} className="text-pink transition group-hover:rotate-12" />
        <div className="flex-1">
          <div className="font-display font-black">Duel someone</div>
          <div className="text-sm text-muted">Rating {u.arenaRating} · {u.duelsWon} wins</div>
        </div>
        <ChevronRight size={18} />
      </Link>
    </aside>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
      <circle cx="38" cy="38" r={r} fill="none" stroke="var(--line)" strokeWidth="9" />
      <motion.circle cx="38" cy="38" r={r} fill="none" stroke="var(--lime)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 1 }} />
    </svg>
  );
}

function weekDays(last: string | null, streak: number) {
  const today = new Date();
  const out: { label: string; date: string; active: boolean; today: boolean }[] = [];
  const lastD = last ? new Date(last + "T12:00:00") : null;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toLocaleDateString("en-CA");
    let active = false;
    if (lastD && streak > 0) {
      const diff = Math.round((lastD.getTime() - new Date(iso + "T12:00:00").getTime()) / 86400000);
      active = diff >= 0 && diff < streak;
    }
    out.push({ label: d.toLocaleDateString("en", { weekday: "narrow" }), date: iso, active, today: i === 0 });
  }
  return out;
}

function Skeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card h-40 animate-pulse" />
      ))}
    </div>
  );
}
