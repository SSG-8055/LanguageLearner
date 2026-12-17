import { z } from "zod";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { ratings, users } from "@/lib/db/schema";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { checkBadges } from "@/lib/progress";

export const GET = handler(async () => {
  const me = await getCurrentUser();
  const [agg] = await db.select({ avg: sql<number>`coalesce(avg(${ratings.stars}), 0)::float`, n: sql<number>`count(*)::int` }).from(ratings);
  const dist = await db.select({ stars: ratings.stars, n: sql<number>`count(*)::int` }).from(ratings).groupBy(ratings.stars);
  const recent = await db
    .select({ stars: ratings.stars, review: ratings.review, createdAt: ratings.createdAt, name: users.name, username: users.username, avatar: users.avatar, avatarColor: users.avatarColor, country: users.country })
    .from(ratings)
    .innerJoin(users, eq(users.id, ratings.userId))
    .where(sql`length(${ratings.review}) > 0`)
    .orderBy(desc(ratings.createdAt))
    .limit(24);
  let mine = null;
  if (me) [mine] = await db.select().from(ratings).where(eq(ratings.userId, me.id)).limit(1);
  return json({ average: Number(agg?.avg ?? 0), count: agg?.n ?? 0, distribution: Object.fromEntries(dist.map((d) => [d.stars, d.n])), recent, mine: mine ?? null });
});

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const body = z.object({ stars: z.number().int().min(1).max(5), review: z.string().trim().max(500).default("") }).parse(await req.json());
  await db
    .insert(ratings)
    .values({ userId: u.id, ...body })
    .onConflictDoUpdate({ target: ratings.userId, set: { ...body, createdAt: new Date() } });
  const newBadges = await checkBadges(u.id);
  return json({ ok: true, newBadges });
});
