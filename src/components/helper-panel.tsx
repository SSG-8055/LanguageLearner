"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import { TutorChat } from "./tutor";

/** Floating "Ask Lingo" helper available on every screen. Speak or type in your mother tongue or any mix. */
export function HelperPanel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full p-2 font-bold sm:pr-4 text-[#07060e] shadow-2xl lg:bottom-6 lg:right-6"
        style={{ background: "linear-gradient(120deg,#c6ff3d,#5ce1e6 55%,#8b6dff)" }}
        aria-label="Ask Lingo, your AI helper"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#07060e] text-lime">
          <Sparkles size={18} />
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#07060e] bg-lime" />
        </span>
        <span className="hidden sm:inline">Ask Lingo</span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
            <motion.div
              initial={{ x: "110%" }}
              animate={{ x: 0 }}
              exit={{ x: "110%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-bg-2 shadow-2xl sm:bottom-4 sm:right-4 sm:top-4 sm:rounded-3xl sm:border"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <div className="font-display font-black">Lingo · AI helper</div>
                  <div className="text-xs text-muted">Speak in your mother tongue or a mix. I understand.</div>
                </div>
                <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-card-2" aria-label="Close">
                  <X size={18} />
                </button>
              </div>
              <TutorChat
                mode="chat"
                className="flex-1"
                greeting="Need help? Just ask."
                suggestions={["Teach me 5 useful phrases", "Explain this grammar simply", "Mujhe greetings sikhao", "Correct my sentence"]}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
