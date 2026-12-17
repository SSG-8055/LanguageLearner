import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

function makeClient() {
  let url = (process.env.DATABASE_URL ?? "").trim().replace(/^["'`]+|["'`]+$/g, "").trim();
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  // `psql '...'` pasted from a dashboard: keep only the URL
  const m = url.match(/postgres(?:ql)?:\/\/\S+/);
  if (m) url = m[0].replace(/['"]+$/, "");
  // Neon adds channel_binding=require, which this driver doesn't understand; SSL stays on via sslmode.
  url = url.replace(/([?&])channel_binding=[^&]*&?/, "$1").replace(/[?&]$/, "");
  return postgres(url, { max: 5, prepare: false, idle_timeout: 20, connect_timeout: 15 });
}

const client = globalForDb.pgClient ?? makeClient();
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export { schema };
