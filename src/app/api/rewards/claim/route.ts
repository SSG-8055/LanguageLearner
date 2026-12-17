import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { claimedRewards, users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { STREAK_REWARDS } from "@/lib/gamification";

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const { rewardId } = z.object({ rewardId: z.string() }).parse(await req.json());
  const r = STREAK_REWARDS.find((x) => x.id === rewardId);
  if (!r) throw new HttpError(404, "Reward not found");
  if (u.longestStreak < r.days) throw new HttpError(400, `Reach a ${r.days} day streak first`);
  const inserted = await db.insert(claimedRewards).values({ userId: u.id, rewardId }).onConflictDoNothing().returning();
  if (!inserted.length) throw new HttpError(400, "Already claimed");
  await db
    .update(users)
    .set({ gems: sql`${users.gems} + ${r.gems}`, streakFreezes: sql`LEAST(5, ${users.streakFreezes} + ${r.freezes})` })
    .where(eq(users.id, u.id));
  return json({ ok: true, gems: r.gems, freezes: r.freezes });
});
