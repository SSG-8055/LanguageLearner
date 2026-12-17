import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Onboarding } from "./onboarding";

export const dynamic = "force-dynamic";

export default async function Page() {
  const u = await getCurrentUser();
  if (!u) redirect("/?auth=login#join");
  return <Onboarding name={u.name.split(" ")[0]} native={u.nativeLanguage} country={u.country} />;
}
