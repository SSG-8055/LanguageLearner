"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Toast = { id: number; text: string; tone: "info" | "error" | "success"; emoji?: string };
const Ctx = createContext<(text: string, tone?: Toast["tone"], emoji?: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "info", emoji?: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone, emoji }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[90] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl ${
                t.tone === "error"
                  ? "border-coral/40 bg-coral/15 text-fg"
                  : t.tone === "success"
                    ? "border-lime/40 bg-lime/15 text-fg"
                    : "border-line bg-bg-2/90 text-fg"
              }`}
            >
              <span className="text-lg">{t.emoji ?? (t.tone === "error" ? "⚠️" : t.tone === "success" ? "✨" : "💡")}</span>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
