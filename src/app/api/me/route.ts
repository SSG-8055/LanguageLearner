import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userLanguages, userBadges, claimedRewards, lessonProgress } from "@/lib/db/schema";
import { requireUser, selfUser, HttpError } from "@/lib/auth";
import { handler, json, todayStr } from "@/lib/api";
import { getDaily, liveStreak, tzFrom } from "@/lib/progress";
import { getLanguage } from "@/lib/languages";
import { BASE_AVATARS, MYTHIC_AVATARS, AVATAR_COLORS, TITLES_FREE, SHOP_ITEMS, unlockedBanners } from "@/lib/gamification";

export const GET = handler(async (req: Request) => {
  const u = await requireUser();
  const tz = tzFrom(req);
  const [langs, badges, rewards, daily] = await Promise.all([
    db.select().from(userLanguages).where(eq(userLanguages.userId, u.id)).orderBy(desc(userLanguages.xp)),
    db.select().from(userBadges).where(eq(userBadges.userId, u.id)),
    db.select().from(claimedRewards).where(eq(claimedRewards.userId, u.id)),
    getDaily(u.id, todayStr(tz)),
  ]);
  return json({
    user: { ...selfUser(u), streak: liveStreak(u, tz) },
    languages: langs,
    badges,
    claimedRewards: rewards.map((r) => r.rewardId),
    daily,
  });
});

const Patch = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  bio: z.string().trim().max(200).optional(),
  avatar: z.string().max(16).optional(),
  avatarColor: z.enum(AVATAR_COLORS).optional(),
  country: z.string().trim().max(60).optional(),
  region: z.string().trim().max(60).optional(),
  city: z.string().trim().max(60).optional(),
  college: z.string().trim().max(100).optional(),
  nativeLanguage: z.string().max(5).optional(),
  dailyGoal: z.number().int().min(10).max(500).optional(),
  title: z.string().max(40).optional(),
  banner: z.string().max(30).optional(),
  activeLanguage: z.string().max(5).optional(),
  onboarded: z.boolean().optional(),
});

export const PATCH = handler(async (req: Request) => {
  const u = await requireUser();
  const body = Patch.parse(await req.json());
  if (body.avatar) {
    const ok = BASE_AVATARS.includes(body.avatar) || (MYTHIC_AVATARS.includes(body.avatar) && u.ownedItems.includes("avatar-pack"));
    if (!ok) throw new HttpError(400, "That avatar is locked.");
  }
  if (body.title) {
    const owned = SHOP_ITEMS.filter((i) => i.id.startsWith("title-") && u.ownedItems.includes(i.id)).map((i) => i.name.replace("Title: ", ""));
    if (![...TITLES_FREE, ...owned].includes(body.title)) throw new HttpError(400, "That title is locked.");
  }
  if (body.banner) {
    const mine = await db.select({ id: userBadges.badgeId }).from(userBadges).where(eq(userBadges.userId, u.id));
    if (!unlockedBanners(u.ownedItems, mine.map((m) => m.id)).includes(body.banner)) throw new HttpError(400, "That banner is locked.");
  }
  if (body.activeLanguage) {
    if (!getLanguage(body.activeLanguage)) throw new HttpError(400, "Unknown language");
    await db.insert(userLanguages).values({ userId: u.id, lang: body.activeLanguage }).onConflictDoNothing();
  }
  if (body.nativeLanguage && !getLanguage(body.nativeLanguage)) throw new HttpError(400, "Unknown language");
  await db.update(users).set(body).where(eq(users.id, u.id));
  return json({ ok: true });
});

export const DELETE = handler(async () => {
  const u = await requireUser();
  await db.delete(lessonProgress).where(eq(lessonProgress.userId, u.id));
  await db.delete(users).where(eq(users.id, u.id));
  return json({ ok: true });
});
