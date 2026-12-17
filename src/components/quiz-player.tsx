"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn, sfx } from "@/lib/client";

type Q = { prompt: string; options: string[]; hint?: string };

/** Timed multiple-choice runner shared by duels and rooms. Answers are checked by the server. */
export function QuizPlayer({
  questions,
  progress,
  questionMs,
  onAnswer,
}: {
  questions: Q[];
  progress: number;
  questionMs: number;
  onAnswer: (q: number, choice: number, ms: number) => Promise<{ correct: boolean; answer: number; points: number } | null>;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [reveal, setReveal] = useState<{ answer: number; correct: boolean; points: number } | null>(null);
  const [left, setLeft] = useState(questionMs);
  const start = useRef(Date.now());
  const lock = useRef(false);
  const q = questions[progress];

  useEffect(() => {
    start.current = Date.now();
    lock.current = false;
    setPicked(null);
    setReveal(null);
    setLeft(questionMs);
    const t = setInterval(() => {
      const l = questionMs - (Date.now() - start.current);
      setLeft(Math.max(0, l));
      if (l <= 0 && !lock.current) choose(-1);
    }, 100);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  async function choose(i: number) {
    if (lock.current) return;
    lock.current = true;
    setPicked(i);
    const r = await onAnswer(progress, i, Math.min(questionMs, Date.now() - start.current));
    if (r) {
      setReveal(r);
      if (r.correct) sfx.correct();
      else sfx.wrong();
    }
  }

  if (!q) return null;
  const pct = left / questionMs;
  return (
    <div>
      <div className="flex items-center justify-between text-sm font-bold text-muted">
        <span>
          Question {progress + 1}/{questions.length}
        </span>
        <span className={cn("font-mono", pct < 0.3 && "text-coral")}>{(left / 1000).toFixed(1)}s</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-card-2">
        <div className={cn("h-full rounded-full transition-[width] duration-100", pct < 0.3 ? "bg-coral" : "bg-lime")} style={{ width: `${pct * 100}%` }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={progress} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-6">
          <div className="font-display text-2xl font-black md:text-3xl">{q.prompt}</div>
          {q.hint && <div className="mt-1 font-mono text-sm text-muted">{q.hint}</div>}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {q.options.map((o, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.97 }}
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={cn(
                  "rounded-2xl border-2 px-4 py-4 text-left text-lg font-semibold shadow-[0_4px_0_var(--line)] transition",
                  reveal && i === reveal.answer ? "border-lime bg-lime/15" : reveal && i === picked ? "shake border-coral bg-coral/15" : picked === i ? "border-iris bg-iris/15" : "border-line bg-card hover:bg-card-2",
                )}
              >
                {o}
              </motion.button>
            ))}
          </div>
          {reveal && (
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("mt-4 text-center font-display text-xl font-black", reveal.correct ? "text-lime" : "text-coral")}>
              {reveal.correct ? `+${reveal.points} ⚡` : picked === -1 ? "Time's up!" : "Missed it"}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
