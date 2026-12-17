"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Hand, Radio } from "lucide-react";
import { useMe } from "@/components/me";
import { ListenLangSelect, VoiceOrb, VoiceTranscript, useListenLang, useVoiceConversation } from "@/components/tutor";
import { cn } from "@/lib/client";

const SCENARIOS = [
  { id: "free", emoji: "💬", title: "Free talk", desc: "Chat about anything, get corrected gently", mode: "tutor" as const },
  { id: "cafe", emoji: "☕", title: "Order at a café", desc: "You're a customer, Lingo is the barista", mode: "roleplay" as const, scenario: "The learner orders food and drinks at a busy café. You are the friendly barista." },
  { id: "airport", emoji: "🛫", title: "Airport check-in", desc: "Passports, bags and boarding gates", mode: "roleplay" as const, scenario: "The learner is checking in for a flight. You are the airline agent." },
  { id: "friend", emoji: "🧑‍🤝‍🧑", title: "Make a friend", desc: "Small talk with a local your age", mode: "roleplay" as const, scenario: "You are a friendly local of the same age meeting the learner at a party. Make small talk about hobbies and life." },
  { id: "doctor", emoji: "🩺", title: "At the doctor", desc: "Describe symptoms, understand advice", mode: "roleplay" as const, scenario: "The learner visits a doctor with a cold. You are the calm doctor." },
  { id: "interview", emoji: "💼", title: "Job interview", desc: "Advanced: sell yourself", mode: "roleplay" as const, scenario: "A job interview. You are a professional but warm interviewer. Ask classic interview questions." },
  { id: "market", emoji: "🛍️", title: "Haggle at a market", desc: "Bargain like a local", mode: "roleplay" as const, scenario: "A street market. You are a cheerful vendor; the learner tries to bargain for a souvenir." },
  { id: "pron", emoji: "🎯", title: "Pronunciation coach", desc: "Repeat after me, get feedback", mode: "tutor" as const, scenario: "" },
];

export default function VoicePage() {
  const { me } = useMe();
  const [listenLang, setListenLang] = useListenLang();
  const [sc, setSc] = useState(SCENARIOS[0]);
  const conv = useVoiceConversation({
    mode: sc.mode,
    scenario: sc.id === "pron" ? undefined : sc.scenario,
    lessonTopic: sc.id === "pron" ? "pronunciation drills: say a phrase, ask the learner to repeat it, then judge their transcription and coach them" : undefined,
    listenLang,
  });
  const label = { idle: "Tap the orb and start talking", listening: "Listening… tap to send", thinking: "Thinking…", speaking: "Speaking… tap to interrupt" }[conv.state];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="card relative flex min-h-[640px] flex-col overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(60% 50% at 50% 35%, color-mix(in oklab, var(--iris) 25%, transparent), transparent)" }} />
        <div className="relative flex flex-wrap items-center gap-2">
          <h1 className="font-display text-xl font-black">Voice tutor</h1>
          <span className="chip">
            {conv.target?.flag} Learning {conv.target?.name}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <ListenLangSelect value={listenLang} onChange={setListenLang} compact />
          </div>
        </div>
        <div className="relative flex flex-1 flex-col items-center justify-center py-6">
          <VoiceOrb state={conv.state} level={conv.level} onClick={conv.tap} size={190} />
          <motion.p key={conv.state} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 font-display text-lg font-black">
            {label}
          </motion.p>
          <p className="mt-1 max-w-md text-center text-sm text-muted">
            Speak in {conv.native?.name ?? "your language"}, {conv.target?.name}, English or any mix. Highlighted phrases are spoken in a native {conv.target?.name} voice.
          </p>
          <div className="mt-4 flex gap-2">
            <button onClick={() => conv.setHandsFree(!conv.handsFree)} className={cn("chip cursor-pointer", conv.handsFree && "border-lime/40 bg-lime/15 text-lime")}>
              {conv.handsFree ? <Radio size={14} /> : <Hand size={14} />} {conv.handsFree ? "Hands-free on" : "Push to talk"}
            </button>
            <button onClick={conv.reset} className="chip cursor-pointer">
              <RotateCcw size={14} /> New conversation
            </button>
            {conv.state !== "idle" && (
              <button onClick={conv.stopAll} className="chip cursor-pointer border-coral/40 text-coral">
                Stop
              </button>
            )}
          </div>
        </div>
        <div className="relative h-60 rounded-2xl border border-line bg-bg/40 p-3">
          {conv.msgs.length || conv.interim ? (
            <VoiceTranscript msgs={conv.msgs} interim={conv.interim} targetSpeech={conv.target?.speech ?? "en-US"} />
          ) : (
            <div className="flex h-full items-center justify-center text-center text-sm text-muted">Your conversation appears here. Try: “Hi Lingo! Aaj mujhe café mein order karna sikhao.”</div>
          )}
        </div>
      </div>
      <aside className="space-y-3">
        <div className="px-1 text-xs font-bold uppercase tracking-wider text-muted">Pick a scenario</div>
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              conv.reset();
              setSc(s);
            }}
            className={cn("card flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5", sc.id === s.id && "border-lime/50 bg-lime/10")}
          >
            <span className="text-2xl">{s.emoji}</span>
            <span>
              <span className="block font-bold">{s.title}</span>
              <span className="block text-xs text-muted">{s.desc}</span>
            </span>
          </button>
        ))}
        {me && <p className="px-1 text-xs text-muted">Every reply you speak earns +2 XP and counts toward the daily voice quest.</p>}
      </aside>
    </div>
  );
}
