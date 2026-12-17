import bcrypt from "bcryptjs";
import { z } from "zod";
import { or, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { createSession, HttpError } from "@/lib/auth";
import { handler, json, newId } from "@/lib/api";
import { BASE_AVATARS } from "@/lib/gamification";

const Body = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username needs at least 3 characters")
    .max(20, "Username can be at most 20 characters")
    .regex(/^[a-z0-9_]+$/, "Username can only use letters, numbers and _"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z.string().min(6, "Password needs at least 6 characters").max(200),
  country: z.string().trim().max(60).default(""),
  region: z.string().trim().max(60).default(""),
  city: z.string().trim().max(60).default(""),
  college: z.string().trim().max(100).default(""),
  nativeLanguage: z.string().max(5).default("en"),
});

export const POST = handler(async (req: Request) => {
  const body = Body.parse(await req.json());
  const existing = await db
    .select({ email: users.email, username: users.username })
    .from(users)
    .where(or(eq(users.email, body.email), eq(users.username, body.username)))
    .limit(1);
  if (existing.length) {
    throw new HttpError(409, existing[0].email === body.email ? "An account with this email already exists." : "That username is taken.");
  }
  const id = newId(16);
  const passwordHash = await bcrypt.hash(body.password, 10);
  const avatar = BASE_AVATARS[Math.floor(Math.random() * BASE_AVATARS.length)];
  await db.insert(users).values({ id, ...body, passwordHash, avatar });
  await createSession(id);
  return json({ ok: true });
});
