import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userLanguages } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { getLanguage } from "@/lib/languages";
import { STAGES } from "@/lib/curriculum";
import { checkBadges } from "@/lib/progress";

const Body = z.object({ lang: z.string(), startStage: z.number().int().min(0).max(6).default(0) });

/** Add a language (or switch to it). startStage lets learners who already know some of the language skip ahead. */
export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const { lang, startStage } = Body.parse(await req.json());
  if (!getLanguage(lang)) throw new HttpError(400, "Unknown language");
  const unlocked = startStage > 0 ? STAGES[startStage].units[0].lessons[0].globalIndex : 0;
  await db.insert(userLanguages).values({ userId: u.id, lang, unlocked }).onConflictDoNothing();
  if (startStage > 0) {
    await db.update(userLanguages).set({ unlocked }).where(and(eq(userLanguages.userId, u.id), eq(userLanguages.lang, lang)));
  }
  await db.update(users).set({ activeLanguage: lang }).where(eq(users.id, u.id));
  const newBadges = await checkBadges(u.id);
  return json({ ok: true, newBadges });
});
