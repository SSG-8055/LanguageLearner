import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { duels, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { botState, finishDuel, formatOf, pointsFor, publicQuestions } from "@/lib/arena";
import { tzFrom } from "@/lib/progress";

type Ctx = { params: Promise<{ id: string }> };

async function load(id: string) {
  const [d] = await db.select().from(duels).where(eq(duels.id, id)).limit(1);
  if (!d) throw new HttpError(404, "Duel not found");
  return d;
}

async function view(id: string, meId: string, tz: number) {
  let d = await load(id);
  const total = d.questions.length;
  if (d.status === "active" && d.startedAt) {
    const bot = d.isBot ? botState(d.id, d.startedAt, total, 1000, false, d.format) : null;
    const pb = bot ? bot.progress : d.progressB;
    const timeout = Date.now() - d.startedAt.getTime() > total * formatOf(d.format).ms + 45_000;
    const aDone = d.progressA >= total;
    const bDone = pb >= total;
    if ((aDone && (bDone || d.isBot)) || (aDone && bDone) || timeout) {
      await finishDuel(d.id, tz);
      d = await load(id);
    }
  }
  const ids = [d.playerA, d.playerB].filter(Boolean) as string[];
  const people = await db
    .select({ id: users.id, username: users.username, name: users.name, avatar: users.avatar, avatarColor: users.avatarColor, arenaRating: users.arenaRating, country: users.country })
    .from(users)
    .where(inArray(users.id, ids));
  const pm = Object.fromEntries(people.map((p) => [p.id, p]));
  const botPlayer = { id: "bot", username: "lingobot", name: "Lingo Bot", avatar: "🤖", avatarColor: "cyan", arenaRating: 1000, country: "Cyberspace" };
  const bot = d.isBot && d.startedAt ? (d.status === "finished" ? { progress: total, score: d.scoreB } : botState(d.id, d.startedAt, total, 1000, false, d.format)) : null;
  const iAmA = d.playerA === meId;
  const iAmB = d.playerB === meId;
  if (!iAmA && !iAmB && !(d.status === "waiting" && !d.inviteUsername)) {
    // spectators allowed only for finished duels
    if (d.status !== "finished") throw new HttpError(403, "This duel is private");
  }
  const A = { ...pm[d.playerA], score: d.scoreA, progress: d.progressA };
  const B = d.isBot ? { ...botPlayer, score: bot?.score ?? 0, progress: bot?.progress ?? 0 } : d.playerB ? { ...pm[d.playerB], score: d.scoreB, progress: d.progressB } : null;
  return {
    id: d.id,
    lang: d.lang,
    status: d.status,
    isBot: d.isBot,
    winner: d.winner,
    ratingDelta: iAmA ? d.ratingDelta : -d.ratingDelta,
    startedAt: d.startedAt,
    questionMs: formatOf(d.format).ms,
    format: formatOf(d.format),
    questions: d.status === "waiting" ? [] : publicQuestions(d.questions),
    answers: d.status === "finished" ? d.questions.map((q) => q.answer) : undefined,
    me: iAmB ? B : A,
    opponent: iAmB ? A : B,
    iAmA,
    meId,
  };
}

export const GET = handler(async (req: Request, ctx: Ctx) => {
  const me = await requireUser();
  const { id } = await ctx.params;
  return json(await view(id, me.id, tzFrom(req)));
});

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("answer"), q: z.number().int().min(0), choice: z.number().int().min(-1), ms: z.number().min(0).max(60_000) }),
  z.object({ action: z.literal("join") }),
  z.object({ action: z.literal("bot") }),
  z.object({ action: z.literal("cancel") }),
]);

export const POST = handler(async (req: Request, ctx: Ctx) => {
  const me = await requireUser();
  const tz = tzFrom(req);
  const { id } = await ctx.params;
  const body = Body.parse(await req.json());
  const d = await load(id);

  if (body.action === "join") {
    if (d.status !== "waiting") throw new HttpError(400, "This duel already started");
    if (d.playerA === me.id) throw new HttpError(400, "Waiting for an opponent");
    if (d.inviteUsername && d.inviteUsername !== me.username) throw new HttpError(403, "This invite is for someone else");
    await db.update(duels).set({ playerB: me.id, status: "active", startedAt: new Date() }).where(and(eq(duels.id, id), eq(duels.status, "waiting")));
    return json(await view(id, me.id, tz));
  }
  if (body.action === "bot") {
    if (d.playerA !== me.id || d.status !== "waiting") throw new HttpError(400, "Can't switch now");
    await db.update(duels).set({ isBot: true, status: "active", startedAt: new Date(), inviteUsername: null }).where(and(eq(duels.id, id), eq(duels.status, "waiting")));
    return json(await view(id, me.id, tz));
  }
  if (body.action === "cancel") {
    if (d.playerA !== me.id || d.status !== "waiting") throw new HttpError(400, "Can't cancel now");
    await db.delete(duels).where(eq(duels.id, id));
    return json({ ok: true });
  }
  // answer
  if (d.status !== "active") throw new HttpError(400, "Duel is not active");
  const isA = d.playerA === me.id;
  if (!isA && d.playerB !== me.id) throw new HttpError(403, "You are not in this duel");
  const progress = isA ? d.progressA : d.progressB;
  if (body.q !== progress) throw new HttpError(409, "Out of sync");
  const q = d.questions[body.q];
  if (!q) throw new HttpError(400, "No such question");
  const correct = body.choice === q.answer;
  const fmt = formatOf(d.format);
  const pts = pointsFor(correct, body.ms, fmt.id);
  // Sudden death: a wrong answer ends your run right away.
  const nextP = fmt.suddenDeath && !correct ? d.questions.length : progress + 1;
  if (isA) {
    await db.update(duels).set({ progressA: nextP, scoreA: d.scoreA + pts, timeA: d.timeA + Math.round(body.ms) }).where(and(eq(duels.id, id), eq(duels.progressA, progress)));
  } else {
    await db.update(duels).set({ progressB: nextP, scoreB: d.scoreB + pts, timeB: d.timeB + Math.round(body.ms) }).where(and(eq(duels.id, id), eq(duels.progressB, progress)));
  }
  return json({ correct, answer: q.answer, points: pts, eliminated: nextP >= d.questions.length && nextP !== progress + 1, state: await view(id, me.id, tz) });
});
