import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userLanguages } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { handler, todayStr } from "@/lib/api";
import { AiError, aiConfigured, offlineReply, streamChat, tutorSystemPrompt } from "@/lib/ai";
import { awardXp, bumpDaily, checkBadges, localHour, touchStreak, tzFrom } from "@/lib/progress";
import { proficiency } from "@/lib/curriculum";
import { and } from "drizzle-orm";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(40),
  mode: z.enum(["tutor", "chat", "roleplay", "lesson"]).default("tutor"),
  target: z.string().max(5).optional(),
  voice: z.boolean().default(false),
  scenario: z.string().max(300).optional(),
  lessonTopic: z.string().max(120).optional(),
});

export const runtime = "nodejs";

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const tz = tzFrom(req);
  const body = Body.parse(await req.json());
  const target = body.target || u.activeLanguage || "es";
  const [ul] = await db.select().from(userLanguages).where(and(eq(userLanguages.userId, u.id), eq(userLanguages.lang, target))).limit(1);
  const level = proficiency(ul?.lessonsCompleted ?? 0).label;

  // reward talking: counts toward quests and badges, small XP drip
  const today = todayStr(tz);
  if (body.voice) {
    await bumpDaily(u.id, today, "voiceTurns", 1);
    await db.update(users).set({ voiceTurns: sql`${users.voiceTurns} + 1` }).where(eq(users.id, u.id));
    await touchStreak(u, tz);
    await awardXp(u, 2, "voice", target, tz);
  } else {
    await bumpDaily(u.id, today, "chatTurns", 1);
  }
  await checkBadges(u.id, localHour(tz));

  const headers = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" };
  const last = body.messages[body.messages.length - 1].content;
  if (!aiConfigured()) {
    return new Response(offlineReply(last, target), { headers });
  }
  const system = tutorSystemPrompt({
    target,
    native: u.nativeLanguage,
    name: u.name.split(" ")[0],
    level,
    mode: body.mode,
    voice: body.voice,
    scenario: body.scenario,
    lessonTopic: body.lessonTopic,
  });
  try {
    const stream = await streamChat([{ role: "system", content: system }, ...body.messages.slice(-16)], {
      maxTokens: body.voice ? 500 : 1500,
      temperature: 0.75,
    });
    return new Response(stream, { headers });
  } catch (e) {
    console.error(e);
    const why = e instanceof AiError ? e.friendly : "The AI request failed.";
    return new Response(`I couldn't reach my AI brain just now. ${why}`, { headers: { ...headers, "X-AI-Error": "1" } });
  }
});
