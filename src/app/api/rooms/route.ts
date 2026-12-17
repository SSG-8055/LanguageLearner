import { z } from "zod";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { rooms, roomPlayers, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { buildArenaQuestions } from "@/lib/curriculum";
import { getLanguage } from "@/lib/languages";
import { formatOf } from "@/lib/arena";

function code() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => chars[b % chars.length]).join("");
}

export const GET = handler(async () => {
  await requireUser();
  const since = new Date(Date.now() - 30 * 60_000);
  const list = await db
    .select({
      code: rooms.code,
      name: rooms.name,
      lang: rooms.lang,
      format: rooms.format,
      status: rooms.status,
      host: users.username,
      hostAvatar: users.avatar,
      players: sql<number>`(select count(*)::int from ${roomPlayers} where ${roomPlayers.roomCode} = ${rooms.code})`,
    })
    .from(rooms)
    .innerJoin(users, eq(users.id, rooms.hostId))
    .where(and(eq(rooms.isPublic, true), eq(rooms.status, "lobby"), gte(rooms.createdAt, since)))
    .orderBy(desc(rooms.createdAt))
    .limit(30);
  return json({ rooms: list });
});

export const POST = handler(async (req: Request) => {
  const me = await requireUser();
  const body = z
    .object({ lang: z.string(), name: z.string().trim().max(40).default(""), isPublic: z.boolean().default(true), rounds: z.number().int().min(5).max(20).optional(), format: z.string().default("classic") })
    .parse(await req.json());
  const language = getLanguage(body.lang);
  if (!language) throw new HttpError(400, "Unknown language");
  const c = code();
  await db.insert(rooms).values({
    code: c,
    name: body.name || `${me.name.split(" ")[0]}'s ${language.name} room`,
    hostId: me.id,
    lang: body.lang,
    isPublic: body.isPublic,
    format: formatOf(body.format).id,
    questions: buildArenaQuestions(body.lang, `room:${c}`, body.rounds ?? formatOf(body.format).count, formatOf(body.format).id),
  });
  await db.insert(roomPlayers).values({ roomCode: c, userId: me.id });
  return json({ code: c });
});
