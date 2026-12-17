import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessonProgress, userLanguages, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json, todayStr } from "@/lib/api";
import { LESSON_MAP } from "@/lib/curriculum";
import { lessonXp, stars as starsFor, levelFromXp } from "@/lib/gamification";
import { awardXp, bumpDaily, checkBadges, ensureLanguage, localHour, touchStreak, tzFrom } from "@/lib/progress";
import { getLanguage } from "@/lib/languages";

const Body = z.object({
  lang: z.string(),
  lessonId: z.string(),
  accuracy: z.number().min(0).max(100),
  combo: z.number().int().min(0).max(100).default(0),
});

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const tz = tzFrom(req);
  const { lang, lessonId, accuracy, combo } = Body.parse(await req.json());
  const lesson = LESSON_MAP[lessonId];
  if (!lesson || !getLanguage(lang)) throw new HttpError(404, "Lesson not found");
  await ensureLanguage(u.id, lang);

  const levelBefore = levelFromXp(u.xp).level;
  const [prev] = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, u.id), eq(lessonProgress.lang, lang), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);
  const s = starsFor(accuracy);
  const firstTime = !prev;
  if (firstTime) {
    await db.insert(lessonProgress).values({ userId: u.id, lang, lessonId, stars: s, bestAccuracy: Math.round(accuracy) });
    await db
      .update(userLanguages)
      .set({ lessonsCompleted: sql`${userLanguages.lessonsCompleted} + 1` })
      .where(and(eq(userLanguages.userId, u.id), eq(userLanguages.lang, lang)));
  } else if (accuracy > prev.bestAccuracy) {
    await db
      .update(lessonProgress)
      .set({ stars: Math.max(prev.stars, s), bestAccuracy: Math.round(accuracy), completedAt: new Date() })
      .where(and(eq(lessonProgress.userId, u.id), eq(lessonProgress.lang, lang), eq(lessonProgress.lessonId, lessonId)));
  }

  // replays give half XP so the path stays the best way to grow
  const baseXp = lessonXp(lesson.kind, accuracy, combo);
  const xpGain = firstTime ? baseXp : Math.ceil(baseXp / 2);
  const streak = await touchStreak(u, tz);
  const awarded = await awardXp(u, xpGain, "lesson", lang, tz);
  const today = todayStr(tz);
  await bumpDaily(u.id, today, "lessons", 1);
  let gems = 0;
  if (accuracy >= 100) {
    await bumpDaily(u.id, today, "perfect", 1);
    await db.update(users).set({ perfectLessons: sql`${users.perfectLessons} + 1` }).where(eq(users.id, u.id));
  }
  if (lesson.kind === "boss" && firstTime) {
    gems = 20;
    await db.update(users).set({ gems: sql`${users.gems} + ${gems}` }).where(eq(users.id, u.id));
  }
  await db.update(users).set({ activeLanguage: lang }).where(eq(users.id, u.id));
  const newBadges = await checkBadges(u.id, localHour(tz));
  const levelAfter = levelFromXp(u.xp).level;
  return json({
    xp: awarded.xp,
    boosted: awarded.boosted,
    stars: s,
    gems,
    streak: streak.streak,
    streakExtended: streak.extended,
    frozeDays: streak.froze,
    levelUp: levelAfter > levelBefore ? levelAfter : null,
    newBadges,
  });
});
