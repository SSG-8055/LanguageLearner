"use client";

import { TutorChat } from "@/components/tutor";
import { useMe } from "@/components/me";
import { getLanguage } from "@/lib/languages";

export default function ChatPage() {
  const { me } = useMe();
  const t = getLanguage(me?.user.activeLanguage);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="card flex h-[calc(100dvh-11rem)] min-h-[520px] flex-col overflow-hidden lg:h-[calc(100dvh-9rem)]">
        <div className="border-b border-line px-5 py-4">
          <h1 className="font-display text-xl font-black">Ask anything</h1>
          <p className="text-sm text-muted">Grammar, words, culture, homework, travel tips. In any language, or a mix of them.</p>
        </div>
        {me && (
          <TutorChat
            key={me.user.activeLanguage ?? ""}
            mode="chat"
            className="flex-1"
            greeting={`Your ${t?.name ?? "language"} genius is ready.`}
            suggestions={[
              `How do I introduce myself in ${t?.name ?? "Spanish"}?`,
              "What's the difference between formal and informal you?",
              "Give me a 5-minute daily routine",
              "Mujhe numbers 1 se 10 sikhao",
              "Tell me a fun fact about this language",
              "Quiz me on what I learnt",
            ]}
          />
        )}
      </div>
      <aside className="space-y-4">
        <div className="card p-5">
          <div className="text-3xl">{t?.flag}</div>
          <div className="mt-2 font-display font-black">{t?.name}</div>
          <div className="text-sm text-muted">{t?.native}</div>
          <p className="mt-3 text-sm">{t?.fact}</p>
        </div>
        <div className="card p-5 text-sm">
          <div className="font-bold">Tips</div>
          <ul className="mt-2 space-y-2 text-muted">
            <li>🎙️ Tap the mic and speak. Mixed languages like Hinglish work.</li>
            <li>🟢 Tap any highlighted phrase to hear it in a native voice.</li>
            <li>🔊 Turn on “Voice on” to hear every reply.</li>
            <li>⚡ Asking 3 questions completes a daily quest.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
