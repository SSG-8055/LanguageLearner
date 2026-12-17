import { and, eq, sql } from "drizzle-orm";
import { db } from "./db";
import { duels, users, type ArenaQuestion } from "./db/schema";
import { awardXp, bumpDaily, checkBadges } from "./progress";
import { todayStr } from "./api";
import { seeded } from "./curriculum";

export const QUESTION_MS = 12_000;

export { DUEL_FORMATS, FORMAT_MAP, formatOf, type DuelFormat } from "./arena-formats";
import { formatOf } from "./arena-formats";

export function pointsFor(correct: boolean, ms: number, format?: string | null) {
  if (!correct) return 0;
  const f = formatOf(format);
  const speed = Math.max(0, Math.min(1, 1 - ms / f.ms));
  return Math.round((100 + speed * 50) * f.mult);
}

/** Questions sent to the browser never include the answer index. */
export function publicQuestions(qs: ArenaQuestion[]) {
  return qs.map((q) => ({ prompt: q.prompt, options: q.options, hint: q.hint, audio: q.audio, visual: q.visual }));
}

/** Bot answers one question every 3 to 6 seconds, with accuracy depending on the opponent's rating. */
export function botState(duelId: string, startedAt: Date, total: number, oppRating: number, full = false, format?: string | null) {
  const f = formatOf(format);
  const rnd = seeded(`bot:${duelId}`);
  const elapsed = full ? Number.MAX_SAFE_INTEGER : Date.now() - startedAt.getTime();
  const acc = Math.max(0.55, Math.min(0.9, 0.5 + (oppRating - 900) / 1000));
  let t = 1500;
  let progress = 0;
  let score = 0;
  let time = 0;
  for (let i = 0; i < total; i++) {
    const ms = Math.min(f.ms - 300, f.ms * (0.25 + rnd() * 0.3));
    const correct = rnd() < acc;
    t += ms;
    if (t > elapsed) break;
    progress++;
    time += ms;
    score += pointsFor(correct, ms, f.id);
    if (f.suddenDeath && !correct) {
      progress = total;
      break;
    }
  }
  return { progress, score, time };
}

function elo(ra: number, rb: number, sa: number, k = 32) {
  const ea = 1 / (1 + 10 ** ((rb - ra) / 400));
  return Math.round(k * (sa - ea));
}

/** Finish a duel exactly once: decide winner, move ratings, give XP. */
export async function finishDuel(id: string, tz: number) {
  const [d] = await db.select().from(duels).where(eq(duels.id, id)).limit(1);
  if (!d || d.status !== "active") return;
  let scoreB = d.scoreB;
  if (d.isBot && d.startedAt) scoreB = botState(d.id, d.startedAt, d.questions.length, 1000, true, d.format).score;
  const winner = d.scoreA === scoreB ? "draw" : d.scoreA > scoreB ? d.playerA : d.isBot ? "bot" : d.playerB!;
  const [a] = await db.select().from(users).where(eq(users.id, d.playerA)).limit(1);
  const [b] = d.playerB ? await db.select().from(users).where(eq(users.id, d.playerB)).limit(1) : [null];
  const sa = winner === "draw" ? 0.5 : winner === d.playerA ? 1 : 0;
  const delta = elo(a.arenaRating, b?.arenaRating ?? 1000, sa, d.isBot ? 16 : 32);
  const done = await db
    .update(duels)
    .set({ status: "finished", winner, scoreB, ratingDelta: delta })
    .where(and(eq(duels.id, id), eq(duels.status, "active")))
    .returning({ id: duels.id });
  if (!done.length) return;
  const today = todayStr(tz);
  const settle = async (u: typeof a, won: boolean, d2: number) => {
    await db
      .update(users)
      .set({
        arenaRating: sql`GREATEST(100, ${users.arenaRating} + ${d2})`,
        duelsPlayed: sql`${users.duelsPlayed} + 1`,
        duelsWon: won ? sql`${users.duelsWon} + 1` : users.duelsWon,
        gems: won ? sql`${users.gems} + 10` : users.gems,
      })
      .where(eq(users.id, u.id));
    await awardXp(u, won ? formatOf(d.format).xpWin : 10, "duel", d.lang, tz);
    await bumpDaily(u.id, today, "arenaGames", 1);
    if (won) await bumpDaily(u.id, today, "duelsWon", 1);
    await checkBadges(u.id);
  };
  await settle(a, winner === d.playerA, delta);
  if (b) await settle(b, winner === b.id, -delta);
}
