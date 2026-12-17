import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "./auth";
import { ensureSchema } from "./db/ensure";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Wrap a route handler so thrown HttpErrors and validation errors become clean JSON responses. */
export function handler<Args extends unknown[]>(fn: (...args: Args) => Promise<Response>) {
  return async (...args: Args) => {
    try {
      await ensureSchema();
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      if (e instanceof ZodError) return json({ error: e.issues[0]?.message ?? "Invalid input" }, 400);
      console.error(e);
      return json({ error: explainServerError(e) }, 500);
    }
  };
}

export function todayStr(offsetMinutes = 0) {
  const d = new Date(Date.now() - offsetMinutes * 60_000);
  return d.toISOString().slice(0, 10);
}

export function newId(len = 12) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** Turns common setup problems into a message the site owner can act on. */
function explainServerError(e: unknown) {
  const err = e as { message?: string; code?: string; cause?: { code?: string; message?: string } };
  const code = err?.cause?.code ?? err?.code ?? "";
  const msg = `${err?.message ?? ""} ${err?.cause?.message ?? ""}`.toLowerCase();
  if (code === "42P01" || msg.includes("does not exist") && msg.includes("relation"))
    return "The database tables are missing. Run `npm run db:push` once, then try again.";
  if (code === "42703" || (msg.includes("column") && msg.includes("does not exist")))
    return "The database needs an update. Run `npm run db:push` once, then try again.";
  if (["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "28P01", "3D000"].includes(code) || msg.includes("password authentication"))
    return "Can't connect to the database. Check DATABASE_URL in your hosting settings (no quotes) and redeploy.";
  if (msg.includes("auth_secret") || msg.includes("secret"))
    return "AUTH_SECRET is missing on the server. Add it in your hosting settings and redeploy.";
  return "Something went wrong. Please try again.";
}
