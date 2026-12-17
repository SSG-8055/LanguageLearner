import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { ensureSchema } from "@/lib/db/ensure";
import { createSession } from "@/lib/auth";
import { newId } from "@/lib/api";
import { BASE_AVATARS } from "@/lib/gamification";
import { googleProfile, siteOrigin } from "@/lib/google";

export const dynamic = "force-dynamic";

function slug(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 14) || "learner"
  );
}

async function freeUsername(base: string) {
  const b = slug(base);
  for (let i = 0; i < 20; i++) {
    const name = i === 0 && b.length >= 3 ? b : `${b}${Math.floor(100 + Math.random() * 9900)}`;
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.username, name)).limit(1);
    if (!taken) return name;
  }
  return `learner${newId(6)}`;
}

/** Google sends the visitor back here. Log in, link the account, or create a new one. */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const fail = (why: string) => NextResponse.redirect(`${origin}/?auth=login&error=${encodeURIComponent(why)}#join`);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("lv_gstate")?.value;
  jar.delete("lv_gstate");
  if (url.searchParams.get("error")) return fail("google-cancelled");
  if (!code || !state || state !== expected) return fail("google-expired");

  try {
    await ensureSchema();
    const g = await googleProfile(origin, code);
    if (!g.email || !g.emailVerified) return fail("google-unverified");

    let [u] = await db.select().from(users).where(eq(users.googleId, g.sub)).limit(1);
    if (!u) {
      const [byEmail] = await db.select().from(users).where(eq(users.email, g.email)).limit(1);
      if (byEmail) {
        // same verified email as an existing account: link Google to it
        [u] = await db.update(users).set({ googleId: g.sub }).where(eq(users.id, byEmail.id)).returning();
      }
    }
    if (!u) {
      const username = await freeUsername(g.email.split("@")[0]);
      [u] = await db
        .insert(users)
        .values({
          id: newId(16),
          email: g.email,
          username,
          name: g.name.slice(0, 60),
          // random password: this account signs in with Google (a password can be set later via reset if added)
          passwordHash: await bcrypt.hash(crypto.randomUUID(), 10),
          avatar: BASE_AVATARS[Math.floor(Math.random() * BASE_AVATARS.length)],
          googleId: g.sub,
        })
        .returning();
    }
    await createSession(u.id);
    return NextResponse.redirect(`${origin}${u.onboarded ? "/learn" : "/onboarding"}`);
  } catch (e) {
    console.error("[google] sign-in failed", e);
    return fail("google-failed");
  }
}
