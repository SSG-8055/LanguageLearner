"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Send, Square, Volume2, VolumeX, Loader2, Sparkles } from "lucide-react";
import { useMe } from "./me";
import { useToast } from "./toast";
import { getLanguage, LANGUAGES } from "@/lib/languages";
import { listen, speak, StreamingSpeaker, streamTutor, stopSpeaking, browserSttSupported, type Listener, unlockSpeech } from "@/lib/speech";
import { cn } from "@/lib/client";
import { Avatar } from "./avatar";

export type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

/** What we send to the server: real turns only, never the inline error notes. */
const clean = (list: Msg[]) => list.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));

/** Renders tutor text: [[target phrases]] become tappable chips that speak in the native voice. */
export function RichText({ text, targetSpeech }: { text: string; targetSpeech: string }) {
  const lines = text.split("\n");
  return (
    <div className="prose-ai space-y-1">
      {lines.map((line, i) => {
        const bullet = /^\s*[-*•]\s+/.test(line);
        const num = /^\s*\d+[.)]\s+/.test(line);
        const content = line.replace(/^\s*([-*•]|\d+[.)])\s+/, "");
        if (!line.trim()) return <div key={i} className="h-1" />;
        return (
          <div key={i} className={cn((bullet || num) && "flex gap-2")}>
            {bullet && <span className="text-lime">•</span>}
            {num && <span className="font-mono text-xs text-lime">{line.match(/\d+/)?.[0]}.</span>}
            <span>{inline(content, targetSpeech)}</span>
          </div>
        );
      })}
    </div>
  );
}

function inline(s: string, targetSpeech: string) {
  const parts = s.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("[[") && p.endsWith("]]")) {
      const t = p.slice(2, -2);
      return (
        <button
          key={i}
          onClick={() => speak(t, targetSpeech)}
          className="mx-0.5 inline-flex items-center gap-1 rounded-lg bg-lime/15 px-1.5 py-0.5 font-bold text-lime transition hover:bg-lime/25 dark:text-lime"
          title="Tap to hear it"
        >
          {t}
          <Volume2 size={12} className="opacity-70" />
        </button>
      );
    }
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return <span key={i}>{p}</span>;
  });
}

export function useListenLang() {
  const { me } = useMe();
  const native = getLanguage(me?.user.nativeLanguage)?.speech ?? "en-US";
  const [lang, setLangState] = useState<string>("");
  useEffect(() => {
    setLangState(localStorage.getItem("lv-listen-lang") || (browserSttSupported() ? native : "auto"));
  }, [native]);
  const setLang = (l: string) => {
    localStorage.setItem("lv-listen-lang", l);
    setLangState(l);
  };
  return [lang || native, setLang] as const;
}

export function ListenLangSelect({ value, onChange, compact }: { value: string; onChange: (v: string) => void; compact?: boolean }) {
  const seen = new Set<string>();
  const opts = LANGUAGES.filter((l) => {
    if (seen.has(l.speech)) return false;
    seen.add(l.speech);
    return true;
  });
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={cn("input cursor-pointer py-2 text-sm", compact && "w-auto rounded-full py-1.5")} title="Which language will you speak in?">
      <option value="auto">🌐 Auto-detect / mixed (AI Whisper)</option>
      {opts.map((l) => (
        <option key={l.speech} value={l.speech}>
          {l.flag} I speak {l.name}
          {l.code === "hi" ? " / Hinglish" : ""}
        </option>
      ))}
    </select>
  );
}

/** Chat with the AI tutor. Used by the floating helper, the Ask AI page and inside lessons. */
export function TutorChat({
  mode = "chat",
  lessonTopic,
  scenario,
  greeting,
  suggestions = [],
  className,
  autoSpeakDefault = true,
}: {
  mode?: "tutor" | "chat" | "roleplay" | "lesson";
  lessonTopic?: string;
  scenario?: string;
  greeting?: string;
  suggestions?: string[];
  className?: string;
  autoSpeakDefault?: boolean;
}) {
  const { me } = useMe();
  const toast = useToast();
  const target = me?.user.activeLanguage ?? "es";
  const t = getLanguage(target);
  const n = getLanguage(me?.user.nativeLanguage);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoSpeak, setAutoSpeakState] = useState(autoSpeakDefault);
  useEffect(() => {
    const saved = localStorage.getItem("lv-auto-speak");
    if (saved) setAutoSpeakState(saved === "on");
  }, []);
  const setAutoSpeak = (v: boolean) => {
    localStorage.setItem("lv-auto-speak", v ? "on" : "off");
    setAutoSpeakState(v);
    if (v) unlockSpeech();
  };
  const [listenLang, setListenLang] = useListenLang();
  const listenerRef = useRef<Listener | null>(null);
  const speakerRef = useRef<StreamingSpeaker | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);
  useEffect(() => () => {
    speakerRef.current?.stop();
    listenerRef.current?.abort();
  }, []);

  const send = useCallback(
    async (text: string, fromVoice = false, retry = false) => {
      const q = text.trim();
      if (!q || busy) return;
      unlockSpeech();
      setInput("");
      // On a retry, drop the failed attempt (the user line and its error note) before asking again.
      let base = msgs;
      if (retry) {
        const lastUser = base.map((m) => m.role).lastIndexOf("user");
        if (lastUser >= 0) base = base.slice(0, lastUser);
      }
      const next: Msg[] = [...base.filter((m) => !m.error), { role: "user", content: q }];
      setMsgs([...next, { role: "assistant", content: "" }]);
      setBusy(true);
      speakerRef.current?.stop();
      const speaker = autoSpeak || fromVoice ? new StreamingSpeaker(t?.speech ?? "en-US", n?.speech ?? "en-US") : null;
      speakerRef.current = speaker;
      try {
        await streamTutor({ messages: clean(next), mode, target, voice: fromVoice, lessonTopic, scenario }, (d, full) => {
          speaker?.push(d);
          setMsgs([...next, { role: "assistant", content: full }]);
        });
        speaker?.end();
      } catch (e) {
        // Keep the question on screen and show what happened right in the chat, with a one-tap retry.
        setMsgs([...next, { role: "assistant", content: (e as Error).message || "I couldn't answer that one.", error: true }]);
      } finally {
        setBusy(false);
      }
    },
    [busy, msgs, autoSpeak, t, n, mode, target, lessonTopic, scenario, toast],
  );

  function toggleMic() {
    unlockSpeech();
    if (listening) {
      listenerRef.current?.stop();
      return;
    }
    stopSpeaking();
    setListening(true);
    listenerRef.current = listen({
      lang: listenLang,
      engine: listenLang === "auto" ? "whisper" : "browser",
      onInterim: (s) => setInput(s),
      onFinal: (s) => send(s, true),
      onError: (m) => toast(m, "error"),
      onEnd: () => setListening(false),
    });
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.length === 0 && (
          <div className="py-4 text-center">
            <div className="mx-auto mb-3 h-16 w-16 animate-float rounded-full" style={{ background: "radial-gradient(circle at 30% 30%, #c6ff3d, #5ce1e6 45%, #8b6dff 80%)", boxShadow: "0 0 40px rgba(139,109,255,.5)" }} />
            <p className="font-display font-black">{greeting ?? "Hey! I'm Lingo."}</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
              Type or speak in {n?.name ?? "your language"}, {t?.name ?? "the language you're learning"}, English or a mix. I get it all.
            </p>
            {suggestions.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="chip cursor-pointer transition hover:border-lime/50 hover:bg-lime/10">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-2", m.role === "user" && "justify-end")}>
            {m.role === "assistant" && <div className="mt-1 h-7 w-7 shrink-0 rounded-full" style={{ background: "radial-gradient(circle at 30% 30%, #c6ff3d, #5ce1e6 45%, #8b6dff 80%)" }} />}
            <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", m.role === "user" ? "rounded-br-md bg-iris text-white" : "rounded-bl-md border border-line bg-card-2")}>
              {m.role === "assistant" && m.error ? (
                <div className="space-y-2">
                  <p className="text-muted">😵 {m.content}</p>
                  <button
                    type="button"
                    className="btn btn-ghost px-3 py-1.5 text-xs"
                    disabled={busy}
                    onClick={() => {
                      const q = [...msgs].reverse().find((x) => x.role === "user")?.content;
                      if (q) send(q, false, true);
                    }}
                  >
                    ↻ Try again
                  </button>
                </div>
              ) : m.role === "assistant" ? (
                m.content ? (
                  <RichText text={m.content} targetSpeech={t?.speech ?? "en-US"} />
                ) : (
                  <span className="flex gap-1 py-1">
                    {[0, 1, 2].map((k) => (
                      <motion.span key={k} className="h-2 w-2 rounded-full bg-muted" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: k * 0.15 }} />
                    ))}
                  </span>
                )
              ) : (
                m.content
              )}
            </div>
            {m.role === "user" && me && <Avatar emoji={me.user.avatar} color={me.user.avatarColor} size={28} className="mt-1" />}
          </motion.div>
        ))}
      </div>
      <div className="border-t border-line p-3">
        <div className="mb-2 flex items-center gap-2">
          <ListenLangSelect value={listenLang} onChange={setListenLang} compact />
          <button
            onClick={() => {
              setAutoSpeak(!autoSpeak);
              if (autoSpeak) stopSpeaking();
            }}
            className={cn("chip ml-auto cursor-pointer", autoSpeak && "border-lime/40 bg-lime/15 text-lime")}
            title="Read replies out loud"
          >
            {autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />} {autoSpeak ? "Voice on" : "Voice off"}
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2"
        >
          <button type="button" onClick={toggleMic} className={cn("relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition", listening ? "bg-coral text-white" : "bg-card-2 text-fg hover:bg-line")} title="Speak">
            {listening && <span className="pulse-ring absolute inset-0 rounded-full text-coral" />}
            {listening ? <Square size={16} /> : <Mic size={18} />}
          </button>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? "Listening…" : "Ask anything, in any language…"} className="input rounded-full py-2.5" />
          <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-lime-ink transition hover:scale-105 disabled:opacity-40" disabled={busy || !input.trim()}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------------- Hands-free voice conversation ----------------
type VState = "idle" | "listening" | "thinking" | "speaking";

export function VoiceOrb({ state, level, size = 220, onClick }: { state: VState; level: number; size?: number; onClick?: () => void }) {
  const scale = state === "listening" ? 1 + Math.min(0.35, level * 0.5) : state === "speaking" ? 1.05 : 1;
  const colors =
    state === "listening"
      ? "radial-gradient(circle at 30% 30%, #ff8a7a, #ff5a5f 40%, #ff4fd8 85%)"
      : state === "thinking"
        ? "radial-gradient(circle at 30% 30%, #ffffff, #8b6dff 45%, #3b2a9e 90%)"
        : "radial-gradient(circle at 30% 30%, #c6ff3d, #5ce1e6 45%, #8b6dff 85%)";
  return (
    <button onClick={onClick} className="relative flex items-center justify-center outline-none" style={{ width: size * 1.6, height: size * 1.6 }} aria-label="Talk">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute rounded-full border"
          style={{ width: size, height: size, borderColor: state === "listening" ? "rgba(255,90,95,.35)" : "rgba(139,109,255,.3)" }}
          animate={state === "idle" ? { scale: [1, 1.15, 1], opacity: [0.4, 0.15, 0.4] } : { scale: [1, 1.6], opacity: [0.6, 0] }}
          transition={{ duration: state === "idle" ? 4 : 1.8, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
        />
      ))}
      <motion.span
        className="absolute rounded-full blur-2xl"
        style={{ width: size, height: size, background: colors, opacity: 0.6 }}
        animate={{ scale: scale * 1.15, rotate: state === "thinking" ? 360 : 0 }}
        transition={state === "thinking" ? { rotate: { repeat: Infinity, duration: 3, ease: "linear" } } : { type: "spring", stiffness: 200, damping: 12 }}
      />
      <motion.span
        className="relative rounded-full"
        style={{ width: size, height: size, background: colors, boxShadow: "inset -20px -30px 60px rgba(0,0,0,.25), inset 20px 20px 50px rgba(255,255,255,.25)" }}
        animate={
          state === "speaking"
            ? { scale: [1, 1.07, 0.98, 1.05, 1], borderRadius: ["50%", "46% 54% 52% 48%", "52% 48% 46% 54%", "50%"] }
            : state === "thinking"
              ? { rotate: 360, scale: 0.92 }
              : { scale }
        }
        transition={state === "speaking" ? { repeat: Infinity, duration: 1.2 } : state === "thinking" ? { repeat: Infinity, duration: 2, ease: "linear" } : { type: "spring", stiffness: 300, damping: 15 }}
      />
      <span className="absolute flex flex-col items-center text-[#07060e]">
        {state === "thinking" ? <Sparkles size={size / 6} className="text-white" /> : state === "listening" ? <Square size={size / 7} fill="currentColor" /> : <Mic size={size / 6} />}
      </span>
    </button>
  );
}

export function useVoiceConversation(opts: { mode: "tutor" | "roleplay" | "lesson"; scenario?: string; lessonTopic?: string; listenLang: string }) {
  const { me } = useMe();
  const toast = useToast();
  const target = me?.user.activeLanguage ?? "es";
  const t = getLanguage(target);
  const n = getLanguage(me?.user.nativeLanguage);
  const [state, setState] = useState<VState>("idle");
  const [level, setLevel] = useState(0);
  const [interim, setInterim] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [handsFree, setHandsFree] = useState(true);
  const msgsRef = useRef<Msg[]>([]);
  const listenerRef = useRef<Listener | null>(null);
  const speakerRef = useRef<StreamingSpeaker | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const activeRef = useRef(false);
  const handsFreeRef = useRef(handsFree);
  handsFreeRef.current = handsFree;
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const respondRef = useRef<(t: string) => void>(() => {});

  const startListening = useCallback(() => {
    if (!activeRef.current) return;
    setState("listening");
    setInterim("");
    listenerRef.current = listen({
      lang: optsRef.current.listenLang,
      engine: optsRef.current.listenLang === "auto" ? "whisper" : "browser",
      onLevel: setLevel,
      onInterim: setInterim,
      onFinal: (text) => respondRef.current(text),
      onError: (m) => {
        toast(m, "error");
        activeRef.current = false;
        setState("idle");
      },
      onEnd: () => setState((s) => (s === "listening" ? "idle" : s)),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const respond = useCallback(
    async (text: string) => {
      const next: Msg[] = [...msgsRef.current, { role: "user", content: text }];
      msgsRef.current = next;
      setMsgs([...next, { role: "assistant", content: "" }]);
      setInterim("");
      setState("thinking");
      const speaker = new StreamingSpeaker(t?.speech ?? "en-US", n?.speech ?? "en-US");
      speakerRef.current = speaker;
      speaker.onStart = () => setState("speaking");
      const ac = new AbortController();
      abortRef.current = ac;
      try {
        const full = await streamTutor(
          { messages: clean(next), mode: optsRef.current.mode, target, voice: true, scenario: optsRef.current.scenario, lessonTopic: optsRef.current.lessonTopic },
          (d, f) => {
            speaker.push(d);
            setMsgs([...next, { role: "assistant", content: f }]);
          },
          ac.signal,
        );
        msgsRef.current = [...next, { role: "assistant", content: full }];
        speaker.end();
        await speaker.whenIdle();
        if (activeRef.current && handsFreeRef.current) startListening();
        else setState("idle");
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          const note: Msg = { role: "assistant", content: (e as Error).message || "I couldn't answer that one. Tap and ask again.", error: true };
          setMsgs([...next, note]);
          msgsRef.current = next;
        }
        setState("idle");
      }
    },
    [t, n, target, toast, startListening],
  );
  respondRef.current = respond;

  const tap = useCallback(() => {
    unlockSpeech();
    if (state === "listening") {
      listenerRef.current?.stop();
      return;
    }
    if (state === "speaking" || state === "thinking") {
      // barge in: cut the tutor off and listen right away
      abortRef.current?.abort();
      speakerRef.current?.stop();
      activeRef.current = true;
      startListening();
      return;
    }
    activeRef.current = true;
    startListening();
  }, [state, startListening]);

  const stopAll = useCallback(() => {
    activeRef.current = false;
    listenerRef.current?.abort();
    abortRef.current?.abort();
    speakerRef.current?.stop();
    setState("idle");
    setLevel(0);
  }, []);

  useEffect(() => stopAll, [stopAll]);

  const reset = () => {
    stopAll();
    msgsRef.current = [];
    setMsgs([]);
  };

  return { state, level, interim, msgs, tap, stopAll, reset, handsFree, setHandsFree, sendText: respond, target: t, native: n };
}

export function VoiceTranscript({ msgs, interim, targetSpeech }: { msgs: Msg[]; interim: string; targetSpeech: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [msgs, interim]);
  return (
    <div ref={ref} className="max-h-full space-y-3 overflow-y-auto pr-1">
      <AnimatePresence initial={false}>
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.role === "user" && "justify-end")}>
            <div className={cn("max-w-[88%] rounded-2xl px-4 py-2.5 text-sm", m.role === "user" ? "rounded-br-md bg-iris text-white" : "rounded-bl-md border border-line bg-card-2")}>
              {m.role === "assistant" && m.error ? <span className="text-muted">😵 {m.content}</span> : m.role === "assistant" ? m.content ? <RichText text={m.content} targetSpeech={targetSpeech} /> : <Loader2 size={16} className="animate-spin" /> : m.content}
            </div>
          </motion.div>
        ))}
        {interim && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end">
            <div className="max-w-[88%] rounded-2xl rounded-br-md border border-dashed border-iris/50 px-4 py-2.5 text-sm italic text-muted">{interim}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
