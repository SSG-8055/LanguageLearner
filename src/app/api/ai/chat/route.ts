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
import { after } from "next/server";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(40),
  mode: z.enum(["tutor", "chat", "roleplay", "lesson"]).default("tutor"),
  target: z.string().max(5).optional(),
  voice: z.boolean().default(false),
  scenario: z.string().max(300).optional(),
  lessonTopic: z.string().max(120).optional(),
});

export const runtime = "nodejs";
export const maxDuration = 60;

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const tz = tzFrom(req);
  const body = Body.parse(await req.json());
  const target = body.target || u.activeLanguage || "es";
  const [ul] = await db.select().from(userLanguages).where(and(eq(userLanguages.userId, u.id), eq(userLanguages.lang, target))).limit(1);
  const level = proficiency(ul?.lessonsCompleted ?? 0).label;

  // Rewards for talking (quests, badges, XP) run after the reply has started, so they never slow the answer down.
  const today = todayStr(tz);
  after(async () => {
    try {
      if (body.voice) {
        await bumpDaily(u.id, today, "voiceTurns", 1);
        await db.update(users).set({ voiceTurns: sql`${users.voiceTurns} + 1` }).where(eq(users.id, u.id));
        await touchStreak(u, tz);
        await awardXp(u, 2, "voice", target, tz);
      } else {
        await bumpDaily(u.id, today, "chatTurns", 1);
      }
      await checkBadges(u.id, localHour(tz));
    } catch (e) {
      console.error("[ai] reward bookkeeping failed", e);
    }
  });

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
    // Recent turns only, and long old answers shortened: a smaller prompt means a faster first word and less quota used.
    const history = body.messages.slice(-10).map((m, i, arr) => ({
      role: m.role,
      content: i < arr.length - 2 && m.content.length > 1200 ? m.content.slice(0, 1200) + " …" : m.content,
    }));
    const stream = await streamChat([{ role: "system", content: system }, ...history], {
      maxTokens: body.voice ? 300 : 900,
      temperature: 0.75,
    });
    return new Response(stream, { headers });
  } catch (e) {
    console.error(e);
    const why = e instanceof AiError ? e.friendly : "The AI request failed.";
    return new Response(`I couldn't reach my AI brain just now. ${why}`, { headers: { ...headers, "X-AI-Error": "1" } });
  }
});
