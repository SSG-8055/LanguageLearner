"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, Volume2, Mic, Sparkles, Check, Flame, Zap, Target, Clock, Loader2, MessageCircle, Snail, Square, Star } from "lucide-react";
import { api, cn, confetti, sfx } from "@/lib/client";
import { getLanguage } from "@/lib/languages";
import { normalize, similarity, type Exercise, type Lesson } from "@/lib/curriculum";
import { listen, speak, stopSpeaking, type Listener } from "@/lib/speech";
import { useMe } from "@/components/me";
import { useCelebrate, type Celebration } from "@/components/celebrate";
import { TutorChat, VoiceOrb, VoiceTranscript, useListenLang, useVoiceConversation } from "@/components/tutor";
import { useToast } from "@/components/toast";

type LessonData = { lesson: Lesson; stage: { code: string; name: string; color: string }; unit: { title: string; emoji: string }; exercises: Exercise[]; source: string };
type Result = { xp: number; boosted: boolean; stars: number; gems: number; streak: number; streakExtended: boolean; frozeDays: number; levelUp: number | null; newBadges: string[] };

export default function LessonPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const { me, refresh } = useMe();
  const celebrate = useCelebrate();
  const language = getLanguage(lang);
  const [data, setData] = useState<LessonData | null>(null);
  const [error, setError] = useState("");
  const [queue, setQueue] = useState<Exercise[]>([]);
  const [pos, setPos] = useState(0);
  const [status, setStatus] = useState<"answering" | "correct" | "wrong">("answering");
  const [answerText, setAnswerText] = useState("");
  const [scored, setScored] = useState(0);
  const [firstTryRight, setFirstTryRight] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [tutor, setTutor] = useState(false);
  const [started] = useState(() => Date.now());
  const missed = useRef(new Set<number>());
  const checkRef = useRef<(() => boolean | null) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api<LessonData>(`/api/lesson?lang=${lang}&id=${id}`)
      .then((d) => {
        setData(d);
        setQueue(d.exercises);
      })
      .catch((e) => setError(e.message));
    return () => stopSpeaking();
  }, [lang, id]);

  const total = data?.exercises.length ?? 1;
  const ex = queue[pos];
  const progress = Math.min(1, (result ? total : Math.min(pos, total)) / total);
  const speech = language?.speech ?? "en-US";

  function check() {
    const ok = checkRef.current?.();
    if (ok === null || ok === undefined) return;
    grade(ok);
  }

  function grade(ok: boolean, shown?: string) {
    const isReview = pos >= total;
    if (!isReview && ex.kind !== "intro") setScored((s) => s + 1);
    if (ok) {
      sfx.correct();
      if (!isReview && ex.kind !== "intro" && !missed.current.has(pos)) setFirstTryRight((s) => s + 1);
      setCombo((c) => {
        const n = c + 1;
        setBestCombo((b) => Math.max(b, n));
        return n;
      });
      setStatus("correct");
    } else {
      sfx.wrong();
      setCombo(0);
      missed.current.add(pos);
      setStatus("wrong");
      setAnswerText(shown ?? correctText(ex));
      // re-queue the missed exercise at the end for spaced review
      setQueue((q) => [...q, ex]);
    }
  }

  async function next() {
    setStatus("answering");
    setAnswerText("");
    setReady(false);
    if (pos + 1 < queue.length) {
      setPos(pos + 1);
      return;
    }
    // finished
    const accuracy = scored ? Math.round((firstTryRight / scored) * 100) : 100;
    try {
      const r = await api<Result>("/api/lesson/complete", { method: "POST", json: { lang, lessonId: id, accuracy, combo: bestCombo } });
      setResult(r);
      sfx.win();
      confetti({ big: accuracy >= 100 });
      await refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }

  function finishAndCelebrate() {
    if (result) {
      const c: Celebration[] = [];
      if (result.streakExtended) c.push({ kind: "streak", streak: result.streak });
      if (result.levelUp) c.push({ kind: "level", level: result.levelUp });
      result.newBadges.forEach((b) => c.push({ kind: "badge", id: b }));
      if (c.length) celebrate(c);
    }
    router.push("/learn");
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || result || tutor) return;
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (status === "answering" && ex?.kind !== "intro" && ready) check();
      else if (status !== "answering" || ex?.kind === "intro") next();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  if (error)
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="text-5xl">🔒</div>
        <p className="max-w-sm font-bold">{error}</p>
        <Link href="/learn" className="btn btn-primary">
          Back to my path
        </Link>
      </div>
    );
  if (!data || !ex && !result)
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }} className="h-14 w-14 rounded-full border-4 border-line border-t-lime" />
        <p className="text-sm text-muted">Preparing your lesson…</p>
      </div>
    );

  if (result) {
    const accuracy = scored ? Math.round((firstTryRight / scored) * 100) : 100;
    const secs = Math.round((Date.now() - started) / 1000);
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden p-6">
        <div className="aurora pointer-events-none absolute inset-0" />
        <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="relative text-8xl">
          {accuracy >= 100 ? "🏆" : accuracy >= 80 ? "🎉" : "💪"}
        </motion.div>
        <h1 className="relative mt-4 text-center font-display text-3xl font-black md:text-4xl">{accuracy >= 100 ? "Flawless!" : accuracy >= 80 ? "Lesson complete!" : "Done! Practice makes perfect."}</h1>
        <div className="relative mt-3 flex gap-1">
          {[1, 2, 3].map((s) => (
            <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + s * 0.15, type: "spring" }}>
              <Star size={40} className={s <= result.stars ? "fill-amber text-amber drop-shadow-[0_0_12px_rgba(255,176,0,.6)]" : "text-line-strong"} />
            </motion.span>
          ))}
        </div>
        <div className="relative mt-8 grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: <Zap className="text-amber" />, v: `+${result.xp}`, l: result.boosted ? "XP (2x!)" : "XP" },
            { icon: <Target className="text-lime" />, v: `${accuracy}%`, l: "Accuracy" },
            { icon: <Flame className="text-coral" />, v: bestCombo, l: "Best combo" },
            { icon: <Clock className="text-cyan" />, v: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, l: "Time" },
          ].map((s, i) => (
            <motion.div key={s.l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }} className="card p-4 text-center">
              <div className="flex justify-center">{s.icon}</div>
              <div className="mt-1 font-display text-2xl font-black">{s.v}</div>
              <div className="text-xs font-bold uppercase text-muted">{s.l}</div>
            </motion.div>
          ))}
        </div>
        {result.gems > 0 && <div className="relative mt-4 chip border-cyan/40 bg-cyan/10">💎 +{result.gems} gems for clearing a checkpoint</div>}
        {result.frozeDays > 0 && <div className="relative mt-2 chip">🧊 A streak freeze saved your streak</div>}
        <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
          <button onClick={finishAndCelebrate} className="btn btn-primary px-10 py-4 text-base">
            Continue
          </button>
          <Link href="/voice" className="btn btn-ghost">
            <Mic size={16} /> Practise by talking
          </Link>
        </div>
      </div>
    );
  }

  const isIntro = ex.kind === "intro";
  return (
    <div className="flex min-h-dvh flex-col">
      {/* top bar */}
      <div className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-5">
        <Link href="/learn" className="rounded-full p-2 text-muted hover:bg-card-2 hover:text-fg" aria-label="Quit lesson">
          <X size={24} />
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-card-2">
          <motion.div className="relative h-full rounded-full bg-gradient-to-r from-lime to-cyan" animate={{ width: `${progress * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }}>
            <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/40" />
          </motion.div>
        </div>
        <AnimatePresence>
          {combo >= 2 && (
            <motion.span key={combo} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-1 font-mono font-black text-coral">
              <Flame size={18} /> {combo}
            </motion.span>
          )}
        </AnimatePresence>
        <button onClick={() => setTutor(true)} className="flex items-center gap-2 rounded-full border border-line bg-card-2 px-3 py-1.5 text-sm font-bold hover:border-lime/50">
          <Sparkles size={16} className="text-lime" /> <span className="hidden sm:inline">Tutor</span>
        </button>
      </div>
      <div className="mx-auto mt-1 w-full max-w-3xl px-4 text-xs font-bold text-muted">
        {data.unit.emoji} {data.stage.code} · {data.lesson.title}
        {pos >= total && <span className="ml-2 text-coral">· Review your mistakes</span>}
      </div>

      {/* exercise */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div key={pos} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="flex-1">
            <ExerciseView ex={ex} speech={speech} rtl={!!language?.rtl} status={status} checkRef={checkRef} setReady={setReady} grade={grade} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* footer */}
      <div className={cn("border-t-2 transition-colors", status === "correct" ? "border-lime/40 bg-lime/10" : status === "wrong" ? "border-coral/40 bg-coral/10" : "border-line")}>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-[3rem]">
            {status === "correct" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-lime-ink">
                  <Check size={26} strokeWidth={3} />
                </span>
                <div>
                  <div className="font-display text-xl font-black text-lime">{["Nailed it!", "Excellent!", "Perfect!", "You're on fire!", "Brilliant!"][pos % 5]}</div>
                  {combo >= 3 && <div className="text-sm font-bold text-coral">🔥 {combo} in a row!</div>}
                </div>
              </motion.div>
            )}
            {status === "wrong" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coral text-white">
                  <X size={26} strokeWidth={3} />
                </span>
                <div>
                  <div className="font-display text-xl font-black text-coral">Not quite</div>
                  <div className="text-sm">
                    Correct answer: <b><Dual text={answerText} /></b>
                  </div>
                  <button onClick={() => setTutor(true)} className="mt-1 flex items-center gap-1 text-xs font-bold text-iris hover:underline">
                    <MessageCircle size={12} /> Ask the tutor why
                  </button>
                </div>
              </motion.div>
            )}
          </div>
          {isIntro ? (
            <button className="btn btn-primary px-10 py-4 text-base" onClick={next}>
              Got it
            </button>
          ) : status === "answering" ? (
            <div className="flex gap-2">
              {ex.kind === "speak" && (
                <button className="btn btn-ghost" onClick={() => grade(true)}>
                  Can't speak now
                </button>
              )}
              <button className="btn btn-primary px-10 py-4 text-base" disabled={!ready} onClick={check}>
                Check
              </button>
            </div>
          ) : (
            <button className={cn("btn px-10 py-4 text-base", status === "correct" ? "btn-primary" : "bg-coral text-white")} onClick={next}>
              Continue
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>{tutor && <LessonTutor topic={`${data.lesson.title} (${data.stage.code})`} exercise={ex} onClose={() => setTutor(false)} />}</AnimatePresence>
      {me && null}
    </div>
  );
}

function correctText(ex: Exercise) {
  switch (ex.kind) {
    case "mcq":
    case "listen":
    case "fill":
      return ex.options[ex.answer];
    case "build":
      return ex.answer.join(ex.joiner);
    case "type":
      return ex.answer;
    case "speak":
      return ex.text;
    default:
      return "";
  }
}

function SpeakBtn({ text, speech, big }: { text: string; speech: string; big?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <div className="flex gap-2">
      <button
        onClick={async () => {
          setOn(true);
          await speak(text, speech);
          setOn(false);
        }}
        className={cn("flex items-center justify-center rounded-2xl bg-iris text-white shadow-[0_5px_0_#3b2a9e] transition active:translate-y-1 active:shadow-none", big ? "h-24 w-24" : "h-12 w-12", on && "animate-pulse")}
        aria-label="Play audio"
      >
        <Volume2 size={big ? 40 : 22} />
      </button>
      <button onClick={() => speak(text, speech, { rate: 0.6 })} className={cn("flex items-center justify-center rounded-2xl bg-card-2 text-fg", big ? "h-16 w-16 self-end" : "h-12 w-12")} aria-label="Play slowly">
        <Snail size={big ? 26 : 20} />
      </button>
    </div>
  );
}

/** Shows "mother tongue\nEnglish" as two lines: the mother tongue first, English underneath. */
function Dual({ text, className }: { text: string; className?: string }) {
  const [main, ...rest] = String(text ?? "").split("\n");
  return (
    <span className={cn("inline-flex flex-col", className)}>
      <span>{main}</span>
      {rest.length > 0 && <span className="mt-0.5 text-[0.72em] font-medium opacity-70">🇬🇧 {rest.join(" ")}</span>}
    </span>
  );
}

function Options({ options, answer, status, pick, picked, rtl, speech }: { options: string[]; answer: number; status: string; pick: (i: number) => void; picked: number | null; rtl?: boolean; speech?: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o, i) => {
        const showRight = status !== "answering" && i === answer;
        const showWrong = status === "wrong" && i === picked && i !== answer;
        return (
          <motion.button
            key={i}
            whileTap={{ scale: 0.97 }}
            disabled={status !== "answering"}
            onClick={() => {
              sfx.tap();
              pick(i);
              if (speech) speak(o, speech);
            }}
            className={cn(
              "flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-lg font-semibold transition",
              picked === i && status === "answering" ? "border-iris bg-iris/15 shadow-[0_4px_0_var(--iris)]" : "border-line bg-card shadow-[0_4px_0_var(--line)] hover:bg-card-2",
              showRight && "border-lime bg-lime/15 shadow-[0_4px_0_var(--lime)]",
              showWrong && "shake border-coral bg-coral/15",
            )}
            dir={rtl ? "auto" : undefined}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line font-mono text-xs text-muted">{i + 1}</span>
            <Dual text={o} />
          </motion.button>
        );
      })}
    </div>
  );
}

function ExerciseView({
  ex,
  speech,
  rtl,
  status,
  checkRef,
  setReady,
  grade,
}: {
  ex: Exercise;
  speech: string;
  rtl: boolean;
  status: string;
  checkRef: React.MutableRefObject<(() => boolean | null) | null>;
  setReady: (b: boolean) => void;
  grade: (ok: boolean, shown?: string) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (ex.kind === "intro" || ex.kind === "listen") speak(ex.kind === "intro" ? ex.text : ex.audio, speech);
    if (ex.kind === "mcq" && ex.speak) speak(ex.speak, speech);
  }, [ex, speech]);

  // number keys pick options
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (status !== "answering" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = Number(e.key);
      if ((ex.kind === "mcq" || ex.kind === "listen" || ex.kind === "fill") && n >= 1 && n <= ex.options.length) {
        setPicked(n - 1);
        setReady(true);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [ex, status, setReady]);

  checkRef.current = () => {
    if (ex.kind === "mcq" || ex.kind === "listen" || ex.kind === "fill") return picked === null ? null : picked === ex.answer;
    if (ex.kind === "build") {
      const s = built.map((i) => ex.tokens[i]).join(ex.joiner);
      return normalize(s) === normalize(ex.answer.join(ex.joiner));
    }
    if (ex.kind === "type") {
      if (!typed.trim()) return null;
      return [ex.answer, ...(ex.alts ?? [])].some((a) => similarity(typed, a) >= 0.85);
    }
    return null;
  };

  const pick = (i: number) => {
    setPicked(i);
    setReady(true);
  };

  switch (ex.kind) {
    case "intro":
      return (
        <div className="flex flex-col items-center text-center">
          <div className="chip border-lime/40 bg-lime/10 text-lime">
            <Sparkles size={14} /> New phrase
          </div>
          <motion.div initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} className="mt-8 text-7xl">
            {ex.emoji ?? "💬"}
          </motion.div>
          <div className="mt-6 font-display text-4xl font-black md:text-5xl" dir={rtl ? "rtl" : undefined}>
            {ex.text}
          </div>
          {ex.roman && <div className="mt-2 font-mono text-lg text-muted">{ex.roman}</div>}
          <div className="mt-4 text-xl text-muted">= <Dual text={ex.meaning} /></div>
          <div className="mt-8">
            <SpeakBtn text={ex.text} speech={speech} big />
          </div>
          {ex.note && <p className="mt-6 max-w-md rounded-2xl border border-line bg-card-2 p-4 text-sm">{ex.note}</p>}
        </div>
      );
    case "mcq":
      return (
        <div>
          <h2 className="font-display text-2xl font-black">{ex.prompt}</h2>
          <div className="my-8 flex items-center gap-4">
            {ex.speak && <SpeakBtn text={ex.speak} speech={speech} />}
            <div>
              <div className={cn("font-display font-black", ex.question.length <= 3 ? "text-6xl" : "text-3xl")} dir={rtl ? "auto" : undefined}>
                {ex.question}
              </div>
              {ex.roman && <div className="font-mono text-sm text-muted">{ex.roman}</div>}
            </div>
          </div>
          <Options options={ex.options} answer={ex.answer} status={status} pick={pick} picked={picked} rtl={rtl} />
          {status !== "answering" && ex.explain && <p className="mt-4 rounded-2xl border border-line bg-card-2 p-4 text-sm">💡 {ex.explain}</p>}
        </div>
      );
    case "listen":
      return (
        <div>
          <h2 className="font-display text-2xl font-black">What did you hear?</h2>
          <div className="my-8 flex justify-center">
            <SpeakBtn text={ex.audio} speech={speech} big />
          </div>
          <Options options={ex.options} answer={ex.answer} status={status} pick={pick} picked={picked} rtl={rtl} />
        </div>
      );
    case "fill":
      return (
        <div>
          <h2 className="font-display text-2xl font-black">Fill in the blank</h2>
          <div className="my-8 rounded-3xl border border-line bg-card p-6">
            <div className="text-2xl font-bold" dir={rtl ? "auto" : undefined}>
              {ex.sentence.split("___").map((p, i, arr) => (
                <span key={i}>
                  {p}
                  {i < arr.length - 1 && <span className={cn("mx-1 inline-block min-w-20 border-b-4 px-2 text-center", picked !== null ? "border-iris text-iris" : "border-line-strong")}>{picked !== null ? ex.options[picked] : "\u00a0"}</span>}
                </span>
              ))}
            </div>
            {ex.translation && <div className="mt-3 text-muted"><Dual text={ex.translation} /></div>}
          </div>
          <Options options={ex.options} answer={ex.answer} status={status} pick={pick} picked={picked} rtl={rtl} />
        </div>
      );
    case "type":
      return (
        <div>
          <h2 className="font-display text-2xl font-black">Write this in the language you're learning</h2>
          <div className="my-8 rounded-3xl border border-line bg-card p-6 text-2xl font-bold"><Dual text={ex.prompt} /></div>
          <input
            autoFocus
            className="input py-4 text-xl"
            dir={rtl ? "auto" : undefined}
            value={typed}
            disabled={status !== "answering"}
            onChange={(e) => {
              setTyped(e.target.value);
              setReady(!!e.target.value.trim());
            }}
            placeholder={ex.roman ? "Type in the script or romanized…" : "Type your answer…"}
          />
          <p className="mt-2 text-xs text-muted">Accents and punctuation are forgiven.{ex.roman ? " Romanized spelling is accepted too." : ""}</p>
        </div>
      );
    case "build":
      return <BuildView ex={ex} built={built} setBuilt={(b) => { setBuilt(b); setReady(b.length > 0); }} status={status} rtl={rtl} />;
    case "match":
      return <MatchView ex={ex} speech={speech} grade={grade} rtl={rtl} />;
    case "speak":
      return <SpeakView ex={ex} speech={speech} grade={grade} status={status} rtl={rtl} />;
  }
}

function BuildView({ ex, built, setBuilt, status, rtl }: { ex: Extract<Exercise, { kind: "build" }>; built: number[]; setBuilt: (b: number[]) => void; status: string; rtl: boolean }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-black">Build the sentence</h2>
      <div className="my-6 rounded-3xl border border-line bg-card p-5 text-xl font-bold"><Dual text={ex.prompt} /></div>
      <div className="flex min-h-[70px] flex-wrap gap-2 border-b-2 border-t-2 border-line py-3" dir={rtl ? "rtl" : undefined}>
        {built.map((i, k) => (
          <motion.button layoutId={`tok-${i}`} key={i} disabled={status !== "answering"} onClick={() => setBuilt(built.filter((_, j) => j !== k))} className="rounded-xl border-2 border-line bg-card-2 px-4 py-2 text-lg font-semibold shadow-[0_3px_0_var(--line-strong)]">
            {ex.tokens[i]}
          </motion.button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2" dir={rtl ? "rtl" : undefined}>
        {ex.tokens.map((t, i) =>
          built.includes(i) ? (
            <span key={i} className="rounded-xl border-2 border-dashed border-line px-4 py-2 text-lg opacity-0">
              {t}
            </span>
          ) : (
            <motion.button
              layoutId={`tok-${i}`}
              key={i}
              disabled={status !== "answering"}
              onClick={() => {
                sfx.tap();
                setBuilt([...built, i]);
              }}
              className="rounded-xl border-2 border-line bg-card px-4 py-2 text-lg font-semibold shadow-[0_3px_0_var(--line-strong)] hover:bg-card-2"
            >
              {t}
            </motion.button>
          ),
        )}
      </div>
    </div>
  );
}

function MatchView({ ex, speech, grade, rtl }: { ex: Extract<Exercise, { kind: "match" }>; speech: string; grade: (ok: boolean, shown?: string) => void; rtl: boolean }) {
  const left = useMemo(() => ex.pairs.map((p, i) => ({ t: p.a, i })).sort(() => Math.random() - 0.5), [ex]);
  const right = useMemo(() => ex.pairs.map((p, i) => ({ t: p.b, i })).sort(() => Math.random() - 0.5), [ex]);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [bad, setBad] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  useEffect(() => {
    if (selL === null || selR === null) return;
    if (selL === selR) {
      sfx.correct();
      const m = [...matched, selL];
      setMatched(m);
      if (m.length === ex.pairs.length) setTimeout(() => grade(mistakes === 0, ex.pairs.map((p) => `${p.a} = ${p.b.replace("\n", " / ")}`).join(" · ")), 250);
    } else {
      sfx.wrong();
      setMistakes((x) => x + 1);
      setBad([selL, selR]);
      setTimeout(() => setBad(null), 450);
    }
    setSelL(null);
    setSelR(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selL, selR]);
  const cls = (side: "l" | "r", i: number) =>
    cn(
      "w-full rounded-2xl border-2 px-4 py-4 text-lg font-semibold transition shadow-[0_4px_0_var(--line)]",
      matched.includes(i) ? "border-lime/40 bg-lime/10 opacity-40" : (side === "l" ? selL : selR) === i ? "border-iris bg-iris/15" : "border-line bg-card hover:bg-card-2",
      bad && (side === "l" ? bad[0] : bad[1]) === i && "shake border-coral bg-coral/15",
    );
  return (
    <div>
      <h2 className="font-display text-2xl font-black">Tap the matching pairs</h2>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {left.map((x) => (
            <button
              key={x.i}
              disabled={matched.includes(x.i)}
              onClick={() => {
                setSelL(x.i);
                speak(x.t, speech);
              }}
              className={cls("l", x.i)}
              dir={rtl ? "auto" : undefined}
            >
              {x.t}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((x) => (
            <button key={x.i} disabled={matched.includes(x.i)} onClick={() => setSelR(x.i)} className={cls("r", x.i)}>
              <Dual text={x.t} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SpeakView({ ex, speech, grade, status, rtl }: { ex: Extract<Exercise, { kind: "speak" }>; speech: string; grade: (ok: boolean, shown?: string) => void; status: string; rtl: boolean }) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [level, setLevel] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const toast = useToast();
  const ref = useRef<Listener | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  function go() {
    if (listening) return ref.current?.stop();
    stopSpeaking();
    setHeard("");
    setScore(null);
    setListening(true);
    ref.current = listen({
      lang: speech,
      onLevel: setLevel,
      onInterim: setHeard,
      onFinal: (t) => {
        setHeard(t);
        const s = Math.max(similarity(t, ex.text), ex.roman ? similarity(t, ex.roman) : 0);
        setScore(Math.round(s * 100));
        if (s >= 0.6) grade(true);
        else if (s < 0.35) grade(false, ex.text);
      },
      onError: (m) => toast(m, "error"),
      onEnd: () => setListening(false),
    });
  }
  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="font-display text-2xl font-black">Say it out loud</h2>
      <div className="mt-8 flex items-center gap-4">
        <SpeakBtn text={ex.text} speech={speech} />
        <div className="text-left">
          <div className="font-display text-3xl font-black md:text-4xl" dir={rtl ? "rtl" : undefined}>
            {ex.text}
          </div>
          {ex.roman && <div className="font-mono text-muted">{ex.roman}</div>}
          <div className="text-muted"><Dual text={ex.meaning} /></div>
        </div>
      </div>
      <button onClick={go} disabled={status !== "answering"} className={cn("relative mt-10 flex h-28 w-28 items-center justify-center rounded-full text-white transition", listening ? "bg-coral" : "bg-iris shadow-[0_6px_0_#3b2a9e]")} style={{ transform: `scale(${1 + Math.min(0.25, level * 0.4)})` }}>
        {listening && <span className="pulse-ring absolute inset-0 rounded-full text-coral" />}
        {listening ? <Square size={34} fill="white" /> : <Mic size={42} />}
      </button>
      <p className="mt-4 text-sm text-muted">{listening ? "Listening… tap to stop" : "Tap the mic and repeat the phrase"}</p>
      {heard && (
        <div className="mt-4 rounded-2xl border border-line bg-card-2 px-4 py-3">
          <div className="text-xs font-bold uppercase text-muted">I heard</div>
          <div className="text-lg font-semibold">{heard}</div>
          {score !== null && (
            <div className={cn("mt-1 font-mono text-sm font-bold", score >= 60 ? "text-lime" : "text-amber")}>
              Match {score}% {score < 60 && score >= 35 && "· close! try once more"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Tutor drawer inside every lesson: text chat or a live voice conversation about this lesson. */
function LessonTutor({ topic, exercise, onClose }: { topic: string; exercise: Exercise; onClose: () => void }) {
  const [tab, setTab] = useState<"voice" | "chat">("voice");
  const [listenLang, setListenLang] = useListenLang();
  void setListenLang;
  const context = `${topic}. Current exercise: ${JSON.stringify({ kind: exercise.kind, ...("prompt" in exercise ? { prompt: exercise.prompt } : {}), ...("text" in exercise ? { text: exercise.text } : {}) })}`;
  const conv = useVoiceConversation({ mode: "lesson", lessonTopic: context, listenLang });
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-bg-2">
        <div className="flex items-center gap-2 border-b border-line p-3">
          <div className="grid flex-1 grid-cols-2 rounded-full bg-card-2 p-1 text-sm font-bold">
            {(["voice", "chat"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  conv.stopAll();
                }}
                className={cn("rounded-full py-2", tab === t ? "bg-lime text-lime-ink" : "text-muted")}
              >
                {t === "voice" ? "🎙️ Talk" : "💬 Chat"}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              conv.stopAll();
              onClose();
            }}
            className="rounded-full p-2 hover:bg-card-2"
            aria-label="Close tutor"
          >
            <X size={20} />
          </button>
        </div>
        {tab === "voice" ? (
          <div className="flex flex-1 flex-col items-center gap-3 overflow-hidden p-4">
            <VoiceOrb state={conv.state} level={conv.level} onClick={conv.tap} size={120} />
            <p className="text-center text-sm text-muted">
              {conv.state === "idle" ? "Tap and ask about this lesson, in any language" : conv.state === "listening" ? "Listening…" : conv.state === "thinking" ? "Thinking…" : "Speaking… tap to interrupt"}
            </p>
            <div className="w-full flex-1 overflow-hidden">
              <VoiceTranscript msgs={conv.msgs} interim={conv.interim} targetSpeech={conv.target?.speech ?? "en-US"} />
            </div>
          </div>
        ) : (
          <TutorChat mode="lesson" lessonTopic={context} className="flex-1" greeting="Stuck? I'll give you a hint." suggestions={["Give me a hint", "Explain the grammar here", "Say it slower for me", "Give more examples"]} />
        )}
        {tab === "voice" && <div className="p-3 text-center text-xs text-muted">{listenLang === "auto" ? "Auto-detect is on" : `Listening in ${listenLang}`} · change it in the chat tab</div>}
      </motion.div>
    </>
  );
}
