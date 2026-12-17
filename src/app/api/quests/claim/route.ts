import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dailyStats, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json, todayStr } from "@/lib/api";
import { QUESTS } from "@/lib/gamification";
import { getDaily, tzFrom } from "@/lib/progress";

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const tz = tzFrom(req);
  const { questId } = z.object({ questId: z.string() }).parse(await req.json());
  const q = QUESTS.find((x) => x.id === questId);
  if (!q) throw new HttpError(404, "Quest not found");
  const date = todayStr(tz);
  const d = await getDaily(u.id, date);
  if (d.claimed.includes(questId)) throw new HttpError(400, "Already claimed today");
  if ((d[q.key] as number) < q.goal) throw new HttpError(400, "Quest not finished yet");
  await db
    .insert(dailyStats)
    .values({ userId: u.id, date, claimed: [questId] })
    .onConflictDoUpdate({ target: [dailyStats.userId, dailyStats.date], set: { claimed: [...d.claimed, questId] } });
  // bonus chest when all quests are done
  const allDone = QUESTS.every((x) => x.id === questId || d.claimed.includes(x.id));
  const gems = q.gems + (allDone ? 50 : 0);
  await db.update(users).set({ gems: sql`${users.gems} + ${gems}` }).where(and(eq(users.id, u.id)));
  return json({ ok: true, gems, chest: allDone });
});
