import { z } from "zod";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { rooms, roomPlayers, roomMessages, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json, todayStr } from "@/lib/api";
import { formatOf, pointsFor, publicQuestions } from "@/lib/arena";
import { awardXp, bumpDaily, checkBadges, tzFrom } from "@/lib/progress";

type Ctx = { params: Promise<{ code: string }> };
const MAX_PLAYERS = 12;

async function load(code: string) {
  const [r] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase())).limit(1);
  if (!r) throw new HttpError(404, "Room not found. Check the code!");
  return r;
}

async function finishRoom(code: string, tz: number) {
  const done = await db.update(rooms).set({ status: "finished" }).where(and(eq(rooms.code, code), eq(rooms.status, "active"))).returning();
  if (!done.length) return;
  const room = done[0];
  const ps = await db.select().from(roomPlayers).where(eq(roomPlayers.roomCode, code)).orderBy(desc(roomPlayers.score));
  const today = todayStr(tz);
  const xpByRank = [40, 25, 15];
  for (let i = 0; i < ps.length; i++) {
    const [u] = await db.select().from(users).where(eq(users.id, ps[i].userId)).limit(1);
    if (!u) continue;
    if (i === 0 && ps.length > 1 && ps[0].score > ps[1].score) {
      await db.update(users).set({ roomsWon: sql`${users.roomsWon} + 1`, gems: sql`${users.gems} + 20` }).where(eq(users.id, u.id));
    }
    await awardXp(u, xpByRank[i] ?? 10, "room", room.lang, tz);
    await bumpDaily(u.id, today, "arenaGames", 1);
    await checkBadges(u.id);
  }
}

async function view(code: string, meId: string, tz: number) {
  let r = await load(code);
  if (r.status === "active" && r.startedAt) {
    const ps = await db.select().from(roomPlayers).where(eq(roomPlayers.roomCode, r.code));
    const allDone = ps.length > 0 && ps.every((p) => p.finished);
    const timeout = Date.now() - r.startedAt.getTime() > r.questions.length * formatOf(r.format).ms + 30_000;
    if (allDone || timeout) {
      await finishRoom(r.code, tz);
      r = await load(code);
    }
  }
  const players = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      avatar: users.avatar,
      avatarColor: users.avatarColor,
      score: roomPlayers.score,
      progress: roomPlayers.progress,
      finished: roomPlayers.finished,
    })
    .from(roomPlayers)
    .innerJoin(users, eq(users.id, roomPlayers.userId))
    .where(eq(roomPlayers.roomCode, r.code))
    .orderBy(desc(roomPlayers.score), asc(roomPlayers.joinedAt));
  const messages = await db
    .select({ id: roomMessages.id, text: roomMessages.text, at: roomMessages.createdAt, username: users.username, avatar: users.avatar })
    .from(roomMessages)
    .innerJoin(users, eq(users.id, roomMessages.userId))
    .where(eq(roomMessages.roomCode, r.code))
    .orderBy(desc(roomMessages.id))
    .limit(40);
  const me = players.find((p) => p.id === meId);
  return {
    code: r.code,
    name: r.name,
    lang: r.lang,
    status: r.status,
    isHost: r.hostId === meId,
    hostId: r.hostId,
    startedAt: r.startedAt,
    questionMs: formatOf(r.format).ms,
    format: formatOf(r.format),
    questions: r.status === "lobby" ? [] : publicQuestions(r.questions),
    answers: r.status === "finished" ? r.questions.map((q) => q.answer) : undefined,
    players,
    joined: !!me,
    myProgress: me?.progress ?? 0,
    messages: messages.reverse(),
  };
}

export const GET = handler(async (req: Request, ctx: Ctx) => {
  const me = await requireUser();
  const { code } = await ctx.params;
  return json(await view(code, me.id, tzFrom(req)));
});

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("join") }),
  z.object({ action: z.literal("leave") }),
  z.object({ action: z.literal("start") }),
  z.object({ action: z.literal("chat"), text: z.string().trim().min(1).max(200) }),
  z.object({ action: z.literal("answer"), q: z.number().int().min(0), choice: z.number().int().min(-1), ms: z.number().min(0).max(60_000) }),
]);

export const POST = handler(async (req: Request, ctx: Ctx) => {
  const me = await requireUser();
  const tz = tzFrom(req);
  const { code: raw } = await ctx.params;
  const r = await load(raw);
  const body = Body.parse(await req.json());
  const [mine] = await db.select().from(roomPlayers).where(and(eq(roomPlayers.roomCode, r.code), eq(roomPlayers.userId, me.id))).limit(1);

  if (body.action === "join") {
    if (!mine) {
      if (r.status !== "lobby") throw new HttpError(400, "This room already started");
      const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(roomPlayers).where(eq(roomPlayers.roomCode, r.code));
      if (n >= MAX_PLAYERS) throw new HttpError(400, "Room is full");
      await db.insert(roomPlayers).values({ roomCode: r.code, userId: me.id }).onConflictDoNothing();
    }
  } else if (body.action === "leave") {
    if (mine && r.status === "lobby") {
      await db.delete(roomPlayers).where(and(eq(roomPlayers.roomCode, r.code), eq(roomPlayers.userId, me.id)));
      if (r.hostId === me.id) {
        const [next] = await db.select().from(roomPlayers).where(eq(roomPlayers.roomCode, r.code)).orderBy(asc(roomPlayers.joinedAt)).limit(1);
        if (next) await db.update(rooms).set({ hostId: next.userId }).where(eq(rooms.code, r.code));
        else await db.delete(rooms).where(eq(rooms.code, r.code));
      }
    }
    return json({ ok: true });
  } else if (body.action === "start") {
    if (r.hostId !== me.id) throw new HttpError(403, "Only the host can start");
    if (r.status !== "lobby") throw new HttpError(400, "Already started");
    await db.update(rooms).set({ status: "active", startedAt: new Date(Date.now() + 3000) }).where(eq(rooms.code, r.code));
  } else if (body.action === "chat") {
    if (!mine) throw new HttpError(403, "Join the room to chat");
    await db.insert(roomMessages).values({ roomCode: r.code, userId: me.id, text: body.text });
  } else if (body.action === "answer") {
    if (!mine) throw new HttpError(403, "Join the room first");
    if (r.status !== "active") throw new HttpError(400, "Room is not running");
    if (body.q !== mine.progress) throw new HttpError(409, "Out of sync");
    const q = r.questions[body.q];
    if (!q) throw new HttpError(400, "No such question");
    const correct = body.choice === q.answer;
    const fmt = formatOf(r.format);
    const pts = pointsFor(correct, body.ms, fmt.id);
    const nextP = fmt.suddenDeath && !correct ? r.questions.length : mine.progress + 1;
    const finished = nextP >= r.questions.length;
    await db
      .update(roomPlayers)
      .set({ progress: nextP, score: mine.score + pts, finished })
      .where(and(eq(roomPlayers.roomCode, r.code), eq(roomPlayers.userId, me.id), eq(roomPlayers.progress, mine.progress)));
    return json({ correct, answer: q.answer, points: pts, state: await view(r.code, me.id, tz) });
  }
  return json(await view(r.code, me.id, tz));
});
