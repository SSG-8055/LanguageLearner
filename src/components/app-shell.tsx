"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Globe2,
  Mic,
  MessageCircle,
  Swords,
  Trophy,
  Target,
  ShoppingBag,
  User,
  Settings,
  LogOut,
  Gem,
  Flame,
  ChevronDown,
  Sparkles,
  Star,
  Plus,
} from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "./avatar";
import { useMe } from "./me";
import { HelperPanel } from "./helper-panel";
import { api, cn, fmt } from "@/lib/client";
import { getLanguage } from "@/lib/languages";
import { levelFromXp, QUESTS } from "@/lib/gamification";

const NAV = [
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/languages", label: "Languages", icon: Globe2 },
  { href: "/voice", label: "Voice tutor", icon: Mic },
  { href: "/chat", label: "Ask AI", icon: MessageCircle },
  { href: "/arena", label: "Arena", icon: Swords },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/quests", label: "Quests & rewards", icon: Target },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/reviews", label: "Rate the app", icon: Star },
];

const MOBILE = [
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/voice", label: "Voice", icon: Mic },
  { href: "/arena", label: "Arena", icon: Swords },
  { href: "/leaderboard", label: "Ranks", icon: Trophy },
  { href: "/me", label: "Profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { me } = useMe();
  const inLesson = path.startsWith("/lesson");
  const u = me?.user;
  const lvl = levelFromXp(u?.xp ?? 0);
  const pendingQuests = me ? QUESTS.filter((q) => (me.daily[q.key] as number) >= q.goal && !me.daily.claimed.includes(q.id)).length : 0;

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (inLesson) return <>{children}</>;
  const profileHref = u ? `/profile/${u.username}` : "/learn";

  return (
    <div className="min-h-dvh">
      <div className="aurora pointer-events-none fixed inset-0 -z-10 opacity-60" />

      {/* sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-bg/80 px-4 py-5 backdrop-blur-xl lg:flex">
        <div className="px-2">
          <Logo href="/learn" />
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto no-scrollbar">
          {NAV.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn("group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition-colors", active ? "text-fg" : "text-muted hover:bg-card-2 hover:text-fg")}
              >
                {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-2xl border border-lime/30 bg-lime/10" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <n.icon size={19} className={cn("relative transition-transform group-hover:scale-110", active && "text-lime")} />
                <span className="relative">{n.label}</span>
                {n.href === "/quests" && pendingQuests > 0 && <span className="relative ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5 text-[10px] text-white">{pendingQuests}</span>}
              </Link>
            );
          })}
          <Link href={profileHref} className={cn("group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold", path.startsWith("/profile") ? "bg-lime/10 text-fg" : "text-muted hover:bg-card-2 hover:text-fg")}>
            <User size={19} /> Profile
          </Link>
          <Link href="/settings" className={cn("group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold", path === "/settings" ? "bg-lime/10 text-fg" : "text-muted hover:bg-card-2 hover:text-fg")}>
            <Settings size={19} /> Settings
          </Link>
        </nav>
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          {u && (
            <Link href={profileHref} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-card-2">
              <Avatar emoji={u.avatar} color={u.avatarColor} size={40} ring={u.ownedItems} />
              <div className="min-w-0">
                <div className="truncate text-sm font-bold">{u.name}</div>
                <div className="truncate text-xs text-muted">
                  Lv {lvl.level} · @{u.username}
                </div>
              </div>
            </Link>
          )}
          <div className="flex items-center justify-between px-2">
            <ThemeToggle />
            <button onClick={logout} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-card-2 hover:text-coral">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      </aside>

      {/* top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl lg:ml-64">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:gap-3">
          <div className="lg:hidden">
            <Link href="/learn" className="font-display text-base font-black">
              B<span className="text-gradient">f</span>
            </Link>
          </div>
          <LangSwitcher />
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
            <Stat href="/quests" icon={<Flame size={18} className={cn(u?.streak ? "text-coral" : "text-muted")} style={u?.streak ? { animation: "flicker 1.2s ease-in-out infinite" } : undefined} />} value={u?.streak ?? 0} title="Day streak" />
            <Stat href="/shop" icon={<Gem size={18} className="text-cyan" />} value={fmt(u?.gems ?? 0)} title="Gems" />
            <Link href={profileHref} className="hidden items-center gap-2 rounded-full border border-line bg-card-2 py-1 pl-1 pr-3 sm:flex" title={`${u?.xp ?? 0} XP`}>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-iris font-mono text-xs font-black text-white">{lvl.level}</span>
              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-gradient-to-r from-lime to-cyan" style={{ width: `${Math.round(lvl.progress * 100)}%` }} />
              </span>
            </Link>
            {u?.xpBoostUntil && new Date(u.xpBoostUntil).getTime() > Date.now() && (
              <span className="chip border-pink/40 bg-pink/15 text-pink" title="Double XP active">
                <Sparkles size={13} /> 2x
              </span>
            )}
            <div className="lg:hidden">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="relative pb-28 lg:ml-64 lg:pb-12">
        <AnimatePresence mode="wait">
          <motion.div key={path} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* mobile nav */}
      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-3xl border border-line bg-bg-2/90 p-1.5 shadow-2xl backdrop-blur-xl lg:hidden">
        {MOBILE.map((n) => {
          const href = n.href === "/me" ? profileHref : n.href;
          const active = n.href === "/me" ? path.startsWith("/profile") : path.startsWith(n.href);
          return (
            <Link key={n.href} href={href} className={cn("relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold", active ? "text-lime-ink" : "text-muted")}>
              {active && <motion.span layoutId="mnav" className="absolute inset-0 rounded-2xl bg-lime" />}
              <n.icon size={20} className="relative" />
              <span className="relative">{n.label}</span>
            </Link>
          );
        })}
      </nav>

      {path !== "/voice" && path !== "/chat" && <HelperPanel />}
    </div>
  );
}

function Stat({ icon, value, title, href }: { icon: React.ReactNode; value: React.ReactNode; title: string; href: string }) {
  return (
    <Link href={href} title={title} className="flex items-center gap-1.5 rounded-full border border-line bg-card-2 px-3 py-1.5 font-mono text-sm font-bold transition hover:border-line-strong">
      {icon}
      {value}
    </Link>
  );
}

function LangSwitcher() {
  const { me, refresh } = useMe();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const active = getLanguage(me?.user.activeLanguage);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full border border-line bg-card-2 py-1.5 pl-2 pr-3 text-sm font-bold hover:border-line-strong">
        <span className="text-xl leading-none">{active?.flag ?? "🌍"}</span>
        <span className="hidden sm:inline">{active?.name ?? "Pick a language"}</span>
        <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="card absolute left-0 top-12 z-50 w-64 bg-bg-2 p-2 shadow-2xl"
          >
            <div className="px-2 pb-1 pt-1 text-xs font-bold uppercase tracking-wider text-muted">My languages</div>
            {me?.languages.map((l) => {
              const lg = getLanguage(l.lang);
              if (!lg) return null;
              return (
                <button
                  key={l.lang}
                  onClick={async () => {
                    setOpen(false);
                    await api("/api/me", { method: "PATCH", json: { activeLanguage: l.lang } });
                    await refresh();
                    router.push("/learn");
                    router.refresh();
                  }}
                  className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm font-semibold hover:bg-card-2", l.lang === me.user.activeLanguage && "bg-lime/10")}
                >
                  <span className="text-xl">{lg.flag}</span>
                  <span className="flex-1">{lg.name}</span>
                  <span className="font-mono text-xs text-muted">{l.xp} XP</span>
                </button>
              );
            })}
            <Link href="/languages" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded-xl border border-dashed border-line-strong px-2 py-2 text-sm font-bold text-muted hover:text-fg">
              <Plus size={16} /> Add a language
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
