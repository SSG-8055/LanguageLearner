import { CONCEPTS, getPhrases, meaningIn, type Topic } from "./phrases";
import type { ArenaQuestion } from "./db/schema";

export type Exercise =
  | { kind: "intro"; text: string; roman?: string; meaning: string; emoji?: string; note?: string }
  | { kind: "mcq"; prompt: string; question: string; roman?: string; options: string[]; answer: number; speak?: string; explain?: string }
  | { kind: "listen"; audio: string; options: string[]; answer: number; roman?: string }
  | { kind: "match"; pairs: { a: string; b: string }[] }
  | { kind: "build"; prompt: string; answer: string[]; tokens: string[]; joiner: string }
  | { kind: "type"; prompt: string; answer: string; alts?: string[]; roman?: string }
  | { kind: "speak"; text: string; roman?: string; meaning: string }
  | { kind: "fill"; sentence: string; translation: string; options: string[]; answer: number };

export type LessonKind = "learn" | "practice" | "speak" | "boss";

export type Lesson = {
  id: string; // e.g. s1-u2-l3
  stage: number;
  unit: number;
  index: number; // index within unit
  globalIndex: number; // 0-based order in the whole roadmap
  kind: LessonKind;
  title: string;
  topic: string;
};

export type Unit = { index: number; title: string; emoji: string; topic: string; bankTopic?: Topic; lessons: Lesson[] };

export type Stage = {
  index: number;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  color: string;
  glyph: string;
  units: Unit[];
};

type StageDef = { code: string; name: string; subtitle: string; description: string; color: string; glyph: string; units: [string, string, Topic?][] };

const STAGE_DEFS: StageDef[] = [
  {
    code: "A1",
    name: "Foundations",
    subtitle: "Absolute beginner",
    description: "Sounds, script, greetings and the 35 survival phrases every traveller needs.",
    color: "#c6ff3d",
    glyph: "🌱",
    units: [
      ["Hello, world", "👋", "greetings"],
      ["Magic words", "🙏", "politeness"],
      ["Meet & greet", "🤝", "intro"],
      ["Count it up", "🔢", "numbers"],
      ["Hungry & thirsty", "🍜", "food"],
      ["My people", "👨‍👩‍👧", "people"],
      ["Survival travel", "🧳", "travel"],
      ["Today & tomorrow", "📅", "time"],
    ],
  },
  {
    code: "A2",
    name: "Explorer",
    subtitle: "Elementary",
    description: "Everyday life: routines, shopping, directions, weather and your first past tense.",
    color: "#5ce1e6",
    glyph: "🧭",
    units: [
      ["Daily routine", "⏰"],
      ["Market day", "🛒"],
      ["Find your way", "🗺️"],
      ["Weather talk", "⛅"],
      ["Hobbies & fun", "🎮"],
      ["Home sweet home", "🏡"],
      ["Last weekend", "🕰️"],
      ["At the restaurant", "🍽️"],
    ],
  },
  {
    code: "B1",
    name: "Voyager",
    subtitle: "Intermediate",
    description: "Hold real conversations about work, health, plans, feelings and culture.",
    color: "#7c5cff",
    glyph: "✈️",
    units: [
      ["Work & study", "💼"],
      ["Health & body", "🩺"],
      ["Travel stories", "🏝️"],
      ["Plans & dreams", "🌠"],
      ["Feelings", "💞"],
      ["Tech life", "📱"],
      ["Festivals & culture", "🎉"],
      ["On the phone", "📞"],
    ],
  },
  {
    code: "B2",
    name: "Navigator",
    subtitle: "Upper intermediate",
    description: "Argue, persuade and understand the news, films and native-speed chat.",
    color: "#ff5a5f",
    glyph: "🛰️",
    units: [
      ["Opinions & debate", "🗣️"],
      ["News & media", "📰"],
      ["Our planet", "🌍"],
      ["Relationships", "💬"],
      ["Job interview", "🧑‍💼"],
      ["Solve the problem", "🧩"],
      ["Movies & books", "🎬"],
      ["Idioms I", "🦜"],
    ],
  },
  {
    code: "C1",
    name: "Strategist",
    subtitle: "Advanced",
    description: "Business, academia and society. Switch register like a native.",
    color: "#ffb000",
    glyph: "🏛️",
    units: [
      ["Negotiation", "🤝"],
      ["Academic voice", "🎓"],
      ["Politics & society", "⚖️"],
      ["Science talk", "🔬"],
      ["Humor & wordplay", "😂"],
      ["Formal vs casual", "🎩"],
      ["Storytelling", "📖"],
      ["Idioms II", "🐉"],
    ],
  },
  {
    code: "C2",
    name: "Virtuoso",
    subtitle: "Mastery",
    description: "Literature, rhetoric, dialects and the subtle art of subtext.",
    color: "#ff4fd8",
    glyph: "🎻",
    units: [
      ["Literature", "📚"],
      ["Philosophy", "🦉"],
      ["Dialects & accents", "🗺️"],
      ["Rhetoric", "🎤"],
      ["Nuance & subtext", "🫧"],
      ["Law & finance", "🏦"],
      ["Poetry", "🪶"],
      ["Street slang", "🛹"],
    ],
  },
  {
    code: "PRO",
    name: "Legend",
    subtitle: "Fully pro, native-like",
    description: "Interpret live, present like a pro, debate natives and pass the final exam.",
    color: "#ffffff",
    glyph: "👑",
    units: [
      ["Live debate", "🔥"],
      ["Interpreting", "🎧"],
      ["Pro presentations", "📊"],
      ["Culture deep dive", "🏯"],
      ["Speed talk", "⚡"],
      ["Specialist vocab", "🧬"],
      ["Teach it back", "🧑‍🏫"],
      ["Final exam", "🏆"],
    ],
  },
];

const LESSON_KINDS: { kind: LessonKind; title: string }[] = [
  { kind: "learn", title: "Learn" },
  { kind: "practice", title: "Practice" },
  { kind: "speak", title: "Speak up" },
  { kind: "boss", title: "Checkpoint" },
];

export const STAGES: Stage[] = (() => {
  let g = 0;
  return STAGE_DEFS.map((s, si) => ({
    index: si,
    code: s.code,
    name: s.name,
    subtitle: s.subtitle,
    description: s.description,
    color: s.color,
    glyph: s.glyph,
    units: s.units.map(([title, emoji, bankTopic], ui) => ({
      index: ui,
      title,
      emoji,
      topic: title,
      bankTopic,
      lessons: LESSON_KINDS.map((lk, li) => ({
        id: `s${si + 1}-u${ui + 1}-l${li + 1}`,
        stage: si,
        unit: ui,
        index: li,
        globalIndex: g++,
        kind: lk.kind,
        title: `${lk.title}: ${title}`,
        topic: title,
      })),
    })),
  }));
})();

export const ALL_LESSONS: Lesson[] = STAGES.flatMap((s) => s.units.flatMap((u) => u.lessons));
export const TOTAL_LESSONS = ALL_LESSONS.length;
export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

export function stageForLessonCount(done: number) {
  const perStage = TOTAL_LESSONS / STAGES.length;
  return STAGES[Math.min(STAGES.length - 1, Math.floor(done / perStage))];
}

/** Proficiency label shown on profiles, based on lessons completed. */
export function proficiency(done: number) {
  const s = stageForLessonCount(done);
  const perStage = TOTAL_LESSONS / STAGES.length;
  const pct = Math.round(((done % perStage) / perStage) * 100);
  if (done >= TOTAL_LESSONS) return { code: "PRO", label: "Legend (Pro)", pct: 100 };
  return { code: s.code, label: `${s.code} ${s.name}`, pct };
}

// ---------- Deterministic random ----------
export function seeded(seedStr: string) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistractors(pool: string[], correct: string, n: number, rnd: () => number) {
  const uniq = Array.from(new Set(pool.filter((p) => p !== correct)));
  return shuffle(uniq, rnd).slice(0, n);
}

function options(correct: string, pool: string[], rnd: () => number, n = 3) {
  const opts = shuffle([correct, ...pickDistractors(pool, correct, n, rnd)], rnd);
  return { options: opts, answer: opts.indexOf(correct) };
}

const NO_SPACE = new Set(["ja", "zh", "yue", "th"]);

function tokenize(text: string, lang: string): { tokens: string[]; joiner: string } {
  if (NO_SPACE.has(lang)) {
    const clean = text.replace(/[！？。，、!?]/g, "");
    const chars = Array.from(clean);
    // group into chunks of 1-2 characters so it stays a puzzle, not a spelling test
    const tokens: string[] = [];
    for (let i = 0; i < chars.length; i += 2) tokens.push(chars.slice(i, i + 2).join(""));
    return { tokens, joiner: "" };
  }
  return { tokens: text.replace(/[¿¡!?.,;:。？！]/g, "").split(/\s+/).filter(Boolean), joiner: " " };
}

/**
 * Build a lesson from the built-in phrase bank. Works offline for every language.
 * For stages above A1 this is the fallback used when the AI lesson generator is unavailable.
 */
export function buildBankLesson(lang: string, native: string, lessonId: string): Exercise[] {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return [];
  const rnd = seeded(`${lang}:${native}:${lessonId}`);
  const phrases = getPhrases(lang);
  const unit = STAGES[lesson.stage].units[lesson.unit];
  const topic = unit.bankTopic;
  // focus phrases: the unit topic for A1, otherwise a rotating review set
  let focus = topic ? phrases.filter((p) => p.topic === topic) : [];
  if (focus.length === 0) {
    const start = (lesson.globalIndex * 5) % phrases.length;
    focus = Array.from({ length: 6 }, (_, i) => phrases[(start + i * 7) % phrases.length]);
  }
  const reviewPool = phrases.filter((p) => !focus.includes(p));
  // Meanings are always shown in the mother tongue AND in English (two lines), so everyone can follow.
  const showEn = native !== "en" && lang !== "en" && native !== lang;
  const meaning = (idx: number) => {
    const m = meaningIn(native, idx, lang);
    const en = CONCEPTS[idx].en;
    return showEn && m !== en ? `${m}\n${en}` : m;
  };
  const inline = (idx: number) => meaning(idx).replace("\n", " · ");
  const allMeanings = phrases.map((p) => meaning(p.idx));
  const allTexts = phrases.map((p) => p.text);
  const ex: Exercise[] = [];

  const f = shuffle(focus, rnd);
  if (lesson.kind === "learn") {
    for (const p of f.slice(0, 4)) {
      ex.push({ kind: "intro", text: p.text, roman: p.roman, meaning: meaning(p.idx), emoji: p.emoji });
      ex.push({ kind: "mcq", prompt: "What does this mean?", question: p.text, roman: p.roman, speak: p.text, ...options(meaning(p.idx), allMeanings, rnd) });
    }
    const pairs = f.slice(0, 4).map((p) => ({ a: p.text, b: meaning(p.idx) }));
    ex.push({ kind: "match", pairs });
    const last = f[0];
    ex.push({ kind: "listen", audio: last.text, roman: last.roman, ...options(last.text, allTexts, rnd) });
  } else if (lesson.kind === "practice") {
    for (const p of f.slice(0, 3)) {
      ex.push({ kind: "mcq", prompt: `How do you say "${inline(p.idx)}"?`, question: p.emoji, ...options(p.text, allTexts, rnd) });
    }
    for (const p of f.slice(0, 2)) ex.push({ kind: "listen", audio: p.text, roman: p.roman, ...options(p.text, allTexts, rnd) });
    const multi = f.find((p) => tokenize(p.text, lang).tokens.length >= 2) ?? phrases.find((p) => tokenize(p.text, lang).tokens.length >= 3)!;
    const tk = tokenize(multi.text, lang);
    const extra = shuffle(reviewPool, rnd)
      .flatMap((p) => tokenize(p.text, lang).tokens)
      .filter((t) => !tk.tokens.includes(t))
      .slice(0, 3);
    ex.push({ kind: "build", prompt: meaning(multi.idx), answer: tk.tokens, tokens: shuffle([...tk.tokens, ...extra], rnd), joiner: tk.joiner });
    const typeP = f[1] ?? f[0];
    ex.push({ kind: "type", prompt: meaning(typeP.idx), answer: typeP.text, alts: typeP.roman ? [typeP.roman] : undefined, roman: typeP.roman });
    ex.push({ kind: "match", pairs: shuffle([...f, ...reviewPool], rnd).slice(0, 5).map((p) => ({ a: p.text, b: meaning(p.idx) })) });
  } else if (lesson.kind === "speak") {
    for (const p of f.slice(0, 4)) {
      ex.push({ kind: "intro", text: p.text, roman: p.roman, meaning: meaning(p.idx), emoji: p.emoji, note: "Tap the speaker, then repeat out loud." });
      ex.push({ kind: "speak", text: p.text, roman: p.roman, meaning: meaning(p.idx) });
    }
    const q = f[2] ?? f[0];
    ex.push({ kind: "listen", audio: q.text, roman: q.roman, ...options(q.text, allTexts, rnd) });
  } else {
    // boss checkpoint: mixed, harder, includes review from all earlier topics
    const mixed = shuffle([...f, ...shuffle(reviewPool, rnd).slice(0, 6)], rnd);
    mixed.slice(0, 3).forEach((p) => ex.push({ kind: "mcq", prompt: "Translate", question: p.text, roman: p.roman, speak: p.text, ...options(meaning(p.idx), allMeanings, rnd) }));
    mixed.slice(3, 5).forEach((p) => ex.push({ kind: "listen", audio: p.text, roman: p.roman, ...options(p.text, allTexts, rnd) }));
    ex.push({ kind: "match", pairs: mixed.slice(5, 10).map((p) => ({ a: p.text, b: meaning(p.idx) })) });
    const t = mixed[1];
    ex.push({ kind: "type", prompt: meaning(t.idx), answer: t.text, alts: t.roman ? [t.roman] : undefined, roman: t.roman });
    ex.push({ kind: "speak", text: mixed[2].text, roman: mixed[2].roman, meaning: meaning(mixed[2].idx) });
    const multi = mixed.find((p) => tokenize(p.text, lang).tokens.length >= 2);
    if (multi) {
      const tk = tokenize(multi.text, lang);
      const extra = reviewPool.flatMap((p) => tokenize(p.text, lang).tokens).filter((x) => !tk.tokens.includes(x)).slice(0, 3);
      ex.push({ kind: "build", prompt: meaning(multi.idx), answer: tk.tokens, tokens: shuffle([...tk.tokens, ...extra], rnd), joiner: tk.joiner });
    }
  }
  return ex;
}

/** Quick quiz questions for duels and rooms. */
export type ArenaKind = "meaning" | "say" | "listen" | "emoji" | "spell" | "script";

/** Misspells a word in a believable way (swap, drop or double a letter) for the spelling duel. */
function misspell(text: string, rnd: () => number) {
  const chars = Array.from(text);
  const letters = chars.map((c, i) => (/\p{L}/u.test(c) ? i : -1)).filter((i) => i >= 0);
  if (letters.length < 3) return text + (rnd() < 0.5 ? chars[chars.length - 1] : "");
  const i = letters[1 + Math.floor(rnd() * (letters.length - 2))];
  const r = rnd();
  const out = [...chars];
  if (r < 0.4 && i + 1 < out.length) [out[i], out[i + 1]] = [out[i + 1], out[i]];
  else if (r < 0.7) out.splice(i, 1);
  else out.splice(i, 0, out[i]);
  return out.join("");
}

function arenaQuestion(kind: ArenaKind, p: ReturnType<typeof getPhrases>[number], phrases: ReturnType<typeof getPhrases>, rnd: () => number): ArenaQuestion {
  const en = CONCEPTS[p.idx].en;
  switch (kind) {
    case "say": {
      const o = options(p.text, phrases.map((x) => x.text), rnd);
      return { prompt: `How do you say "${en}"?`, visual: p.emoji, ...o };
    }
    case "listen": {
      const o = options(en, CONCEPTS.map((c) => c.en), rnd);
      return { prompt: "🎧 What did you hear?", audio: p.text, ...o };
    }
    case "emoji": {
      const o = options(p.text, phrases.map((x) => x.text), rnd);
      return { prompt: "Which phrase matches the picture?", visual: p.emoji, ...o };
    }
    case "spell": {
      const wrong = new Set<string>();
      for (let k = 0; k < 12 && wrong.size < 3; k++) {
        const w = misspell(p.text, rnd);
        if (w !== p.text) wrong.add(w);
      }
      if (wrong.size < 3) return arenaQuestion("say", p, phrases, rnd);
      const opts = shuffle([p.text, ...wrong], rnd);
      return { prompt: `Which spelling of "${en}" is correct?`, options: opts, answer: opts.indexOf(p.text) };
    }
    case "script": {
      if (!p.roman) return arenaQuestion("spell", p, phrases, rnd);
      const o = options(p.text, phrases.map((x) => x.text), rnd);
      return { prompt: `Pick the script for "${p.roman}"`, hint: en, ...o };
    }
    default: {
      const o = options(en, CONCEPTS.map((c) => c.en), rnd);
      return { prompt: `What does "${p.text}" mean?`, hint: p.roman, ...o };
    }
  }
}

/** Question pattern per duel format. */
export function buildArenaQuestions(lang: string, seed: string, count = 10, format = "classic"): ArenaQuestion[] {
  const rnd = seeded(seed);
  const phrases = getPhrases(lang);
  const pool: typeof phrases = [];
  while (pool.length < count) pool.push(...shuffle(phrases, rnd));
  const picks = pool.slice(0, count);
  const all: ArenaKind[] = ["meaning", "say", "listen", "emoji", "spell", "script"];
  return picks.map((p, i) => {
    let kind: ArenaKind;
    switch (format) {
      case "listening":
        kind = "listen";
        break;
      case "translate":
        kind = "say";
        break;
      case "emoji":
        kind = "emoji";
        break;
      case "spelling":
        kind = p.roman ? "script" : "spell";
        break;
      case "mayhem":
        kind = all[Math.floor(rnd() * all.length)];
        break;
      default:
        kind = i % 2 === 1 ? "say" : "meaning";
    }
    return arenaQuestion(kind, p, phrases, rnd);
  });
}

/** Normalize for forgiving answer checking: lowercase, strip accents and punctuation. */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Similarity 0..1 (Levenshtein based) used for speaking and typing checks. */
export function similarity(a: string, b: string) {
  const x = normalize(a);
  const y = normalize(b);
  if (!x && !y) return 1;
  const m = x.length;
  const n = y.length;
  const d: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (x[i - 1] === y[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return 1 - d[n] / Math.max(m, n);
}
