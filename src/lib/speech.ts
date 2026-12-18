"use client";

import { detectSpeechLang } from "./languages";

// ---------------- Text to speech ----------------
let voicesCache: SpeechSynthesisVoice[] = [];

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!ttsSupported()) return resolve([]);
    const v = speechSynthesis.getVoices();
    if (v.length) {
      voicesCache = v;
      return resolve(v);
    }
    const t = setTimeout(() => resolve(speechSynthesis.getVoices()), 1200);
    speechSynthesis.onvoiceschanged = () => {
      clearTimeout(t);
      voicesCache = speechSynthesis.getVoices();
      resolve(voicesCache);
    };
  });
}

function pickVoice(lang: string) {
  const voices = voicesCache.length ? voicesCache : ttsSupported() ? speechSynthesis.getVoices() : [];
  const l = lang.toLowerCase();
  const base = l.split("-")[0];
  const exact = voices.filter((v) => v.lang.toLowerCase().replace("_", "-") === l);
  const loose = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  const pool = exact.length ? exact : loose;
  // prefer the natural / neural / Google voices, they sound far smoother
  return pool.find((v) => /natural|neural|google|premium|enhanced/i.test(v.name)) ?? pool[0] ?? null;
}

export function rate() {
  if (typeof window === "undefined") return 1;
  const r = Number(localStorage.getItem("lv-rate") ?? "1");
  return Number.isFinite(r) && r > 0.4 && r < 2 ? r : 1;
}

// Chrome drops the onend callback if the utterance object is garbage-collected, which leaves
// the tutor stuck "speaking" forever. Keeping a reference here prevents that.
const liveUtterances = new Set<SpeechSynthesisUtterance>();
let unlocked = false;

/** Call inside a click/tap handler. Some browsers only allow speech after a user gesture. */
export function unlockSpeech() {
  if (!ttsSupported() || unlocked) return;
  unlocked = true;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    liveUtterances.add(u);
    u.onend = u.onerror = () => liveUtterances.delete(u);
    speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
  loadVoices();
}

export async function speak(text: string, lang: string, opts: { rate?: number } = {}): Promise<void> {
  if (!ttsSupported() || !text.trim()) return;
  await loadVoices();
  if (speechSynthesis.paused) speechSynthesis.resume();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = pickVoice(lang);
    if (v) u.voice = v;
    else if (!lang.toLowerCase().startsWith("en")) {
      // no installed voice for this language: let the browser pick its default for the language tag
      u.lang = lang;
    }
    const r = opts.rate ?? rate();
    u.rate = r;
    u.pitch = 1;
    let done = false;
    let keepAlive = 0;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(watchdog);
      clearInterval(keepAlive);
      liveUtterances.delete(u);
      resolve();
    };
    // Safety net: never wait forever if the browser forgets to fire onend.
    const watchdog = setTimeout(finish, Math.max(4000, (text.length * 95) / r + 2500));
    // Chrome pauses long speech after ~15s; nudging it keeps it going.
    keepAlive = window.setInterval(() => {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    }, 10000);
    u.onend = finish;
    u.onerror = finish;
    liveUtterances.add(u);
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel();
}

/** Split tutor text into speakable segments. [[target phrases]] are read with the target-language voice. */
export function segmentsFor(text: string, targetSpeech: string, replySpeech: string) {
  const segs: { text: string; lang: string }[] = [];
  const re = /\[\[([^\]]+)\]\]\s*(\([^)]*\))?/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const before = text.slice(last, m.index);
    if (before.trim()) segs.push({ text: before, lang: detectSpeechLang(before, replySpeech) });
    segs.push({ text: m[1], lang: detectSpeechLang(m[1], targetSpeech) });
    last = m.index + m[0].length; // skip the romanization in brackets, the voice already says it
  }
  const rest = text.slice(last);
  if (rest.trim()) segs.push({ text: rest, lang: detectSpeechLang(rest, replySpeech) });
  return segs.map((s) => ({ ...s, text: s.text.replace(/[*_#`>]/g, "").replace(/\s+/g, " ").trim() })).filter((s) => s.text);
}

/**
 * Speaks a streaming reply sentence-by-sentence so the voice starts almost instantly,
 * instead of waiting for the whole answer. This is what makes the conversation feel smooth.
 */
export class StreamingSpeaker {
  private buffer = "";
  private queue: { text: string; lang: string }[] = [];
  private playing = false;
  private stopped = false;
  private idleResolvers: (() => void)[] = [];
  onStart?: () => void;
  onIdle?: () => void;

  constructor(private targetSpeech: string, private replySpeech: string) {}

  push(delta: string) {
    if (this.stopped) return;
    this.buffer += delta;
    // flush on sentence end, but never inside an open [[ ]] block
    const open = this.buffer.lastIndexOf("[[") > this.buffer.lastIndexOf("]]");
    if (open) return;
    const m = this.buffer.match(/^([\s\S]*?[.!?。！？؟।\n])(\s|$)/);
    if (m && m[1].trim().length > 1) {
      this.buffer = this.buffer.slice(m[0].length);
      this.enqueue(m[1]);
      this.push("");
    }
  }

  end() {
    if (this.buffer.trim()) this.enqueue(this.buffer);
    this.buffer = "";
    if (!this.playing && !this.queue.length) this.fireIdle();
  }

  private enqueue(sentence: string) {
    this.queue.push(...segmentsFor(sentence, this.targetSpeech, this.replySpeech));
    if (!this.playing) this.next();
  }

  private async next() {
    if (this.stopped) return;
    const s = this.queue.shift();
    if (!s) {
      this.playing = false;
      if (!this.buffer) this.fireIdle();
      return;
    }
    if (!this.playing) this.onStart?.();
    this.playing = true;
    await speak(s.text, s.lang);
    this.next();
  }

  private fireIdle() {
    this.onIdle?.();
    this.idleResolvers.splice(0).forEach((r) => r());
  }

  whenIdle() {
    if (!this.playing && !this.queue.length) return Promise.resolve();
    return new Promise<void>((r) => this.idleResolvers.push(r));
  }

  stop() {
    this.stopped = true;
    this.queue = [];
    this.buffer = "";
    stopSpeaking();
    this.playing = false;
    this.fireIdle();
  }
}

// ---------------- Speech to text ----------------
type SRResult = { isFinal: boolean; 0: { transcript: string } };
type SREvent = { resultIndex: number; results: ArrayLike<SRResult> };
type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SREvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

export function browserSttSupported() {
  if (typeof window === "undefined") return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export type Listener = { stop: () => void; abort: () => void };

/**
 * Listen once. Uses the browser recognizer when available, otherwise records audio and
 * sends it to the server (Whisper), which also auto-detects mixed languages.
 */
export function listen(opts: {
  lang: string; // BCP-47 or "auto"
  engine?: "browser" | "whisper";
  onInterim?: (t: string) => void;
  onFinal: (t: string) => void;
  onError?: (msg: string) => void;
  onEnd?: () => void;
  onLevel?: (level: number) => void;
}): Listener {
  const useBrowser = (opts.engine ?? "browser") === "browser" && browserSttSupported() && opts.lang !== "auto";
  if (useBrowser) {
    const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition)!;
    const rec = new Ctor();
    rec.lang = opts.lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = "";
    let sent = false;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      opts.onInterim?.((finalText + " " + interim).trim());
    };
    let fallback: Listener | null = null;
    rec.onerror = (e) => {
      if (e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported") {
        // the browser's own recognizer is unavailable here: record and transcribe on the server instead
        sent = true;
        stopMeter();
        fallback = recordAndTranscribe(opts);
        return;
      }
      if (e.error !== "no-speech" && e.error !== "aborted") opts.onError?.(e.error === "not-allowed" ? "Microphone permission was blocked. Click the lock icon in the address bar and allow the microphone." : `Mic error: ${e.error}`);
    };
    rec.onend = () => {
      if (fallback) return;
      stopMeter();
      if (!sent && finalText.trim()) {
        sent = true;
        opts.onFinal(finalText.trim());
      }
      opts.onEnd?.();
    };
    const stopMeter = startMeter(opts.onLevel);
    try {
      rec.start();
    } catch {
      opts.onError?.("Could not start the microphone.");
    }
    return {
      stop: () => (fallback ? fallback.stop() : rec.stop()),
      abort: () => {
        sent = true;
        if (fallback) fallback.abort();
        else rec.abort();
      },
    };
  }
  return recordAndTranscribe(opts);
}

function startMeter(onLevel?: (l: number) => void) {
  if (!onLevel || !navigator.mediaDevices) return () => {};
  let stopped = false;
  let stream: MediaStream | null = null;
  let raf = 0;
  let ctx: AudioContext | null = null;
  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((s) => {
      if (stopped) return s.getTracks().forEach((t) => t.stop());
      stream = s;
      ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      ctx.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      const loop = () => {
        an.getByteFrequencyData(data);
        onLevel(data.reduce((a, b) => a + b, 0) / data.length / 128);
        raf = requestAnimationFrame(loop);
      };
      loop();
    })
    .catch(() => {});
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close().catch(() => {});
    onLevel(0);
  };
}

function recordAndTranscribe(opts: Parameters<typeof listen>[0]): Listener {
  let rec: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let aborted = false;
  let raf = 0;
  let ctx: AudioContext | null = null;
  const chunks: BlobPart[] = [];
  const stopAll = () => {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close().catch(() => {});
    opts.onLevel?.(0);
  };
  navigator.mediaDevices
    ?.getUserMedia({ audio: true })
    .then((s) => {
      if (aborted) return s.getTracks().forEach((t) => t.stop());
      stream = s;
      rec = new MediaRecorder(s);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = async () => {
        stopAll();
        if (aborted) return opts.onEnd?.();
        opts.onInterim?.("Transcribing…");
        try {
          const fd = new FormData();
          const raw = new Blob(chunks, { type: rec?.mimeType || "audio/webm" });
          const wav = await toWav(raw).catch(() => null);
          fd.append("audio", wav ?? raw, wav ? "speech.wav" : "speech.webm");
          fd.append("language", opts.lang === "auto" ? "auto" : opts.lang.split("-")[0]);
          const res = await fetch("/api/ai/transcribe", { method: "POST", body: fd });
          const j = await res.json();
          if (!res.ok) throw new Error(j.error);
          if (j.text) opts.onFinal(j.text);
        } catch (e) {
          opts.onError?.((e as Error).message || "Transcription failed");
        }
        opts.onEnd?.();
      };
      rec.start();
      // simple voice activity detection: stop after ~1.4s of silence once speech was heard
      ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      let heard = false;
      let silentSince = Date.now();
      const started = Date.now();
      const loop = () => {
        an.getByteFrequencyData(data);
        const lvl = data.reduce((a, b) => a + b, 0) / data.length / 128;
        opts.onLevel?.(lvl);
        if (lvl > 0.12) {
          heard = true;
          silentSince = Date.now();
        }
        const quietFor = Date.now() - silentSince;
        if ((heard && quietFor > 1400) || Date.now() - started > 30_000 || (!heard && Date.now() - started > 8000)) {
          if (rec?.state === "recording") rec.stop();
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
    })
    .catch(() => {
      opts.onError?.("Microphone permission was blocked.");
      opts.onEnd?.();
    });
  return {
    stop: () => rec?.state === "recording" && rec.stop(),
    abort: () => {
      aborted = true;
      if (rec?.state === "recording") rec.stop();
      else stopAll();
    },
  };
}

/** Stream a tutor reply from the server, calling onDelta for every chunk. */
export async function streamTutor(
  body: Record<string, unknown>,
  onDelta: (d: string, full: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  // Our own controller adds a timeout, so the UI never spins forever if the AI provider stalls.
  const ac = new AbortController();
  let timedOut = false;
  const onAbort = () => ac.abort();
  signal?.addEventListener("abort", onAbort);
  let timer = setTimeout(() => {
    timedOut = true;
    ac.abort();
  }, 40000);
  const bump = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      ac.abort();
    }, ms);
  };
  let res: Response;
  try {
    res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-tz-offset": String(new Date().getTimezoneOffset()) },
      body: JSON.stringify(body),
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
    if (timedOut) throw new Error("The AI took too long to answer. Please try again.");
    throw e;
  }
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => ({ error: "Tutor unavailable" }));
    throw new Error(j.error ?? "Tutor unavailable");
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let full = "";
  try {
    for (;;) {
      bump(full ? 25000 : 40000);
      const { done, value } = await reader.read();
      if (done) break;
      const d = dec.decode(value, { stream: true });
      full += d;
      onDelta(d, full);
    }
  } catch (e) {
    if (timedOut) {
      if (full) return full;
      throw new Error("The AI took too long to answer. Please try again.");
    }
    throw e;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
  return full;
}

/** Converts any recorded audio to 16 kHz mono WAV, which every speech-to-text API accepts. */
async function toWav(blob: Blob): Promise<Blob> {
  const buf = await blob.arrayBuffer();
  const ctx = new AudioContext();
  const audio = await ctx.decodeAudioData(buf);
  ctx.close().catch(() => {});
  const rate = 16000;
  const len = Math.ceil(audio.duration * rate);
  const off = new OfflineAudioContext(1, len, rate);
  const src = off.createBufferSource();
  src.buffer = audio;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  const pcm = out.getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const w = (o: number, str: string) => [...str].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF");
  view.setUint32(4, 36 + pcm.length * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  w(36, "data");
  view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
  return new Blob([view], { type: "audio/wav" });
}
