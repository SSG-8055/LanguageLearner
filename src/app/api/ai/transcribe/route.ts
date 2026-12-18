import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { aiConfig, aiConfigured } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Speech-to-text fallback for browsers without built-in speech recognition.
 * Uses Whisper on Groq/OpenAI-style APIs, and Gemini's audio understanding when the key is a Gemini key.
 */
export const POST = handler(async (req: Request) => {
  await requireUser();
  if (!aiConfigured()) throw new HttpError(503, "Voice transcription needs an AI key on the server.");
  const c = aiConfig();
  const form = await req.formData();
  const file = form.get("audio");
  if (!(file instanceof Blob)) throw new HttpError(400, "No audio received");
  if (file.size > 8 * 1024 * 1024) throw new HttpError(413, "Recording too long");
  const lang = form.get("language");

  if (c.provider === "gemini") {
    const isWav = (file.type || "").includes("wav");
    if (!isWav) throw new HttpError(415, "This browser could not prepare the audio. Please use Chrome, Edge or Safari.");
    const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const res = await fetch(`${c.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
      body: JSON.stringify({
        model: c.models[0],
        reasoning_effort: "low",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Transcribe this speech exactly as spoken. The speaker may mix languages (for example Hindi and English). Keep each word in the language and script it was spoken in. Reply with the transcript only, nothing else.",
              },
              { type: "input_audio", input_audio: { data: b64, format: "wav" } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) throw new HttpError(502, "Could not transcribe audio");
    const j = await res.json();
    return json({ text: String(j.choices?.[0]?.message?.content ?? "").trim() });
  }

  if (!c.stt) throw new HttpError(503, "This browser has no built-in speech recognition. Please use Chrome, Edge or Safari, or type instead.");
  const out = new FormData();
  out.append("file", file, (file.type || "").includes("wav") ? "speech.wav" : "speech.webm");
  out.append("model", c.stt);
  // leaving language empty lets Whisper auto-detect, which handles mixed-language speech best
  if (typeof lang === "string" && lang && lang !== "auto") out.append("language", lang);
  const res = await fetch(`${c.base}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.key}` },
    body: out,
  });
  if (!res.ok) throw new HttpError(502, "Could not transcribe audio");
  const j = await res.json();
  return json({ text: (j.text ?? "").trim() });
});
