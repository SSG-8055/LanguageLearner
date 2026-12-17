import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, follows } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { checkBadges } from "@/lib/progress";

export const POST = handler(async (req: Request) => {
  const me = await requireUser();
  const { username, follow } = z.object({ username: z.string(), follow: z.boolean() }).parse(await req.json());
  const [u] = await db.select({ id: users.id }).from(users).where(eq(users.username, username.toLowerCase())).limit(1);
  if (!u) throw new HttpError(404, "Learner not found");
  if (u.id === me.id) throw new HttpError(400, "You can't follow yourself");
  if (follow) await db.insert(follows).values({ followerId: me.id, followingId: u.id }).onConflictDoNothing();
  else await db.delete(follows).where(and(eq(follows.followerId, me.id), eq(follows.followingId, u.id)));
  await checkBadges(me.id);
  return json({ ok: true });
});
