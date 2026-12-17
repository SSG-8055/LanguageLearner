import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessonProgress } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { handler, json } from "@/lib/api";

export const GET = handler(async (req: Request) => {
  const u = await requireUser();
  const lang = new URL(req.url).searchParams.get("lang") ?? u.activeLanguage ?? "es";
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId, stars: lessonProgress.stars, bestAccuracy: lessonProgress.bestAccuracy })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, u.id), eq(lessonProgress.lang, lang)));
  return json({ lang, done: Object.fromEntries(rows.map((r) => [r.lessonId, { stars: r.stars, acc: r.bestAccuracy }])) });
});
