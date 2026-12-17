"use client";

export async function api<T = unknown>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { "x-tz-offset": String(new Date().getTimezoneOffset()) };
  if (init.json !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(url, {
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string>) },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });
  const ct = res.headers.get("content-type") ?? "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof data === "object" && data && "error" in data ? String((data as { error: string }).error) : "Request failed";
    throw new Error(msg);
  }
  return data as T;
}

// ---------- sound effects (generated, no audio files needed) ----------
let ctx: AudioContext | null = null;
function ac() {
  if (typeof window === "undefined") return null;
  if (localStorage.getItem("lv-sound") === "off") return null;
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return ctx;
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.12) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}
export const sfx = {
  correct() {
    tone(660, 0, 0.12, "triangle");
    tone(990, 0.08, 0.2, "triangle");
  },
  wrong() {
    tone(220, 0, 0.18, "sawtooth", 0.06);
    tone(180, 0.12, 0.25, "sawtooth", 0.06);
  },
  tap() {
    tone(520, 0, 0.05, "square", 0.04);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.25, "triangle", 0.1));
  },
  level() {
    [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.07, 0.3, "triangle", 0.09));
  },
};

export async function confetti(opts: { big?: boolean } = {}) {
  const c = (await import("canvas-confetti")).default;
  const colors = ["#c6ff3d", "#8b6dff", "#ff5a5f", "#5ce1e6", "#ffb000", "#ff4fd8"];
  if (opts.big) {
    const end = Date.now() + 1200;
    const frame = () => {
      c({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0 }, colors });
      c({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  } else c({ particleCount: 120, spread: 80, origin: { y: 0.7 }, colors });
}

export function cn(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function fmt(n: number) {
  return n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : n.toLocaleString();
}
