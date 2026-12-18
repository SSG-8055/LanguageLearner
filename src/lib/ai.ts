import { getLanguage } from "./languages";

export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

/** Reads an env var and strips stray quotes or spaces (a very common copy-paste mistake in hosting dashboards). */
function env(name: string) {
  return (process.env[name] ?? "").trim().replace(/^["'`]+|["'`]+$/g, "").trim();
}

export type AiProvider = "groq" | "gemini" | "openai" | "openrouter" | "custom";

const DEFAULTS: Record<Exclude<AiProvider, "custom">, { base: string; models: string[]; stt?: string }> = {
  // Groq's current free models. The old llama models were retired, so they are not used any more.
  groq: { base: "https://api.groq.com/openai/v1", models: ["qwen/qwen3.8-27b", "openai/gpt-oss-20b", "openai/gpt-oss-120b"], stt: "whisper-large-v3-turbo" },
  // Flash-Lite answers fastest, the bigger Flash models are the backup.
  gemini: { base: "https://generativelanguage.googleapis.com/v1beta/openai", models: ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"] },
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
  const models = [...new Set([chosen, ...fallbacks].filter((m) => m && !RETIRED.test(m)))];
  const stt = env("AI_STT_MODEL") || (provider === "custom" ? "whisper-large-v3-turbo" : DEFAULTS[provider].stt ?? "");
  return { key, base, provider, models, stt };
}

export function aiConfigured() {
  return candidates().length > 0;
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

/** Model names that no longer exist anywhere. If the owner still has one in AI_MODEL we skip it instead of wasting a round trip. */
const RETIRED = /^(llama-3\.3-70b-versatile|llama-3\.1-8b-instant|llama3-|mixtral-|gemma2?-|gemini-2\.0-|gemini-1\.5-)/;

type Candidate = { provider: AiProvider; base: string; key: string; model: string };

function providerFromKey(key: string): Exclude<AiProvider, "custom"> | null {
  if (key.startsWith("gsk_")) return "groq";
  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-or-")) return "openrouter";
  if (key.startsWith("sk-")) return "openai";
  return null;
}

/**
 * Every provider and model we may try, in order. The main AI_API_KEY comes first. Any extra keys the owner
 * adds (GEMINI_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, OPENROUTER_API_KEY) become automatic backups, so when one
 * free quota runs out the tutor keeps answering from the next one.
 */
function candidates(): Candidate[] {
  const main = aiConfig();
  const out: Candidate[] = [];
  const seenKeys = new Set<string>();
  if (main.key) {
    seenKeys.add(main.key);
    for (const model of main.models) if (!RETIRED.test(model)) out.push({ provider: main.provider, base: main.base, key: main.key, model });
  }
  for (const name of ["GEMINI_API_KEY", "GOOGLE_API_KEY", "GROQ_API_KEY", "OPENAI_API_KEY", "OPENROUTER_API_KEY", "AI_BACKUP_API_KEY"]) {
    const key = env(name);
    if (!key || seenKeys.has(key)) continue;
    const p = providerFromKey(key);
    if (!p) continue;
    seenKeys.add(key);
    for (const model of DEFAULTS[p].models) out.push({ provider: p, base: DEFAULTS[p].base, key, model });
  }
  return out;
}

/** Remembers which models are rate limited or broken, so the next message goes straight to one that works. */
const cooldown = new Map<string, number>();
const ck = (c: Candidate) => `${c.provider}|${c.key.slice(-6)}|${c.model}`;
function coolFor(c: Candidate, ms: number) {
  cooldown.set(ck(c), Date.now() + ms);
}
function ordered(): Candidate[] {
  const now = Date.now();
  const list = candidates();
  const ready = list.filter((c) => (cooldown.get(ck(c)) ?? 0) <= now);
  // If everything is cooling down, still try the one that frees up first rather than failing instantly.
  const waiting = list.filter((c) => (cooldown.get(ck(c)) ?? 0) > now).sort((a, b) => cooldown.get(ck(a))! - cooldown.get(ck(b))!);
  return [...ready, ...waiting.slice(0, 2)];
}

function extraFor(c: Candidate, wantJson: boolean): Record<string, unknown> {
  const m = c.model;
  const json = wantJson && c.provider !== "gemini" ? { response_format: { type: "json_object" } } : {};
  if (c.provider === "groq") {
    // Qwen can switch thinking off completely: the fastest first word.
    if (m.startsWith("qwen/")) return { reasoning_effort: "none", ...json };
    // GPT-OSS always thinks a little. Keep it short and hidden.
    if (m.startsWith("openai/gpt-oss")) return { reasoning_effort: "low", include_reasoning: false, ...json };
  }
  // Gemini 3 models "think" by default, which adds delay. Keep it light.
  if (c.provider === "gemini") return { reasoning_effort: "low" };
  return wantJson ? { response_format: { type: "json_object" } } : {};
}

const isReasoning = (c: Candidate) => /gpt-oss|gemini|o\d|qwen/.test(c.model);

/** One attempt against one model, with a hard time limit for the first response. */
async function attempt(c: Candidate, body: Record<string, unknown>, timeoutMs: number, wantJson = false) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  const maxTokens = Number(body.max_tokens ?? 800);
  try {
    const res = await fetch(`${c.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
      // Thinking models spend part of max_tokens on thinking, so give them a little headroom.
      body: JSON.stringify({ model: c.model, ...body, ...extraFor(c, wantJson), max_tokens: isReasoning(c) ? Math.max(maxTokens, 700) : maxTokens }),
      signal: ac.signal,
    });
    return { res, ac, timer };
  } catch (e) {
    clearTimeout(timer);
    const timedOut = ac.signal.aborted;
    coolFor(c, timedOut ? 45_000 : 20_000);
    throw new AiError(0, timedOut ? "The AI provider is slow right now. Try again in a few seconds." : "Could not reach the AI provider.", String(e));
  }
}

/** Reads a failed response, explains it, and parks that model for a sensible time. */
async function failed(c: Candidate, res: Response) {
  const text = await res.text().catch(() => "");
  const err = new AiError(res.status, explainAiError(res.status, text), text.slice(0, 400));
  console.error(`[ai] ${c.provider} ${c.model} -> ${res.status}: ${text.slice(0, 300)}`);
  const lower = text.toLowerCase();
  if (res.status === 429) {
    const retry = Number(res.headers.get("retry-after"));
    const daily = /per day|rpd|tpd|daily|quota/.test(lower);
    coolFor(c, daily ? 30 * 60_000 : Math.min(Math.max((retry || 20) * 1000, 10_000), 10 * 60_000));
  } else if (res.status === 404 || /decommissioned|does not exist|not found|not supported/.test(lower)) {
    coolFor(c, 6 * 3600_000);
  } else if (res.status === 401 || res.status === 403) {
    // A bad key: park every model that uses it.
    for (const other of candidates()) if (other.key === c.key) coolFor(other, 10 * 60_000);
  } else {
    coolFor(c, 30_000);
  }
  return err;
}

const TOTAL_BUDGET_MS = 28_000;

/** Non-streaming call that walks the model list until one answers. */
async function callAi(body: Record<string, unknown>, wantJson = false, perTryMs = 20_000) {
  const list = ordered();
  if (!list.length) throw new AiError(0, "No AI key is set on the server.", "");
  const started = Date.now();
  let last: AiError | null = null;
  for (const c of list) {
    const left = TOTAL_BUDGET_MS * 2 - (Date.now() - started);
    if (left < 3000) break;
    try {
      const { res, timer } = await attempt(c, body, Math.min(perTryMs, left), wantJson);
      clearTimeout(timer);
      if (res.ok) return res;
      last = await failed(c, res);
    } catch (e) {
      last = e as AiError;
    }
  }
  throw last ?? new AiError(0, "The AI request failed.", "");
}

/** Pulls the text deltas out of an OpenAI-style SSE stream. Drops any <think> blocks a model leaks into the text. */
function sseTexts(res: Response) {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let thinking = false;
  let pending = "";
  const queue: string[] = [];
  let finished = false;
  const clean = (t: string) => {
    let s = pending + t;
    pending = "";
    let out = "";
    while (s) {
      if (thinking) {
        const end = s.indexOf("</think>");
        if (end < 0) return out;
        s = s.slice(end + 8);
        thinking = false;
      } else {
        const start = s.indexOf("<think>");
        if (start < 0) {
          // keep a possible partial "<think" for the next chunk
          const lt = s.lastIndexOf("<");
          if (lt >= 0 && lt > s.length - 7 && "<think>".startsWith(s.slice(lt))) {
            pending = s.slice(lt);
            s = s.slice(0, lt);
          }
          out += s;
          return out;
        }
        out += s.slice(0, start);
        s = s.slice(start + 7);
        thinking = true;
      }
    }
    return out;
  };
  return {
    /** Next non-empty piece of text, or null at the end. */
    async next(): Promise<string | null> {
      for (;;) {
        if (queue.length) return queue.shift()!;
        if (finished) return null;
        const { done, value } = await reader.read();
        if (done) {
          finished = true;
          if (pending && !thinking) queue.push(pending);
          continue;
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
              const t = clean(delta);
              if (t) queue.push(t);
            }
          } catch {
            /* keep-alive or partial line */
          }
        }
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  };
}

/**
 * Streams plain text from the first model that actually starts talking.
 * A model that errors, is rate limited, or stays silent too long is skipped on the spot, so the learner
 * gets an answer from the next one instead of watching the dots forever.
 */
export async function streamChat(messages: ChatMsg[], opts: { temperature?: number; maxTokens?: number } = {}) {
  const list = ordered();
  if (!list.length) throw new AiError(0, "No AI key is set on the server.", "");
  const started = Date.now();
  let last: AiError | null = null;
  for (const c of list) {
    const left = TOTAL_BUDGET_MS - (Date.now() - started);
    if (left < 2500) break;
    // Fast models usually speak within 1 to 3 seconds. Thinking models get a little longer.
    const firstWordMs = Math.min(isReasoning(c) ? 10_000 : 7_000, left);
    let attemptRes: Awaited<ReturnType<typeof attempt>>;
    try {
      attemptRes = await attempt(c, { messages, stream: true, temperature: opts.temperature ?? 0.7, max_tokens: opts.maxTokens ?? 800 }, firstWordMs);
    } catch (e) {
      last = e as AiError;
      continue;
    }
    const { res, ac, timer } = attemptRes;
    if (!res.ok || !res.body) {
      clearTimeout(timer);
      last = await failed(c, res);
      continue;
    }
    const sse = sseTexts(res);
    let first: string | null = null;
    try {
      first = await sse.next();
    } catch {
      first = null;
    }
    clearTimeout(timer);
    if (!first) {
      sse.cancel();
      ac.abort();
      coolFor(c, 45_000);
      last = new AiError(0, "The AI provider is slow right now. Try again in a few seconds.", `no first token from ${c.model}`);
      console.error(`[ai] ${c.provider} ${c.model} -> no answer within ${firstWordMs}ms, trying the next model`);
      continue;
    }
    const encoder = new TextEncoder();
    let firstSent = false;
    return new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (!firstSent) {
          firstSent = true;
          controller.enqueue(encoder.encode(first!));
          return;
        }
        // Once talking, a stall of 20s ends the reply gracefully instead of hanging.
        const stall = new Promise<null>((r) => setTimeout(() => r(null), 20_000));
        const piece = await Promise.race([sse.next().catch(() => null), stall]);
        if (piece === null) {
          sse.cancel();
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(piece));
      },
      cancel() {
        sse.cancel();
      },
    });
  }
  throw last ?? new AiError(0, "The AI request failed.", "");
}

/** Non-streaming JSON completion. */
export async function completeJson<T>(messages: ChatMsg[], maxTokens = 4000): Promise<T> {
  const res = await callAi({ messages, temperature: 0.6, max_tokens: maxTokens }, true, 25_000);
  const j = await res.json();
  const text: string = (j.choices?.[0]?.message?.content ?? "{}").replace(/<think>[\s\S]*?<\/think>/g, "");
  const m = text.match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : text) as T;
}

/** Live check used by the settings page so the owner can see if AI works, and how fast. */
export async function aiHealth() {
  const c = aiConfig();
  const backups = candidates().filter((x) => x.key !== c.key).map((x) => x.provider);
  const extra = backups.length ? ` Backup: ${[...new Set(backups)].join(", ")}.` : "";
  if (!c.key && !backups.length) return { ok: false, provider: c.provider, model: null as string | null, message: "No AI key set. The app runs in offline mode." };
  const t0 = Date.now();
  try {
    const res = await callAi({ messages: [{ role: "user", content: "Reply with the single word: ok" }], max_tokens: 50 }, false, 15_000);
    const j = await res.json();
    const ms = Date.now() - t0;
    return { ok: true, provider: c.provider, model: (j.model as string) ?? c.models[0], message: `AI is connected and answered in ${(ms / 1000).toFixed(1)}s.${extra}` };
  } catch (e) {
    const err = e as AiError;
    return { ok: false, provider: c.provider, model: c.models[0] ?? null, message: (err.friendly ?? String(e)) + extra };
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
