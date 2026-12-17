import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireUser, HttpError } from "@/lib/auth";
import { handler, json } from "@/lib/api";
import { checkBadges } from "@/lib/progress";
import { BANNER_MAP, SHOP_ITEMS } from "@/lib/gamification";

export const POST = handler(async (req: Request) => {
  const u = await requireUser();
  const { itemId } = z.object({ itemId: z.string() }).parse(await req.json());
  if (itemId.startsWith("banner:")) {
    const b = BANNER_MAP[itemId.slice(7)];
    if (!b || !b.price) throw new HttpError(404, "That banner can't be bought. Some banners are earned with badges!");
    if (u.ownedItems.includes(itemId)) throw new HttpError(400, "You already own this banner.");
    if (u.gems < b.price) throw new HttpError(400, "Not enough gems. Finish quests and lessons to earn more!");
    await db.update(users).set({ gems: u.gems - b.price, ownedItems: [...u.ownedItems, itemId], banner: b.id }).where(eq(users.id, u.id));
    await checkBadges(u.id);
    return json({ ok: true });
  }
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) throw new HttpError(404, "Item not found");
  if (u.gems < item.price) throw new HttpError(400, "Not enough gems. Finish quests and lessons to earn more!");
  const patch: Partial<typeof users.$inferInsert> = { gems: u.gems - item.price };
  if (item.id === "freeze") {
    if (u.streakFreezes >= 5) throw new HttpError(400, "You already hold the maximum of 5 freezes.");
    patch.streakFreezes = u.streakFreezes + 1;
  } else if (item.id === "boost") {
    const from = u.xpBoostUntil && u.xpBoostUntil.getTime() > Date.now() ? u.xpBoostUntil.getTime() : Date.now();
    patch.xpBoostUntil = new Date(from + 30 * 60_000);
  } else {
    if (u.ownedItems.includes(item.id)) throw new HttpError(400, "You already own this.");
    patch.ownedItems = [...u.ownedItems, item.id];
  }
  await db.update(users).set(patch).where(eq(users.id, u.id));
  return json({ ok: true });
});
