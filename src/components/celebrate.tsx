"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BADGE_MAP } from "@/lib/gamification";
import { confetti, sfx } from "@/lib/client";

export type Celebration =
  | { kind: "badge"; id: string }
  | { kind: "level"; level: number }
  | { kind: "streak"; streak: number }
  | { kind: "gems"; gems: number; title: string; emoji?: string };

const Ctx = createContext<(c: Celebration | Celebration[]) => void>(() => {});

export function CelebrateProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Celebration[]>([]);
  const push = useCallback((c: Celebration | Celebration[]) => setQueue((q) => [...q, ...(Array.isArray(c) ? c : [c])]), []);
  const cur = queue[0];
  useEffect(() => {
    if (!cur) return;
    if (cur.kind === "level") sfx.level();
    else sfx.win();
    confetti({ big: cur.kind !== "gems" });
  }, [cur]);
  const close = () => setQueue((q) => q.slice(1));

  let body: { emoji: string; kicker: string; title: string; text: string; color: string } | null = null;
  if (cur?.kind === "badge") {
    const b = BADGE_MAP[cur.id];
    if (b) body = { emoji: b.emoji, kicker: "New badge unlocked", title: b.name, text: b.desc, color: "#ffb000" };
  } else if (cur?.kind === "level") body = { emoji: "🚀", kicker: "Level up!", title: `Level ${cur.level}`, text: "You're getting seriously good at this.", color: "#c6ff3d" };
  else if (cur?.kind === "streak") body = { emoji: "🔥", kicker: "Streak extended", title: `${cur.streak} day${cur.streak === 1 ? "" : "s"}`, text: "Come back tomorrow to keep the fire burning.", color: "#ff5a5f" };
  else if (cur?.kind === "gems") body = { emoji: cur.emoji ?? "💎", kicker: cur.title, title: `+${cur.gems} gems`, text: "Spend them in the shop on freezes, potions and flex items.", color: "#5ce1e6" };

  return (
    <Ctx.Provider value={push}>
      {children}
      <AnimatePresence>
        {cur && body && (
          <motion.div
            key={JSON.stringify(cur)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-6 backdrop-blur-md"
            onClick={close}
          >
            <motion.div
              initial={{ scale: 0.5, y: 40, rotate: -6 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="card relative w-full max-w-sm overflow-hidden bg-bg-2 p-8 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute inset-0 opacity-40" style={{ background: `radial-gradient(circle at 50% 0%, ${body.color}, transparent 65%)` }} />
              <motion.div
                className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-[2rem] text-6xl"
                style={{ background: `${body.color}22`, boxShadow: `0 0 60px ${body.color}66, inset 0 0 0 2px ${body.color}88` }}
                animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                {body.emoji}
              </motion.div>
              <div className="relative mt-6 font-mono text-xs font-bold uppercase tracking-[0.2em]" style={{ color: body.color }}>
                {body.kicker}
              </div>
              <div className="relative mt-2 font-display text-3xl font-black">{body.title}</div>
              <p className="relative mt-2 text-muted">{body.text}</p>
              <button className="btn btn-primary relative mt-6 w-full" onClick={close}>
                Awesome!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

export const useCelebrate = () => useContext(Ctx);
