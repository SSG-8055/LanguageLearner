"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LANGUAGES } from "@/lib/languages";
import { LogoMark } from "./logo";

const GREETINGS = LANGUAGES.map((l) => ({ text: l.hello, lang: l.name, flag: l.flag }));
const CYCLE = [
  "Hello",
  "Hola",
  "नमस्ते",
  "こんにちは",
  "Bonjour",
  "안녕하세요",
  "مرحبا",
  "Ciao",
  "你好",
  "Привет",
  "வணக்கம்",
  "Olá",
  "Merhaba",
  "Jambo",
  "Γεια σου",
  "สวัสดี",
];

/** Rotating 3D sphere of greetings in every language. */
function GreetingSphere() {
  const ref = useRef<HTMLDivElement>(null);
  const points = useMemo(() => {
    const n = GREETINGS.length;
    return GREETINGS.map((g, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      return { ...g, x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });
  }, []);
  useEffect(() => {
    let raf = 0;
    let a = 0;
    const R = Math.min(window.innerWidth, window.innerHeight) * 0.42;
    const tick = () => {
      a += 0.0045;
      const el = ref.current;
      if (el) {
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const tilt = 0.35;
        Array.from(el.children).forEach((child, i) => {
          const p = points[i];
          const x = p.x * cosA - p.z * sinA;
          const z0 = p.x * sinA + p.z * cosA;
          const y = p.y * Math.cos(tilt) - z0 * Math.sin(tilt);
          const z = p.y * Math.sin(tilt) + z0 * Math.cos(tilt);
          const s = (z + 2) / 3;
          const c = child as HTMLElement;
          c.style.transform = `translate(-50%, -50%) translate3d(${x * R}px, ${y * R}px, 0) scale(${s})`;
          c.style.opacity = String(Math.max(0.06, (z + 1) / 2) * 0.9);
          c.style.zIndex = String(Math.round(z * 100) + 100);
          c.style.filter = z < -0.2 ? `blur(${(-z * 2).toFixed(1)}px)` : "none";
        });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [points]);
  return (
    <div ref={ref} className="pointer-events-none absolute left-1/2 top-1/2">
      {points.map((p, i) => (
        <span
          key={i}
          className="absolute whitespace-nowrap font-display text-sm font-bold text-white/90 will-change-transform md:text-lg"
          style={{ textShadow: "0 0 20px rgba(139,109,255,.7)" }}
        >
          <span className="mr-1">{p.flag}</span>
          {p.text}
        </span>
      ))}
    </div>
  );
}

export function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"greet" | "brand">("greet");

  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % CYCLE.length), 700);
    const b = setTimeout(() => setPhase("brand"), 3400);
    const d = setTimeout(onDone, 7600);
    const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter" || e.key === " ") && onDone();
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(t);
      clearTimeout(b);
      clearTimeout(d);
      window.removeEventListener("keydown", key);
    };
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: "blur(12px)" }}
      transition={{ duration: 0.7, ease: [0.7, 0, 0.3, 1] }}
      className="fixed inset-0 z-[200] overflow-hidden bg-[#05040b] text-white"
      onClick={onDone}
    >
      {/* moving aurora */}
      <motion.div
        className="absolute -inset-1/4"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        style={{
          background:
            "conic-gradient(from 0deg at 50% 50%, rgba(139,109,255,.35), rgba(92,225,230,.15), rgba(198,255,61,.2), rgba(255,79,216,.25), rgba(139,109,255,.35))",
          filter: "blur(90px)",
        }}
      />
      <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />

      <GreetingSphere />

      {/* orbit rings */}
      {[0, 1, 2].map((r) => (
        <motion.div
          key={r}
          className="absolute left-1/2 top-1/2 rounded-full border border-white/10"
          style={{ width: 260 + r * 170, height: 260 + r * 170, x: "-50%", y: "-50%" }}
          animate={{ rotate: r % 2 ? -360 : 360 }}
          transition={{ duration: 14 + r * 6, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full" style={{ background: ["#c6ff3d", "#ff5a5f", "#5ce1e6"][r], boxShadow: `0 0 20px ${["#c6ff3d", "#ff5a5f", "#5ce1e6"][r]}` }} />
        </motion.div>
      ))}

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[250] h-[420px] w-[720px] max-w-[95vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#05040b]/70 blur-3xl" />
      <div className="relative z-[300] flex h-full flex-col items-center justify-center px-6 text-center">
        <AnimatePresence mode="wait">
          {phase === "greet" ? (
            <motion.div
              key={`g${i}`}
              initial={{ opacity: 0, y: 30, filter: "blur(10px)", scale: 0.9 }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
              exit={{ opacity: 0, y: -30, filter: "blur(10px)", scale: 1.1 }}
              transition={{ duration: 0.22 }}
              className="font-display text-6xl font-black tracking-tight drop-shadow-[0_0_40px_rgba(198,255,61,.45)] md:text-8xl"
            >
              {CYCLE[i]}
            </motion.div>
          ) : (
            <motion.div key="brand" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
              <motion.div initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
                <LogoMark size={92} />
              </motion.div>
              <div className="mt-6 flex overflow-hidden font-display text-5xl font-black tracking-tight md:text-7xl">
                {"Babelfire".split("").map((ch, k) => (
                  <motion.span
                    key={k}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + k * 0.045, type: "spring", stiffness: 300, damping: 22 }}
                    className={k >= 5 ? "text-gradient" : ""}
                  >
                    {ch}
                  </motion.span>
                ))}
              </div>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-4 max-w-md text-base text-white/70 md:text-lg">
                {LANGUAGES.length} languages. One voice tutor that understands yours.
              </motion.p>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="mt-8 flex gap-2">
                {["🔥 Streaks", "⚔️ Duels", "🎙️ Voice AI", "🏆 Leagues"].map((t, k) => (
                  <motion.span
                    key={t}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.6 + k * 0.12 }}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold backdrop-blur md:text-sm"
                  >
                    {t}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
        className="absolute bottom-8 left-1/2 z-[300] -translate-x-1/2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
      >
        Tap to enter →
      </button>
      <motion.div className="absolute bottom-0 left-0 z-[300] h-1 bg-gradient-to-r from-[#c6ff3d] via-[#5ce1e6] to-[#8b6dff]" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 7.6, ease: "linear" }} />
    </motion.div>
  );
}
