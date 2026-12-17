import { getCurrentUser } from "@/lib/auth";
import { Landing } from "@/components/landing";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ auth?: string }> }) {
  const sp = await searchParams;
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  return <Landing loggedIn={!!user} firstName={user?.name.split(" ")[0]} authMode={sp.auth === "login" ? "login" : "signup"} />;
}
