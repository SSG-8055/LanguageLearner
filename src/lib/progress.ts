import { and, eq, or, sql, count } from "drizzle-orm";
import { db } from "./db";
import { users, userLanguages, xpEvents, dailyStats, userBadges, ratings, follows, duels, type User } from "./db/schema";
import { BADGES, levelFromXp, type BadgeCtx } from "./gamification";
import { todayStr } from "./api";

type StatKey = "xp" | "lessons" | "perfect" | "voiceTurns" | "chatTurns" | "duelsWon" | "arenaGames";

function dayBefore(date: string) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string) {
  return Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86_400_000);
}

/**
 * Mark the user as active today. Handles streak growth, streak freezes and resets.
 * Returns info the UI can celebrate.
 */
export async function touchStreak(user: User, tzOffset: number) {
  const today = todayStr(tzOffset);
  if (user.lastActiveDate === today) return { streak: user.streak, extended: false, froze: 0 };
  let streak = 1;
  let freezes = user.streakFreezes;
  let froze = 0;
  if (user.lastActiveDate) {
    const gap = daysBetween(user.lastActiveDate, today);
    if (gap === 1) streak = user.streak + 1;
    else if (gap > 1) {
      const missed = gap - 1;
      if (missed <= freezes) {
        freezes -= missed;
        froze = missed;
        streak = user.streak + 1;
      }
    } else if (gap <= 0) streak = Math.max(1, user.streak);
  }
  const longest = Math.max(user.longestStreak, streak);
  await db.update(users).set({ streak, longestStreak: longest, lastActiveDate: today, streakFreezes: freezes }).where(eq(users.id, user.id));
  user.streak = streak;
  user.longestStreak = longest;
  user.lastActiveDate = today;
  user.streakFreezes = freezes;
  return { streak, extended: true, froze };
}

/** Current streak as displayed (0 if the user missed yesterday and has no freeze to cover it). */
export function liveStreak(user: Pick<User, "streak" | "lastActiveDate" | "streakFreezes">, tzOffset = 0) {
  if (!user.lastActiveDate) return 0;
  const today = todayStr(tzOffset);
  const gap = daysBetween(user.lastActiveDate, today);
  if (gap <= 1) return user.streak;
  return gap - 1 <= user.streakFreezes ? user.streak : 0;
}

export async function bumpDaily(userId: string, date: string, key: StatKey, by: number) {
  const col = {
    xp: dailyStats.xp,
    lessons: dailyStats.lessons,
    perfect: dailyStats.perfect,
    voiceTurns: dailyStats.voiceTurns,
    chatTurns: dailyStats.chatTurns,
    duelsWon: dailyStats.duelsWon,
    arenaGames: dailyStats.arenaGames,
  }[key];
  await db
    .insert(dailyStats)
    .values({ userId, date, [key]: by })
    .onConflictDoUpdate({ target: [dailyStats.userId, dailyStats.date], set: { [key]: sql`${col} + ${by}` } });
}

/** Give XP (respects the Double XP potion), update per-language XP and daily stats. */
export async function awardXp(user: User, amount: number, source: string, lang: string | null, tzOffset: number) {
  const boosted = user.xpBoostUntil && new Date(user.xpBoostUntil).getTime() > Date.now();
  const final = boosted ? amount * 2 : amount;
  await db.update(users).set({ xp: sql`${users.xp} + ${final}` }).where(eq(users.id, user.id));
  user.xp += final;
  await db.insert(xpEvents).values({ userId: user.id, amount: final, lang, source });
  if (lang) {
    await db
      .insert(userLanguages)
      .values({ userId: user.id, lang, xp: final })
      .onConflictDoUpdate({ target: [userLanguages.userId, userLanguages.lang], set: { xp: sql`${userLanguages.xp} + ${final}` } });
  }
  await bumpDaily(user.id, todayStr(tzOffset), "xp", final);
  return { xp: final, boosted: !!boosted };
}

/** Check every badge and grant the new ones. Returns newly earned badge ids. */
export async function checkBadges(userId: string, hour?: number): Promise<string[]> {
  const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) return [];
  const langs = await db.select().from(userLanguages).where(eq(userLanguages.userId, userId));
  const owned = await db.select({ id: userBadges.badgeId }).from(userBadges).where(eq(userBadges.userId, userId));
  const [rated] = await db.select({ c: count() }).from(ratings).where(eq(ratings.userId, userId));
  const [fol] = await db.select({ c: count() }).from(follows).where(eq(follows.followerId, userId));
  const have = new Set(owned.map((o) => o.id));
  const fw = await db
    .select({ format: duels.format, n: sql<number>`count(*)::int` })
    .from(duels)
    .where(and(eq(duels.status, "finished"), eq(duels.winner, userId)))
    .groupBy(duels.format);
  const [fp] = await db
    .select({ n: sql<number>`count(distinct ${duels.format})::int` })
    .from(duels)
    .where(and(eq(duels.status, "finished"), or(eq(duels.playerA, userId), eq(duels.playerB, userId))));
  const ctx: BadgeCtx = {
    xp: u.xp,
    streak: u.streak,
    longestStreak: u.longestStreak,
    languages: langs.length,
    lessons: langs.reduce((a, l) => a + l.lessonsCompleted, 0),
    maxLangLessons: langs.reduce((a, l) => Math.max(a, l.lessonsCompleted), 0),
    perfect: u.perfectLessons,
    duelsWon: u.duelsWon,
    duelsPlayed: u.duelsPlayed,
    roomsWon: u.roomsWon,
    voiceTurns: u.voiceTurns,
    arenaRating: u.arenaRating,
    rated: (rated?.c ?? 0) > 0,
    following: fol?.c ?? 0,
    hour: hour ?? 12,
    level: levelFromXp(u.xp).level,
    gems: u.gems,
    banners: u.ownedItems.filter((i) => i.startsWith("banner:")).length + 2,
    formatWins: Object.fromEntries(fw.map((r) => [r.format, r.n])),
    formatsPlayed: fp?.n ?? 0,
  };
  const fresh = BADGES.filter((b) => !have.has(b.id) && b.test(ctx)).map((b) => b.id);
  if (fresh.length) await db.insert(userBadges).values(fresh.map((badgeId) => ({ userId, badgeId }))).onConflictDoNothing();
  return fresh;
}

export async function ensureLanguage(userId: string, lang: string) {
  await db.insert(userLanguages).values({ userId, lang }).onConflictDoNothing();
}

export async function getDaily(userId: string, date: string) {
  const [d] = await db.select().from(dailyStats).where(and(eq(dailyStats.userId, userId), eq(dailyStats.date, date))).limit(1);
  return d ?? { userId, date, xp: 0, lessons: 0, perfect: 0, voiceTurns: 0, chatTurns: 0, duelsWon: 0, arenaGames: 0, claimed: [] as string[] };
}

export function tzFrom(req: Request) {
  const v = Number(req.headers.get("x-tz-offset") ?? "0");
  return Number.isFinite(v) && Math.abs(v) <= 900 ? v : 0;
}

export function localHour(tzOffset: number) {
  return new Date(Date.now() - tzOffset * 60_000).getUTCHours();
}

export { dayBefore };
