import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userLanguages, userBadges, follows, duels } from "@/lib/db/schema";
import { getCurrentUser, publicUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { liveStreak } from "@/lib/progress";

export const GET = handler(async (_req: Request, ctx: { params: Promise<{ username: string }> }) => {
  const { username } = await ctx.params;
  const me = await getCurrentUser();
  const [u] = await db.select().from(users).where(eq(users.username, username.toLowerCase())).limit(1);
  if (!u) throw new HttpError(404, "Learner not found");
  const [langs, badges, followers, following, recentDuels, rankRow] = await Promise.all([
    db.select().from(userLanguages).where(eq(userLanguages.userId, u.id)).orderBy(desc(userLanguages.xp)),
    db.select().from(userBadges).where(eq(userBadges.userId, u.id)).orderBy(desc(userBadges.earnedAt)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, u.id)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followerId, u.id)),
    db
      .select()
      .from(duels)
      .where(and(eq(duels.status, "finished"), or(eq(duels.playerA, u.id), eq(duels.playerB, u.id))))
      .orderBy(desc(duels.createdAt))
      .limit(8),
    db.select({ n: sql<number>`count(*)::int` }).from(users).where(sql`${users.xp} > ${u.xp}`),
  ]);
  let isFollowing = false;
  if (me) {
    const [f] = await db.select().from(follows).where(and(eq(follows.followerId, me.id), eq(follows.followingId, u.id))).limit(1);
    isFollowing = !!f;
  }
  // resolve opponent names for duel history
  const oppIds = Array.from(new Set(recentDuels.map((d) => (d.playerA === u.id ? d.playerB : d.playerA)).filter(Boolean) as string[]));
  const opps = oppIds.length
    ? await db.select({ id: users.id, username: users.username, name: users.name, avatar: users.avatar }).from(users).where(inArray(users.id, oppIds))
    : [];
  const oppMap = Object.fromEntries(opps.map((o) => [o.id, o]));
  return json({
    user: { ...publicUser(u), streak: liveStreak(u) },
    languages: langs,
    badges,
    followers: followers[0]?.n ?? 0,
    following: following[0]?.n ?? 0,
    globalRank: (rankRow[0]?.n ?? 0) + 1,
    isMe: me?.id === u.id,
    isFollowing,
    duels: recentDuels.map((d) => {
      const mineA = d.playerA === u.id;
      const opp = d.isBot ? { username: "lingobot", name: "Lingo Bot", avatar: "🤖" } : oppMap[(mineA ? d.playerB : d.playerA) ?? ""];
      return { id: d.id, lang: d.lang, won: d.winner === u.id, draw: d.winner === "draw", my: mineA ? d.scoreA : d.scoreB, their: mineA ? d.scoreB : d.scoreA, opp, at: d.createdAt };
    }),
  });
});
