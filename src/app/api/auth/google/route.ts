import { NextResponse } from "next/server";
import { googleAuthUrl, googleEnabled, siteOrigin } from "@/lib/google";

export const dynamic = "force-dynamic";

/** Starts "Continue with Google": sends the visitor to Google's account picker. */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  if (!googleEnabled()) return NextResponse.redirect(`${origin}/?auth=login&error=google-off#join`);
  const state = crypto.randomUUID();
  const res = NextResponse.redirect(googleAuthUrl(origin, state));
  res.cookies.set("lv_gstate", state, { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https"), path: "/", maxAge: 600 });
  return res;
}
