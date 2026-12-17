import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { aiConfigured } from "@/lib/ai";

export const runtime = "nodejs";

/** Speech-to-text fallback (Whisper via any OpenAI-compatible API) for browsers without built-in speech recognition. */
export const POST = handler(async (req: Request) => {
  await requireUser();
  if (!aiConfigured()) throw new HttpError(503, "Voice transcription needs an AI key on the server.");
  const form = await req.formData();
  const file = form.get("audio");
  if (!(file instanceof Blob)) throw new HttpError(400, "No audio received");
  if (file.size > 8 * 1024 * 1024) throw new HttpError(413, "Recording too long");
  const out = new FormData();
  out.append("file", file, "speech.webm");
  out.append("model", process.env.AI_STT_MODEL ?? "whisper-large-v3-turbo");
  const lang = form.get("language");
  // leaving language empty lets Whisper auto-detect, which handles mixed-language speech best
  if (typeof lang === "string" && lang && lang !== "auto") out.append("language", lang);
  const res = await fetch(`${(process.env.AI_BASE_URL ?? "").replace(/\/$/, "")}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: out,
  });
  if (!res.ok) throw new HttpError(502, "Could not transcribe audio");
  const j = await res.json();
  return json({ text: (j.text ?? "").trim() });
});
