/** Google sign-in (OAuth 2.0 authorization code flow), no extra libraries needed. */
function env(name: string) {
  return (process.env[name] ?? "").trim().replace(/^["'`]+|["'`]+$/g, "").trim();
}

export function googleEnabled() {
  return !!(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"));
}

/** The public address of the site, used to build the callback URL Google sends people back to. */
export function siteOrigin(req: Request) {
  const fixed = env("APP_URL").replace(/\/+$/, "");
  if (fixed) return fixed;
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(req.url).host;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto.split(",")[0]}://${host.split(",")[0]}`;
}

export function googleAuthUrl(origin: string, state: string) {
  const p = new URLSearchParams({
    client_id: env("GOOGLE_CLIENT_ID"),
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

export type GoogleProfile = { sub: string; email: string; emailVerified: boolean; name: string; picture?: string };

/** Swaps the one-time code for the user's Google profile. */
export async function googleProfile(origin: string, code: string): Promise<GoogleProfile> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env("GOOGLE_CLIENT_ID"),
      client_secret: env("GOOGLE_CLIENT_SECRET"),
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  const j = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string; error_description?: string };
  if (!res.ok || !j.id_token) throw new Error(j.error_description || j.error || "Google sign-in failed");
  // The ID token comes straight from Google's token endpoint over HTTPS, so its contents can be trusted.
  const payload = JSON.parse(Buffer.from(j.id_token.split(".")[1], "base64url").toString("utf8"));
  if (payload.aud !== env("GOOGLE_CLIENT_ID")) throw new Error("Google sign-in was meant for another app");
  return { sub: String(payload.sub), email: String(payload.email ?? "").toLowerCase(), emailVerified: !!payload.email_verified, name: String(payload.name ?? payload.given_name ?? "Learner"), picture: payload.picture };
}
