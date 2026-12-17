import { sql, eq, and, gte, desc, inArray, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userLanguages, xpEvents, follows } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { handler, json } from "@/lib/api";

const SCOPES = ["global", "country", "region", "city", "college", "language", "friends"] as const;
type Scope = (typeof SCOPES)[number];

export const GET = handler(async (req: Request) => {
  const me = await requireUser();
  const p = new URL(req.url).searchParams;
  const scope = (SCOPES.includes(p.get("scope") as Scope) ? p.get("scope") : "global") as Scope;
  const period = p.get("period") === "week" ? "week" : "all";
  const metric = (["xp", "arena", "streak"].includes(p.get("metric") ?? "") ? p.get("metric") : "xp") as "xp" | "arena" | "streak";
  const lang = p.get("lang") || me.activeLanguage || "es";
  let value = p.get("value") ?? "";
  if (!value) {
    if (scope === "country") value = me.country;
    if (scope === "region") value = me.region;
    if (scope === "city") value = me.city;
    if (scope === "college") value = me.college;
  }

  const filters: SQL[] = [];
  if (scope === "country") filters.push(sql`lower(${users.country}) = lower(${value})`);
  if (scope === "region") filters.push(sql`lower(${users.region}) = lower(${value})`);
  if (scope === "city") filters.push(sql`lower(${users.city}) = lower(${value})`);
  if (scope === "college") filters.push(sql`lower(${users.college}) = lower(${value})`);
  if (scope === "friends") {
    const f = await db.select({ id: follows.followingId }).from(follows).where(eq(follows.followerId, me.id));
    filters.push(inArray(users.id, [me.id, ...f.map((x) => x.id)]));
  }
  if (["country", "region", "city", "college"].includes(scope) && !value) {
    return json({ scope, period, metric, value, rows: [], me: null, needsValue: true });
  }

  const cols = {
    id: users.id,
    username: users.username,
    name: users.name,
    avatar: users.avatar,
    avatarColor: users.avatarColor,
    country: users.country,
    college: users.college,
    ownedItems: users.ownedItems,
    streak: users.streak,
    arenaRating: users.arenaRating,
  };

  let rows: ({ id: string } & Record<string, unknown>)[] = [];
  if (metric === "arena" || metric === "streak") {
    const col = metric === "arena" ? users.arenaRating : users.streak;
    rows = await db
      .select({ ...cols, score: col })
      .from(users)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(col), users.createdAt)
      .limit(100);
  } else if (period === "week") {
    const since = new Date(Date.now() - 7 * 86_400_000);
    const evFilters: SQL[] = [gte(xpEvents.createdAt, since)];
    if (scope === "language") evFilters.push(eq(xpEvents.lang, lang));
    const score = sql<number>`coalesce(sum(${xpEvents.amount}), 0)::int`;
    rows = await db
      .select({ ...cols, score })
      .from(xpEvents)
      .innerJoin(users, eq(users.id, xpEvents.userId))
      .where(and(...evFilters, ...filters))
      .groupBy(users.id)
      .orderBy(desc(score))
      .limit(100);
  } else if (scope === "language") {
    rows = await db
      .select({ ...cols, score: userLanguages.xp, lessons: userLanguages.lessonsCompleted })
      .from(userLanguages)
      .innerJoin(users, eq(users.id, userLanguages.userId))
      .where(eq(userLanguages.lang, lang))
      .orderBy(desc(userLanguages.xp))
      .limit(100);
  } else {
    rows = await db
      .select({ ...cols, score: users.xp })
      .from(users)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(users.xp), users.createdAt)
      .limit(100);
  }
  const ranked = rows.map((r, i) => ({ ...r, rank: i + 1 }));
  const mine = ranked.find((r) => r.id === me.id) ?? null;
  return json({ scope, period, metric, value, lang, rows: ranked, me: mine });
});
