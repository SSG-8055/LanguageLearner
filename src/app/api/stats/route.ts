import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, ratings, lessonProgress } from "@/lib/db/schema";
import { handler, json } from "@/lib/api";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const [u] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
  const [l] = await db.select({ n: sql<number>`count(*)::int` }).from(lessonProgress);
  const [r] = await db.select({ avg: sql<number>`coalesce(avg(${ratings.stars}), 0)::float`, n: sql<number>`count(*)::int` }).from(ratings);
  return json({ learners: u?.n ?? 0, lessons: l?.n ?? 0, rating: Number(r?.avg ?? 0), ratings: r?.n ?? 0 });
});
