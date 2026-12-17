"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, Volume2, ArrowRight, Loader2 } from "lucide-react";
import { LanguageGrid } from "@/components/language-grid";
import { useMe } from "@/components/me";
import { useCelebrate } from "@/components/celebrate";
import { useToast } from "@/components/toast";
import { api, cn } from "@/lib/client";
import { type Language, LANGUAGES } from "@/lib/languages";
import { STAGES, TOTAL_LESSONS, proficiency } from "@/lib/curriculum";
import { getPhrases } from "@/lib/phrases";
import { speak } from "@/lib/speech";

export default function LanguagesPage() {
  const { me, refresh } = useMe();
  const router = useRouter();
  const celebrate = useCelebrate();
  const toast = useToast();
  const [sel, setSel] = useState<Language | null>(null);
  const [stage, setStage] = useState(0);
  const [busy, setBusy] = useState(false);
  const owned = me?.languages.map((l) => l.lang) ?? [];

  async function start() {
    if (!sel) return;
    setBusy(true);
    try {
      const r = await api<{ newBadges: string[] }>("/api/languages", { method: "POST", json: { lang: sel.code, startStage: owned.includes(sel.code) ? 0 : stage } });
      await refresh();
      if (r.newBadges.length) celebrate(r.newBadges.map((id) => ({ kind: "badge" as const, id })));
      router.push("/learn");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black">All languages</h1>
          <p className="text-muted">{LANGUAGES.length} languages, each with a 7-stage roadmap and {TOTAL_LESSONS} lessons.</p>
        </div>
        {me && me.languages.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {me.languages.map((l) => {
              const lg = LANGUAGES.find((x) => x.code === l.lang);
              return (
                <span key={l.lang} className="chip">
                  {lg?.flag} {lg?.name} · {proficiency(l.lessonsCompleted).code}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <LanguageGrid owned={owned} selected={sel?.code} onPick={(l) => { setSel(l); setStage(0); speak(l.hello, l.speech); }} />

      <AnimatePresence>
        {sel && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setSel(null)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-[2rem] border-t border-line bg-bg-2 p-6 sm:left-1/2 sm:right-auto sm:w-[640px] sm:-translate-x-1/2">
              <button onClick={() => setSel(null)} className="absolute right-4 top-4 rounded-full p-2 hover:bg-card-2" aria-label="Close">
                <X size={20} />
              </button>
              <div className="flex items-center gap-4">
                <span className="text-6xl">{sel.flag}</span>
                <div>
                  <h2 className="font-display text-2xl font-black">{sel.name}</h2>
                  <div className="text-muted" dir={sel.rtl ? "rtl" : undefined}>
                    {sel.native} · {sel.family} · {sel.script}
                  </div>
                </div>
              </div>
              <p className="mt-4 rounded-2xl border border-line bg-card-2 p-4 text-sm">💡 {sel.fact}</p>
              <div className="mt-5 text-xs font-bold uppercase tracking-wider text-muted">Taste it</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {getPhrases(sel.code).slice(0, 6).map((p) => (
                  <button key={p.idx} onClick={() => speak(p.text, sel.speech)} className="flex items-center gap-2 rounded-xl border border-line bg-card p-3 text-left hover:border-lime/50">
                    <Volume2 size={16} className="shrink-0 text-lime" />
                    <span className="min-w-0">
                      <span className="block truncate font-bold" dir={sel.rtl ? "rtl" : undefined}>
                        {p.text}
                      </span>
                      <span className="block truncate text-xs text-muted">{p.roman ? `${p.roman} · ` : ""}{p.en}</span>
                    </span>
                  </button>
                ))}
              </div>
              {!owned.includes(sel.code) && (
                <>
                  <div className="mt-5 text-xs font-bold uppercase tracking-wider text-muted">Start from</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {STAGES.slice(0, 6).map((s) => (
                      <button key={s.code} onClick={() => setStage(s.index)} className={cn("chip cursor-pointer", stage === s.index && "border-lime bg-lime text-lime-ink")}>
                        {s.glyph} {s.code} {s.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button onClick={start} disabled={busy} className="btn btn-primary mt-6 w-full py-4 text-base">
                {busy ? <Loader2 className="animate-spin" size={18} /> : owned.includes(sel.code) ? `Switch to ${sel.name}` : `Start learning ${sel.name}`} <ArrowRight size={18} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
