import { requireUser } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { aiHealth } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

/** Lets a signed-in user check whether the AI tutor is connected, with a plain-language reason if not. */
export const GET = handler(async () => {
  await requireUser();
  return json(await aiHealth());
});
