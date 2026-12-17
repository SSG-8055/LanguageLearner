import { z } from "zod";
import { and, desc, eq, gte, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { duels, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json, newId } from "@/lib/api";
import { buildArenaQuestions } from "@/lib/curriculum";
import { getLanguage } from "@/lib/languages";
import { formatOf } from "@/lib/arena";

const Body = z.object({ lang: z.string(), mode: z.enum(["random", "friend", "bot"]), username: z.string().optional(), format: z.string().default("classic") });

export const POST = handler(async (req: Request) => {
  const me = await requireUser();
  const { lang, mode, username, format: rawFormat } = Body.parse(await req.json());
  const format = formatOf(rawFormat);
  if (!getLanguage(lang)) throw new HttpError(400, "Unknown language");

  if (mode === "random") {
    const fresh = new Date(Date.now() - 60_000);
    const [open] = await db
      .select()
      .from(duels)
      .where(and(eq(duels.status, "waiting"), eq(duels.lang, lang), isNull(duels.inviteUsername), eq(duels.format, format.id), ne(duels.playerA, me.id), gte(duels.createdAt, fresh)))
      .orderBy(duels.createdAt)
      .limit(1);
    if (open) {
      const joined = await db
        .update(duels)
        .set({ playerB: me.id, status: "active", startedAt: new Date() })
        .where(and(eq(duels.id, open.id), eq(duels.status, "waiting")))
        .returning({ id: duels.id });
      if (joined.length) return json({ id: open.id });
    }
  }
  let invite: string | null = null;
  if (mode === "friend") {
    if (!username) throw new HttpError(400, "Enter your friend's username");
    const [f] = await db.select({ id: users.id }).from(users).where(eq(users.username, username.toLowerCase().replace(/^@/, ""))).limit(1);
    if (!f) throw new HttpError(404, "No learner with that username");
    if (f.id === me.id) throw new HttpError(400, "You can't duel yourself... yet");
    invite = username.toLowerCase().replace(/^@/, "");
  }
  const id = newId(10);
  const bot = mode === "bot";
  await db.insert(duels).values({
    id,
    lang,
    playerA: me.id,
    isBot: bot,
    format: format.id,
    inviteUsername: invite,
    questions: buildArenaQuestions(lang, id, format.count, format.id),
    status: bot ? "active" : "waiting",
    startedAt: bot ? new Date() : null,
  });
  return json({ id });
});

/** Pending invites for me and my recent duels. */
export const GET = handler(async () => {
  const me = await requireUser();
  const since = new Date(Date.now() - 10 * 60_000);
  const invites = await db
    .select({ id: duels.id, lang: duels.lang, format: duels.format, from: users.username, fromName: users.name, avatar: users.avatar })
    .from(duels)
    .innerJoin(users, eq(users.id, duels.playerA))
    .where(and(eq(duels.status, "waiting"), eq(duels.inviteUsername, me.username), gte(duels.createdAt, since)))
    .orderBy(desc(duels.createdAt))
    .limit(10);
  const recent = await db
    .select()
    .from(duels)
    .where(and(eq(duels.status, "finished"), or(eq(duels.playerA, me.id), eq(duels.playerB, me.id))))
    .orderBy(desc(duels.createdAt))
    .limit(10);
  return json({
    invites,
    recent: recent.map((d) => {
      const a = d.playerA === me.id;
      return { id: d.id, lang: d.lang, format: d.format, isBot: d.isBot, won: d.winner === me.id, draw: d.winner === "draw", my: a ? d.scoreA : d.scoreB, their: a ? d.scoreB : d.scoreA, delta: a ? d.ratingDelta : -d.ratingDelta };
    }),
  });
});
