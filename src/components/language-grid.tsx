"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Check } from "lucide-react";
import { LANGUAGES, type Language } from "@/lib/languages";
import { cn } from "@/lib/client";

const FILTERS = ["All", "Popular", "Indian", "Asian", "European", "Easy", "Challenge"] as const;
const POPULAR = ["es", "fr", "de", "ja", "ko", "zh", "en", "it", "pt", "hi", "ar", "ru"];
const INDIAN = ["hi", "bn", "pa", "ta", "te", "mr", "gu", "kn", "ml", "ur", "ne", "sa"];
const ASIAN = ["ja", "ko", "zh", "yue", "vi", "th", "id", "ms", "tl"];

export function LanguageGrid({
  selected,
  onPick,
  owned = [],
  extra,
}: {
  selected?: string | null;
  onPick: (l: Language) => void;
  owned?: string[];
  extra?: (l: Language) => React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const list = useMemo(() => {
    let xs = LANGUAGES;
    if (f === "Popular") xs = xs.filter((l) => POPULAR.includes(l.code));
    if (f === "Indian") xs = xs.filter((l) => INDIAN.includes(l.code));
    if (f === "Asian") xs = xs.filter((l) => ASIAN.includes(l.code));
    if (f === "European") xs = xs.filter((l) => ["Romance", "Germanic", "Slavic", "Celtic", "Uralic", "Hellenic"].includes(l.family) && l.code !== "en");
    if (f === "Easy") xs = xs.filter((l) => l.difficulty <= 2);
    if (f === "Challenge") xs = xs.filter((l) => l.difficulty >= 4);
    const s = q.trim().toLowerCase();
    if (s) xs = xs.filter((l) => l.name.toLowerCase().includes(s) || l.native.toLowerCase().includes(s) || l.family.toLowerCase().includes(s));
    return xs;
  }, [q, f]);
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-11" placeholder={`Search ${LANGUAGES.length} languages…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {FILTERS.map((x) => (
            <button key={x} onClick={() => setF(x)} className={cn("chip shrink-0 cursor-pointer", f === x && "border-lime/50 bg-lime text-lime-ink")}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((l, i) => {
          const sel = selected === l.code;
          const has = owned.includes(l.code);
          return (
            <motion.button
              key={l.code}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.015, 0.4) }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onPick(l)}
              className={cn("card group relative overflow-hidden p-4 text-left transition-colors", sel && "border-lime ring-2 ring-lime/40")}
            >
              <div className={cn("absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-25 blur-xl transition-opacity group-hover:opacity-50", l.color)} />
              <div className="relative flex items-start justify-between">
                <span className="text-4xl drop-shadow">{l.flag}</span>
                {sel ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-lime-ink">
                    <Check size={14} />
                  </span>
                ) : has ? (
                  <span className="chip px-2 py-0.5 text-[10px]">Learning</span>
                ) : null}
              </div>
              <div className="relative mt-3 font-display font-black leading-tight">{l.name}</div>
              <div className="relative text-sm text-muted" dir={l.rtl ? "rtl" : undefined}>
                {l.native}
              </div>
              <div className="relative mt-3 flex items-center justify-between text-xs text-muted">
                <span>{l.speakers} speakers</span>
                <span title="Difficulty for English speakers" className="tracking-tighter">
                  {"●".repeat(l.difficulty)}
                  <span className="opacity-30">{"●".repeat(5 - l.difficulty)}</span>
                </span>
              </div>
              {extra?.(l)}
            </motion.button>
          );
        })}
      </div>
      {!list.length && <p className="py-10 text-center text-muted">No language matches “{q}”.</p>}
    </div>
  );
}
