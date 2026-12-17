/** Duel formats. Pure data, safe to import in the browser and on the server. */
export type DuelFormat = {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  count: number;
  ms: number;
  /** multiplies points, so harder formats are worth more */
  mult: number;
  /** one wrong answer ends your run */
  suddenDeath?: boolean;
  color: string;
  xpWin: number;
};

export const DUEL_FORMATS: DuelFormat[] = [
  { id: "classic", name: "Classic", emoji: "⚔️", desc: "10 mixed questions, 12s each. The original.", count: 10, ms: 12_000, mult: 1, color: "lime", xpWin: 25 },
  { id: "blitz", name: "Blitz", emoji: "⚡", desc: "15 rapid-fire questions, only 5 seconds each. Speed is everything.", count: 15, ms: 5_000, mult: 1.3, color: "amber", xpWin: 30 },
  { id: "listening", name: "Ear Battle", emoji: "🎧", desc: "Hear a native voice, pick what it said. No reading allowed.", count: 10, ms: 12_000, mult: 1.2, color: "cyan", xpWin: 30 },
  { id: "translate", name: "Translator", emoji: "🔁", desc: "Every question: say it in the target language. Pure recall.", count: 10, ms: 10_000, mult: 1.2, color: "iris", xpWin: 30 },
  { id: "emoji", name: "Emoji Rush", emoji: "😜", desc: "Match the emoji to the right phrase as fast as you can.", count: 12, ms: 7_000, mult: 1.1, color: "pink", xpWin: 25 },
  { id: "spelling", name: "Spelling Bee", emoji: "🐝", desc: "Spot the correct spelling or script among sneaky fakes.", count: 10, ms: 10_000, mult: 1.2, color: "amber", xpWin: 30 },
  { id: "sudden", name: "Sudden Death", emoji: "💀", desc: "20 questions. One wrong answer and you're out. Survive longest.", count: 20, ms: 10_000, mult: 1.5, suddenDeath: true, color: "coral", xpWin: 40 },
  { id: "mayhem", name: "Mayhem", emoji: "🎲", desc: "Every question type, shuffled. Listening, spelling, emoji, all of it.", count: 12, ms: 10_000, mult: 1.4, color: "pink", xpWin: 35 },
];
export const FORMAT_MAP = Object.fromEntries(DUEL_FORMATS.map((f) => [f.id, f])) as Record<string, DuelFormat>;
export const formatOf = (id?: string | null) => FORMAT_MAP[id ?? "classic"] ?? DUEL_FORMATS[0];

