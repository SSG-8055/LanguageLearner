import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { MeProvider } from "@/components/me";
import { AppShell } from "@/components/app-shell";
import { CelebrateProvider } from "@/components/celebrate";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/?auth=login#join");
  if (!user.onboarded) redirect("/onboarding");
  return (
    <MeProvider>
      <CelebrateProvider>
        <AppShell>{children}</AppShell>
      </CelebrateProvider>
    </MeProvider>
  );
}
