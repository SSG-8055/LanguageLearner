import bcrypt from "bcryptjs";
import { z } from "zod";
import { or, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { createSession, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";

const Body = z.object({ login: z.string().trim().toLowerCase().min(1, "Enter your email or username"), password: z.string().min(1, "Enter your password") });

export const POST = handler(async (req: Request) => {
  const { login, password } = Body.parse(await req.json());
  const [u] = await db.select().from(users).where(or(eq(users.email, login), eq(users.username, login))).limit(1);
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) throw new HttpError(401, "Wrong email/username or password.");
  await createSession(u.id);
  return json({ ok: true, onboarded: u.onboarded });
});
