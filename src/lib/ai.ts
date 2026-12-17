import { getLanguage } from "./languages";

export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

export function aiConfigured() {
  return !!(process.env.AI_API_KEY && process.env.AI_BASE_URL);
}

function base() {
  return (process.env.AI_BASE_URL ?? "").replace(/\/$/, "");
}

/** Streams plain text deltas from any OpenAI-compatible chat completions API. */
export async function streamChat(messages: ChatMsg[], opts: { temperature?: number; maxTokens?: number } = {}) {
  const res = await fetch(`${base()}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? "llama-3.3-70b-versatile",
      messages,
      stream: true,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 700,
    }),
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(`AI request failed (${res.status}): ${text.slice(0, 200)}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buf = "";
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        const l = line.trim();
        if (!l.startsWith("data:")) continue;
        const data = l.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const j = JSON.parse(data);
          const delta = j.choices?.[0]?.delta?.content;
          if (delta) controller.enqueue(encoder.encode(delta));
        } catch {
          /* ignore keep-alive or partial lines */
        }
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}

/** Non-streaming JSON completion. */
export async function completeJson<T>(messages: ChatMsg[], maxTokens = 2500): Promise<T> {
  const res = await fetch(`${base()}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? "llama-3.3-70b-versatile",
      messages,
      temperature: 0.6,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);
  const j = await res.json();
  const text: string = j.choices?.[0]?.message?.content ?? "{}";
  const m = text.match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text) as T;
}

export type TutorMode = "tutor" | "chat" | "roleplay" | "lesson";

export function tutorSystemPrompt(opts: {
  target: string;
  native: string;
  name: string;
  level: string;
  mode: TutorMode;
  voice: boolean;
  scenario?: string;
  lessonTopic?: string;
}) {
  const t = getLanguage(opts.target);
  const n = getLanguage(opts.native);
  const targetName = t?.name ?? "the target language";
  const nativeName = n?.name ?? "English";
  const lines = [
    `You are "Lingo", the warm, witty and patient AI language coach inside the Babelfire app.`,
    `The learner is ${opts.name}. Their mother tongue is ${nativeName}. They are learning ${targetName} at about ${opts.level} level.`,
    `The learner may speak or type in ${nativeName}, in ${targetName}, in English, or in any mixture of languages (code-mixing like Hinglish, Spanglish, Taglish is totally fine). Always understand the intent behind mixed or imperfect speech, even if the transcription has errors, and never complain about it.`,
    `Reply mainly in the language the learner used most (usually ${nativeName}), and weave in ${targetName} words and phrases to teach them.`,
    `IMPORTANT FORMAT RULE: every time you write a word or phrase in ${targetName}, wrap it in double square brackets like [[phrase]]. If ${targetName} uses a non-Latin script, add a romanization in round brackets right after it, outside the square brackets.`,
    `Gently correct mistakes: show the corrected version and a one-line reason. Celebrate progress.`,
  ];
  if (opts.voice) {
    lines.push(
      `This is a live VOICE conversation. Keep replies short and natural for speech: 1 to 3 short sentences, no lists, no markdown, no emojis. End with a quick question or a phrase for the learner to repeat so the conversation keeps flowing.`,
    );
  } else {
    lines.push(`You may use short markdown (bold, bullet lists) when helpful. Keep answers focused and friendly.`);
  }
  if (opts.mode === "chat") {
    lines.push(`The learner can ask you anything: grammar, vocabulary, culture, travel, homework, or general questions. Answer helpfully, and connect it back to ${targetName} learning when natural.`);
  }
  if (opts.mode === "roleplay" && opts.scenario) {
    lines.push(`Run a role-play scenario: ${opts.scenario}. Stay in character, speak mostly in simple ${targetName} suited to their level, and add a short hint in ${nativeName} when they seem stuck.`);
  }
  if (opts.mode === "lesson" && opts.lessonTopic) {
    lines.push(`The learner is in the middle of a lesson about "${opts.lessonTopic}". Help with exactly that: explain, give examples, quiz them lightly. Do not just reveal answers to the current exercise; give hints instead.`);
  }
  return lines.join("\n");
}

/** Friendly reply used when no AI key is configured, so the app still works. */
export function offlineReply(text: string, target: string) {
  const t = getLanguage(target);
  return `I'm running in offline mode right now, so I can't think freely yet. 🌙 But here's a tip for ${t?.name ?? "your language"}: practise one phrase out loud 5 times, then use it in a sentence about your day. (The app owner can switch on full AI by adding an AI_API_KEY.) You said: "${text.slice(0, 120)}"`;
}
