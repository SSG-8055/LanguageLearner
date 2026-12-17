import { sql } from "drizzle-orm";
import { db } from "./index";

/**
 * Self-healing database upgrades. When the app is updated and a new column is added, an older
 * database would otherwise break every request until `npm run db:push` is run. These statements are
 * safe to run any number of times, so the app upgrades the database on its own at first use.
 */
const UPGRADES = [
  sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "banner" text NOT NULL DEFAULT 'aurora'`,
  sql`ALTER TABLE "duels" ADD COLUMN IF NOT EXISTS "format" text NOT NULL DEFAULT 'classic'`,
  sql`ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "format" text NOT NULL DEFAULT 'classic'`,
  sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "google_id" text`,
  sql`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_google_id_unique') THEN
      ALTER TABLE "users" ADD CONSTRAINT "users_google_id_unique" UNIQUE ("google_id");
    END IF;
  END $$`,
];

let ready: Promise<void> | null = null;

export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      for (const q of UPGRADES) await db.execute(q);
    })().catch((e) => {
      ready = null; // try again on the next request
      console.error("[db] automatic upgrade failed", e);
    });
  }
  return ready;
}
