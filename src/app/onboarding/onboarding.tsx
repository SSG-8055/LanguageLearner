"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { LanguageGrid } from "@/components/language-grid";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar } from "@/components/avatar";
import { api, cn, confetti } from "@/lib/client";
import { NATIVE_OPTIONS, type Language } from "@/lib/languages";
import { COUNTRIES } from "@/lib/countries";
import { STAGES } from "@/lib/curriculum";
import { BASE_AVATARS, AVATAR_COLORS } from "@/lib/gamification";
import { speak } from "@/lib/speech";

const LEVELS = [
  { stage: 0, emoji: "🌱", title: "Total beginner", desc: "I'm new to this language" },
  { stage: 1, emoji: "🧭", title: "I know a few words", desc: "Start at A2 Explorer" },
  { stage: 2, emoji: "✈️", title: "I can hold a chat", desc: "Start at B1 Voyager" },
  { stage: 4, emoji: "🏛️", title: "I'm advanced", desc: "Start at C1 Strategist" },
];
const GOALS = [
  { xp: 20, label: "Casual", desc: "5 min / day", emoji: "🐢" },
  { xp: 50, label: "Regular", desc: "10 min / day", emoji: "🚶" },
  { xp: 100, label: "Serious", desc: "20 min / day", emoji: "🏃" },
  { xp: 200, label: "Insane", desc: "40 min / day", emoji: "🚀" },
];

export function Onboarding({ name, native, country: initialCountry }: { name: string; native: string; country?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<Language | null>(null);
  const [level, setLevel] = useState(0);
  const [goal, setGoal] = useState(50);
  const [avatar, setAvatar] = useState(BASE_AVATARS[0]);
  const [color, setColor] = useState<string>("violet");
  const [mother, setMother] = useState(native || "en");
  const [country, setCountry] = useState(initialCountry || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function finish() {
    if (!lang) return;
    setBusy(true);
    setErr("");
    try {
      await api("/api/languages", { method: "POST", json: { lang: lang.code, startStage: level } });
      await api("/api/me", { method: "PATCH", json: { dailyGoal: goal, avatar, avatarColor: color, nativeLanguage: mother, ...(country ? { country } : {}), onboarded: true } });
      confetti({ big: true });
      router.push("/learn");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const steps = ["Language", "Level", "Goal", "Avatar"];
  const canNext = step === 0 ? !!lang : true;

  return (
    <div className="relative min-h-dvh">
      <div className="aurora pointer-events-none fixed inset-0 -z-10" />
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Logo href="/" />
        <ThemeToggle />
      </header>
      <div className="mx-auto max-w-5xl px-5 pb-36">
        <div className="mb-8 flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={cn("h-1.5 rounded-full transition-colors", i <= step ? "bg-lime" : "bg-line")} />
              <div className={cn("mt-2 text-xs font-bold uppercase tracking-wider", i <= step ? "text-fg" : "text-muted")}>{s}</div>
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
            {step === 0 && (
              <>
                <h1 className="font-display text-3xl font-black md:text-4xl">Hey {name}! What do you want to learn? 👋</h1>
                <p className="mt-2 text-muted">You can add more languages later. Polyglots welcome.</p>
                <div className="mt-6">
                  <LanguageGrid
                    selected={lang?.code}
                    onPick={(l) => {
                      setLang(l);
                      speak(l.hello, l.speech);
                    }}
                  />
                </div>
              </>
            )}
            {step === 1 && lang && (
              <>
                <h1 className="font-display text-3xl font-black md:text-4xl">
                  How much {lang.name} do you know? {lang.flag}
                </h1>
                <p className="mt-2 text-muted">We'll unlock the right stage of your roadmap.</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {LEVELS.map((l) => (
                    <button key={l.stage} onClick={() => setLevel(l.stage)} className={cn("card flex items-center gap-4 p-5 text-left transition hover:-translate-y-1", level === l.stage && "border-lime ring-2 ring-lime/40")}>
                      <span className="text-4xl">{l.emoji}</span>
                      <span>
                        <span className="block font-display text-lg font-black">{l.title}</span>
                        <span className="text-sm text-muted">{l.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="card mt-6 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">Your roadmap</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STAGES.map((s) => (
                      <span key={s.code} className={cn("chip", s.index < level && "line-through opacity-50", s.index === level && "border-lime bg-lime/15")}>
                        {s.glyph} {s.code} {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <h1 className="font-display text-3xl font-black md:text-4xl">Pick a daily goal 🎯</h1>
                <p className="mt-2 text-muted">Hit it every day to grow your streak 🔥</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-4">
                  {GOALS.map((g) => (
                    <button key={g.xp} onClick={() => setGoal(g.xp)} className={cn("card p-5 text-center transition hover:-translate-y-1", goal === g.xp && "border-lime ring-2 ring-lime/40")}>
                      <div className="text-4xl">{g.emoji}</div>
                      <div className="mt-2 font-display font-black">{g.label}</div>
                      <div className="text-sm text-muted">{g.desc}</div>
                      <div className="mt-2 font-mono text-xs text-lime">{g.xp} XP</div>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <h1 className="font-display text-3xl font-black md:text-4xl">Choose your look ✨</h1>
                <p className="mt-2 text-muted">This is how rivals will see you on leaderboards and in duels.</p>
                <div className="mt-8 flex flex-col items-center gap-8 md:flex-row md:items-start">
                  <motion.div key={avatar + color} initial={{ scale: 0.8, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}>
                    <Avatar emoji={avatar} color={color} size={140} />
                  </motion.div>
                  <div className="flex-1 space-y-5">
                    <div className="grid grid-cols-6 gap-2">
                      {BASE_AVATARS.map((a) => (
                        <button key={a} onClick={() => setAvatar(a)} className={cn("flex aspect-square items-center justify-center rounded-2xl border border-line bg-card-2 text-3xl transition hover:scale-110", avatar === a && "border-lime bg-lime/15")}>
                          {a}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      {AVATAR_COLORS.map((c) => (
                        <button key={c} onClick={() => setColor(c)} className={cn("rounded-full p-1", color === c && "ring-2 ring-lime")}>
                          <Avatar emoji="" color={c} size={34} />
                        </button>
                      ))}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Your mother tongue</span>
                        <select className="input" value={mother} onChange={(e) => setMother(e.target.value)}>
                          {NATIVE_OPTIONS.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.flag} {l.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Country</span>
                        <select className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
                          <option value="">Choose…</option>
                          {COUNTRIES.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <p className="text-sm text-muted">Lingo understands your mother tongue, plus any mix. Meanings in lessons appear in it and in English.</p>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        {err && <p className="mt-4 text-sm font-semibold text-coral">{err}</p>}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4">
          <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
            <ArrowLeft size={16} /> Back
          </button>
          <div className="hidden text-sm text-muted sm:block">{lang ? `${lang.flag} ${lang.name}` : "Pick a language to continue"}</div>
          {step < 3 ? (
            <button className="btn btn-primary px-8" disabled={!canNext} onClick={() => setStep(step + 1)}>
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-primary px-8" disabled={busy} onClick={finish}>
              {busy ? <Loader2 className="animate-spin" size={16} /> : "Start learning"} <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
