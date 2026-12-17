import { getLanguage } from "./languages";

export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

/** Reads an env var and strips stray quotes or spaces (a very common copy-paste mistake in hosting dashboards). */
function env(name: string) {
  return (process.env[name] ?? "").trim().replace(/^["'`]+|["'`]+$/g, "").trim();
}

export type AiProvider = "groq" | "gemini" | "openai" | "openrouter" | "custom";

const DEFAULTS: Record<Exclude<AiProvider, "custom">, { base: string; models: string[]; stt?: string }> = {
  groq: { base: "https://api.groq.com/openai/v1", models: ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"], stt: "whisper-large-v3-turbo" },
  gemini: { base: "https://generativelanguage.googleapis.com/v1beta/openai", models: ["gemini-3.8-flash", "gemini-flash-latest", "gemini-2.5-flash"] },
  openai: { base: "https://api.openai.com/v1", models: ["gpt-4o-mini"], stt: "whisper-1" },
  openrouter: { base: "https://openrouter.ai/api/v1", models: ["meta-llama/llama-3.3-70b-instruct"] },
};

/** Works out the provider, URL and models from whatever the owner configured. Only AI_API_KEY is strictly needed. */
export function aiConfig() {
  const key = env("AI_API_KEY") || env("GROQ_API_KEY") || env("GEMINI_API_KEY") || env("GOOGLE_API_KEY") || env("OPENAI_API_KEY");
  let base = env("AI_BASE_URL").replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
  let provider: AiProvider = "custom";
  if (/groq\.com/.test(base)) provider = "groq";
  else if (/googleapis\.com/.test(base)) provider = "gemini";
  else if (/openai\.com/.test(base)) provider = "openai";
  else if (/openrouter\.ai/.test(base)) provider = "openrouter";
  else if (!base) {
    if (key.startsWith("gsk_")) provider = "groq";
    else if (key.startsWith("AIza")) provider = "gemini";
    else if (key.startsWith("sk-or-")) provider = "openrouter";
    else if (key.startsWith("sk-")) provider = "openai";
  }
  // A key from one provider pasted next to another provider's URL: trust the key.
  if (key.startsWith("gsk_") && provider !== "groq") provider = "groq";
  if (key.startsWith("AIza") && provider !== "gemini") provider = "gemini";
  if (provider !== "custom") {
    const d = DEFAULTS[provider];
    if (!base || !base.includes(new URL(d.base).host)) base = d.base;
  }
  if (provider === "gemini" && !/\/openai$/.test(base)) base = base.replace(/\/v1beta.*$/, "") + "/v1beta/openai";
  const chosen = env("AI_MODEL");
  const fallbacks = provider === "custom" ? [] : DEFAULTS[provider].models;
  const models = [...new Set([chosen, ...fallbacks].filter(Boolean))];
  const stt = env("AI_STT_MODEL") || (provider === "custom" ? "whisper-large-v3-turbo" : DEFAULTS[provider].stt ?? "");
  return { key, base, provider, models, stt };
}

export function aiConfigured() {
  const c = aiConfig();
  return !!(c.key && c.base && c.models.length);
}

/** Turns a raw provider error into a short, human explanation. */
export function explainAiError(status: number, body: string) {
  const b = body.toLowerCase();
  if (status === 401 || status === 403 || b.includes("api key") || b.includes("api_key") || b.includes("unauthorized") || b.includes("permission"))
    return "The AI key was rejected. Check AI_API_KEY in your hosting settings (no quotes, no spaces) and redeploy.";
  if (status === 404 || (b.includes("model") && (b.includes("not found") || b.includes("does not exist") || b.includes("decommissioned"))))
    return "The AI model name was not found. Remove AI_MODEL from your settings to use the default, then redeploy.";
  if (status === 429 || b.includes("quota") || b.includes("rate limit"))
    return "The free AI quota is busy right now (rate limit). Wait a minute and try again.";
  if (status >= 500) return "The AI provider is having a moment. Try again in a few seconds.";
  return `The AI request failed (${status}).`;
}

export class AiError extends Error {
  constructor(public status: number, public friendly: string, public raw: string) {
    super(friendly);
  }
}

function extraFor(provider: AiProvider) {
  // Gemini 3 models "think" by default, which burns output tokens and adds delay. Keep it light for chat.
  return provider === "gemini" ? { reasoning_effort: "low" } : {};
}

async function callAi(body: Record<string, unknown>) {
  const c = aiConfig();
  if (!c.key) throw new AiError(0, "No AI key is set on the server.", "");
  let last: AiError | null = null;
  for (const model of c.models) {
    const res = await fetch(`${c.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
      body: JSON.stringify({ model, ...extraFor(c.provider), ...body }),
    }).catch((e) => {
      last = new AiError(0, "Could not reach the AI provider. Check AI_BASE_URL.", String(e));
      return null;
    });
    if (!res) continue;
    if (res.ok) return res;
    const text = await res.text().catch(() => "");
    last = new AiError(res.status, explainAiError(res.status, text), text.slice(0, 400));
    console.error(`[ai] ${c.provider} ${model} -> ${res.status}: ${text.slice(0, 300)}`);
    // Only try the next model when the problem could be model specific.
    if (last.friendly.startsWith("The AI key") || ![400, 404, 422, 429, 500, 502, 503].includes(res.status)) break;
  }
  throw last ?? new AiError(0, "The AI request failed.", "");
}

/** Streams plain text deltas from any OpenAI-compatible chat completions API. */
export async function streamChat(messages: ChatMsg[], opts: { temperature?: number; maxTokens?: number } = {}) {
  const res = await callAi({
    messages,
    stream: true,
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 1200,
  });
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buf = "";
  let sent = false;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        if (!sent) controller.enqueue(encoder.encode("Hmm, I lost my words for a second. Could you say that once more?"));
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
          if (delta) {
            sent = true;
            controller.enqueue(encoder.encode(delta));
          }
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
export async function completeJson<T>(messages: ChatMsg[], maxTokens = 4000): Promise<T> {
  const c = aiConfig();
  const res = await callAi({
    messages,
    temperature: 0.6,
    max_tokens: maxTokens,
    ...(c.provider === "gemini" ? {} : { response_format: { type: "json_object" } }),
  });
  const j = await res.json();
  const text: string = j.choices?.[0]?.message?.content ?? "{}";
  const m = text.match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text) as T;
}

/** Tiny live check used by the settings page so the owner can see if AI works. */
export async function aiHealth() {
  const c = aiConfig();
  if (!c.key) return { ok: false, provider: c.provider, model: null as string | null, message: "No AI key set. The app runs in offline mode." };
  try {
    const res = await callAi({ messages: [{ role: "user", content: "Reply with the single word: ok" }], max_tokens: 200 });
    const j = await res.json();
    return { ok: true, provider: c.provider, model: (j.model as string) ?? c.models[0], message: "AI is connected and answering." };
  } catch (e) {
    const err = e as AiError;
    return { ok: false, provider: c.provider, model: c.models[0] ?? null, message: err.friendly ?? String(e) };
  }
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
