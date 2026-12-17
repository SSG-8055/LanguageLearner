"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  Crown,
  Flame,
  Globe2,
  Map,
  MessageCircle,
  Mic,
  Moon,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
  ChevronDown,
} from "lucide-react";
import { Intro } from "./intro";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { AuthForm } from "./auth-form";
import { Avatar } from "./avatar";
import { LANGUAGES } from "@/lib/languages";
import { STAGES, TOTAL_LESSONS } from "@/lib/curriculum";
import { BADGES } from "@/lib/gamification";
import { cn } from "@/lib/client";

const ROTATE = [
  { w: "Spanish", c: "#ffb000" },
  { w: "Japanese", c: "#ff5a5f" },
  { w: "Hindi", c: "#c6ff3d" },
  { w: "French", c: "#5ce1e6" },
  { w: "Korean", c: "#ff4fd8" },
  { w: "Arabic", c: "#8b6dff" },
  { w: "German", c: "#ffb000" },
  { w: "Tamil", c: "#c6ff3d" },
];

type Rating = { average: number; count: number; recent: { stars: number; review: string; name: string; username: string; avatar: string; avatarColor: string; country: string }[] };

export function Landing({ loggedIn, firstName, authMode, google = false, authError }: { loggedIn: boolean; firstName?: string; authMode: "login" | "signup"; google?: boolean; authError?: string }) {
  const [intro, setIntro] = useState<boolean | null>(null);
  const [w, setW] = useState(0);
  const [stats, setStats] = useState({ learners: 0, lessons: 0, rating: 0, ratings: 0 });
  const [rating, setRating] = useState<Rating | null>(null);

  useEffect(() => {
    // the entrance animation plays once per visit (browser session), never while navigating inside the app
    const seen = sessionStorage.getItem("lv-intro");
    setIntro(!seen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    fetch("/api/stats").then((r) => r.ok && r.json()).then((s) => s && setStats(s)).catch(() => {});
    fetch("/api/rating").then((r) => r.ok && r.json()).then((s) => s && setRating(s)).catch(() => {});
    const t = setInterval(() => setW((x) => (x + 1) % ROTATE.length), 2000);
    return () => clearInterval(t);
  }, []);
  const done = useCallback(() => {
    sessionStorage.setItem("lv-intro", "1");
    setIntro(false);
  }, []);

  return (
    <div className="relative overflow-x-clip">
      {intro === null && <div className="fixed inset-0 z-[200] bg-[#05040b]" />}
      <AnimatePresence>{intro && <Intro onDone={done} />}</AnimatePresence>

      {/* background */}
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[1100px]" />
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[900px]" />

      {/* nav */}
      <header className="sticky top-0 z-50 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted lg:flex">
            {[
              ["Features", "#features"],
              ["Roadmap", "#roadmap"],
              ["Languages", "#languages"],
              ["Arena", "#arena"],
              ["Reviews", "#reviews"],
              ["FAQ", "#faq"],
            ].map(([l, h]) => (
              <a key={l} href={h} className="transition-colors hover:text-fg">
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {loggedIn ? (
              <Link href="/learn" className="btn btn-primary py-2 text-sm">
                Continue <ArrowRight size={16} />
              </Link>
            ) : (
              <a href="#join" className="btn btn-primary py-2 text-sm">
                Get started
              </a>
            )}
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 lg:grid-cols-[1.15fr_1fr] lg:pt-20">
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip mb-6 border-lime/30 bg-lime/10">
            <Sparkles size={14} className="text-lime" /> New: voice tutor that understands mixed languages
          </motion.div>
          <h1 className="font-display text-[2.6rem] font-black leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
            Talk your way
            <br />
            to fluent{" "}
            <span className="relative inline-block min-w-[6ch] align-bottom">
              <AnimatePresence mode="wait">
                <motion.span
                  key={w}
                  initial={{ y: 40, opacity: 0, rotateX: -60 }}
                  animate={{ y: 0, opacity: 1, rotateX: 0 }}
                  exit={{ y: -40, opacity: 0, rotateX: 60 }}
                  transition={{ duration: 0.4 }}
                  className="inline-block"
                  style={{ color: ROTATE[w].c }}
                >
                  {ROTATE[w].w}.
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {LANGUAGES.length} languages. Bite-sized stages from your first “hello” to fully pro. An AI voice tutor you can talk to in your own mother tongue, or a mix like Hinglish. Plus streaks, duels, rooms, badges and leaderboards for your
            city, college and country.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {loggedIn ? (
              <Link href="/learn" className="btn btn-primary px-7 py-4 text-base">
                Welcome back{firstName ? `, ${firstName}` : ""} <ArrowRight size={18} />
              </Link>
            ) : (
              <a href="#join" className="btn btn-primary px-7 py-4 text-base">
                Start free <ArrowRight size={18} />
              </a>
            )}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {["🦊", "🐼", "🦉", "🐯"].map((e, i) => (
                  <Avatar key={e} emoji={e} size={38} color={["violet", "lime", "coral", "cyan"][i]} className="ring-2 ring-bg" />
                ))}
              </div>
              <div className="text-sm">
                <div className="flex items-center gap-1 font-bold">
                  <Star size={14} className="fill-amber text-amber" /> {stats.ratings ? stats.rating.toFixed(1) : "5.0"} rating
                </div>
                <div className="text-muted">{stats.learners ? `${stats.learners.toLocaleString()} learners` : "Join the first learners"}</div>
              </div>
            </div>
          </div>
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {[
              [`${LANGUAGES.length}`, "languages"],
              [`${TOTAL_LESSONS}`, "lessons each"],
              ["7", "stages to Pro"],
            ].map(([n, l]) => (
              <div key={l} className="card px-4 py-3">
                <div className="font-display text-2xl font-black">{n}</div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* auth card right inside the hero, so new visitors can join immediately */}
        <motion.div id="join" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="relative scroll-mt-24">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-iris/30 via-pink/10 to-lime/20 blur-2xl" />
          <div className="card relative overflow-hidden p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-black">{loggedIn ? "You're signed in" : "Join Babelfire"}</h2>
                <p className="text-sm text-muted">{loggedIn ? "Jump back into your streak." : "Free forever. Takes 30 seconds."}</p>
              </div>
              <div className="flex h-12 w-12 animate-float items-center justify-center rounded-2xl bg-lime/15 text-2xl">🌍</div>
            </div>
            {loggedIn ? (
              <Link href="/learn" className="btn btn-primary w-full py-4">
                Go to my dashboard <ArrowRight size={18} />
              </Link>
            ) : (
              <AuthForm initial={authMode} google={google} error={authError} />
            )}
          </div>
        </motion.div>
      </section>

      {/* language marquee */}
      <section id="languages" className="relative border-y border-line bg-bg-2/60 py-5">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="marquee flex shrink-0 gap-3 pr-3">
            {[...LANGUAGES, ...LANGUAGES].map((l, i) => (
              <span key={i} className="chip whitespace-nowrap px-4 py-2 text-sm">
                <span className="text-lg">{l.flag}</span> {l.name} <span className="text-muted">{l.native !== l.name ? l.native : ""}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
        <SectionTitle kicker="Everything in one app" title="Not a one-trick app. A whole universe." />
        <div className="mt-12 grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-3">
          <Feature className="md:col-span-2 md:row-span-2" icon={<Mic />} color="lime" title="A voice tutor that speaks your language" text="Talk hands-free in Hindi, Tamil, Spanish, English or any mix. Lingo understands Hinglish and code-switching, answers instantly out loud, corrects you gently and teaches the target phrases in their own native voice.">
            <VoiceDemo />
          </Feature>
          <Feature icon={<Map />} color="iris" title="Roadmap: zero to Pro" text={`7 stages from A1 Foundations to Legend. ${TOTAL_LESSONS} step-by-step lessons per language with checkpoints.`} />
          <Feature icon={<Flame />} color="coral" title="Streaks & rewards" text="Daily streaks, freezes, quests and milestone chests at 3, 7, 30, 100 and 365 days." />
          <Feature icon={<Swords />} color="pink" title="Duels & rooms" text="8 duel types (Blitz, Ear Battle, Sudden Death, Mayhem…), multiplayer rooms with a code, and an arena rating." />
          <Feature icon={<Trophy />} color="amber" title="Leaderboards everywhere" text="Global, country, state, city, college, language and friends. Weekly and all-time." />
          <Feature icon={<MessageCircle />} color="cyan" title="Ask-me-anything chatbot" text="Grammar, culture, homework or travel. Ask anything, any language." />
          <Feature className="md:col-span-2" icon={<Crown />} color="amber" title="Badges, levels & a profile to flex" text="57 badges, 18 profile banners, 8 leagues, levels, titles, avatar rings and every language you've learnt on your public profile.">
            <div className="mt-4 flex flex-wrap gap-2">
              {BADGES.slice(0, 14).map((b) => (
                <span key={b.id} title={b.name} className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-card-2 text-xl transition hover:-translate-y-1 hover:rotate-6">
                  {b.emoji}
                </span>
              ))}
            </div>
          </Feature>
          <Feature icon={<Moon />} color="iris" title="Dark & light" text="Easy on the eyes at 2 AM, crisp in the sun. Your choice." />
        </div>
      </section>

      {/* roadmap */}
      <section id="roadmap" className="relative scroll-mt-20 border-y border-line bg-bg-2/40 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle kicker="Step by step" title="Your journey from first word to fully pro" />
          <div className="relative mt-14">
            <div className="absolute left-6 top-0 hidden h-full w-px bg-gradient-to-b from-lime via-iris to-pink md:left-1/2 md:block" />
            <div className="space-y-6 md:space-y-0">
              {STAGES.map((s, i) => (
                <motion.div
                  key={s.code}
                  initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  className={cn("relative md:grid md:grid-cols-2 md:gap-16", i % 2 ? "" : "")}
                >
                  <div className={cn("md:py-5", i % 2 ? "md:col-start-2" : "md:text-right")}>
                    <div className={cn("card inline-block w-full p-5 text-left md:max-w-md", i % 2 ? "" : "md:ml-auto")}>
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: `${s.color}22`, boxShadow: `inset 0 0 0 1px ${s.color}55` }}>
                          {s.glyph}
                        </span>
                        <div>
                          <div className="font-mono text-xs font-bold" style={{ color: s.color === "#ffffff" ? "var(--fg)" : s.color }}>
                            STAGE {i + 1} · {s.code}
                          </div>
                          <div className="font-display text-lg font-black">{s.name}</div>
                        </div>
                        <span className="chip ml-auto">{s.subtitle}</span>
                      </div>
                      <p className="mt-3 text-sm text-muted">{s.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {s.units.map((u) => (
                          <span key={u.title} className="rounded-lg bg-card-2 px-2 py-1 text-xs">
                            {u.emoji} {u.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="absolute left-1/2 top-1/2 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-bg md:block" style={{ background: s.color }} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* arena */}
      <section id="arena" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle kicker="Compete" title="Learning is better with rivals" left />
            <p className="mt-5 text-lg text-muted">Challenge a friend by username, get matched with a random learner, or warm up against Lingo Bot. Host rooms of up to 12 players with a join code. Every win moves your arena rating and shows on your profile.</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                ["⚔️", "8 duel types", "Blitz, Ear Battle, Sudden Death, Mayhem…"],
                ["🏟️", "Rooms", "Up to 12 players, live chat"],
                ["🛡️", "Arena rating", "Bronze to Grandmaster"],
                ["🌍", "Regional boards", "City, state, college"],
              ].map(([e, t, d]) => (
                <div key={t} className="card p-4">
                  <div className="text-2xl">{e}</div>
                  <div className="mt-2 font-bold">{t}</div>
                  <div className="text-sm text-muted">{d}</div>
                </div>
              ))}
            </div>
          </div>
          <DuelPreview />
        </div>
      </section>

      {/* reviews */}
      <section id="reviews" className="scroll-mt-20 border-y border-line bg-bg-2/40 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle kicker="Ratings" title="Rated by learners, not marketers" />
          <div className="mt-10 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={28} className={cn(s <= Math.round(rating?.average || 5) ? "fill-amber text-amber" : "text-line-strong")} />
              ))}
            </div>
            <div className="font-display text-4xl font-black">{rating?.count ? rating.average.toFixed(1) : "New"}</div>
            <div className="text-sm text-muted">{rating?.count ? `from ${rating.count} learner ratings` : "Be one of the first to rate the app after your first lesson"}</div>
          </div>
          {rating && rating.recent.length > 0 && (
            <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
              {rating.recent.map((r, i) => (
                <div key={i} className="card mb-4 break-inside-avoid p-5">
                  <div className="flex items-center gap-3">
                    <Avatar emoji={r.avatar} color={r.avatarColor} size={36} />
                    <div>
                      <div className="text-sm font-bold">{r.name}</div>
                      <div className="text-xs text-muted">{r.country || `@${r.username}`}</div>
                    </div>
                    <div className="ml-auto flex">
                      {Array.from({ length: r.stars }).map((_, k) => (
                        <Star key={k} size={13} className="fill-amber text-amber" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed">{r.review}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
        <SectionTitle kicker="FAQ" title="Questions? Answers." />
        <div className="mt-10 space-y-3">
          {[
            ["Is it free?", "Yes. Every language, every stage, the voice tutor, duels and rooms are free."],
            ["Can I really speak in my mother tongue?", "Yes. Speak Hindi, Tamil, Bengali, Spanish, Arabic or any mix like Hinglish. The AI understands the meaning and replies in the language you used, while teaching you the target language."],
            ["How do stages work?", `Each language has 7 stages (A1 to Pro). Each stage has 8 units with 4 lessons: Learn, Practice, Speak up and a Checkpoint. That's ${TOTAL_LESSONS} lessons per language. Already know some? Start from a higher stage.`],
            ["What happens if I miss a day?", "A streak freeze protects your streak automatically. You start with one, earn more from streak milestones, or buy them with gems."],
            ["Does it work on my phone?", "Yes. It's fully responsive and the voice tutor works in Chrome, Edge and Safari on mobile and desktop."],
          ].map(([q, a]) => (
            <details key={q} className="card group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-bold">
                {q}
                <ChevronDown className="transition-transform group-open:rotate-180" size={18} />
              </summary>
              <p className="mt-3 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* final CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0b0918] p-10 text-white md:p-16">
          <div className="aurora absolute inset-0 opacity-80" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-black md:text-5xl">Your first word is 30 seconds away.</h2>
              <p className="mt-3 text-white/70">Pick a language. Say hello. Keep the flame alive.</p>
            </div>
            <a href={loggedIn ? "/learn" : "#join"} className="btn btn-primary px-8 py-4 text-base">
              {loggedIn ? "Continue learning" : "Create free account"} <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-muted md:flex-row">
          <Logo />
          <div className="flex items-center gap-2">
            <Globe2 size={14} /> {LANGUAGES.length} languages · <Users size={14} /> {stats.learners.toLocaleString()} learners · <AudioLines size={14} /> Voice AI
          </div>
          <div>
            © {new Date().getFullYear()} Babelfire · Crafted by{" "}
            <a href="https://github.com/SSG-8055" className="font-semibold text-fg hover:underline">
              SSG-8055
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ kicker, title, left }: { kicker: string; title: string; left?: boolean }) {
  return (
    <div className={left ? "" : "text-center"}>
      <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-lime">{kicker}</div>
      <h2 className="mt-3 font-display text-3xl font-black tracking-tight md:text-5xl">{title}</h2>
    </div>
  );
}

const TONE: Record<string, string> = {
  lime: "bg-lime/15 text-lime",
  iris: "bg-iris/15 text-iris",
  coral: "bg-coral/15 text-coral",
  pink: "bg-pink/15 text-pink",
  amber: "bg-amber/15 text-amber",
  cyan: "bg-cyan/15 text-cyan",
};

function Feature({ icon, title, text, color, className, children }: { icon: React.ReactNode; title: string; text: string; color: string; className?: string; children?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      className={cn("card group relative overflow-hidden p-6", className)}
    >
      <div className={cn("mb-4 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:rotate-6 group-hover:scale-110", TONE[color])}>{icon}</div>
      <h3 className="font-display text-lg font-black">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
      {children}
    </motion.div>
  );
}

function VoiceDemo() {
  const lines = [
    { me: true, t: "Bhai, Spanish mein 'I am hungry' kaise bolte hain?" },
    { me: false, t: "Easy! Bolo [[Tengo hambre]]. Literally 'mujhe bhook hai'. Ab aap try karo: [[Tengo mucha hambre]] means 'bahut bhook lagi hai'!" },
    { me: true, t: "Tengo mucha hambre! 🌮" },
    { me: false, t: "¡Perfecto! Pronunciation 10/10 🔥 +2 XP" },
  ];
  const [n, setN] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setN((x) => (x >= lines.length ? 1 : x + 1)), 1800);
    return () => clearInterval(t);
  }, [lines.length]);
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto]">
      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {lines.slice(0, n).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm", l.me ? "ml-auto rounded-br-md bg-iris text-white" : "rounded-bl-md border border-line bg-card-2")}
            >
              {l.t.split(/(\[\[[^\]]+\]\])/).map((p, k) =>
                p.startsWith("[[") ? (
                  <span key={k} className="mx-0.5 rounded-md bg-lime/20 px-1.5 font-bold text-lime">
                    {p.slice(2, -2)}
                  </span>
                ) : (
                  <span key={k}>{p}</span>
                ),
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="relative mx-auto flex h-36 w-36 items-center justify-center self-center">
        <span className="pulse-ring absolute inset-4 rounded-full text-lime" />
        <motion.div
          animate={{ scale: [1, 1.08, 1], rotate: [0, 8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="h-24 w-24 rounded-full"
          style={{ background: "radial-gradient(circle at 30% 30%, #c6ff3d, #5ce1e6 45%, #8b6dff 80%)", boxShadow: "0 0 60px rgba(198,255,61,.5)" }}
        />
        <Mic className="absolute text-[#07060e]" size={30} />
      </div>
    </div>
  );
}

function DuelPreview() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setT((x) => (x + 1) % 100), 120);
    return () => clearInterval(i);
  }, []);
  const a = Math.min(10, Math.floor(t / 9));
  const b = Math.min(10, Math.floor(t / 11));
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="card relative overflow-hidden p-6">
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coral/20 blur-3xl" />
      <div className="flex items-center justify-between">
        <span className="chip">🇪🇸 Spanish duel</span>
        <span className="font-mono text-sm text-muted">LIVE</span>
      </div>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        {[
          { n: "aarav", e: "🦊", c: "violet", p: a, s: a * 128 },
          null,
          { n: "sofia", e: "🐼", c: "coral", p: b, s: b * 121 },
        ].map((x, i) =>
          x ? (
            <div key={i} className="text-center">
              <Avatar emoji={x.e} color={x.c} size={64} className="mx-auto" />
              <div className="mt-2 font-bold">@{x.n}</div>
              <div className="font-mono text-2xl font-black">{x.s}</div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-card-2">
                <motion.div className="h-full rounded-full bg-lime" animate={{ width: `${x.p * 10}%` }} />
              </div>
            </div>
          ) : (
            <div key={i} className="font-display text-3xl font-black text-coral">
              VS
            </div>
          ),
        )}
      </div>
      <div className="mt-6 rounded-2xl border border-line bg-card-2 p-4">
        <div className="text-sm text-muted">Question {Math.min(10, a + 1)} / 10</div>
        <div className="mt-1 font-bold">What does “¿Dónde está el baño?” mean?</div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {["Where is the bathroom?", "How much is it?", "Good night", "I love you"].map((o, i) => (
            <div key={o} className={cn("rounded-xl border px-3 py-2", i === 0 && t % 20 > 10 ? "border-lime bg-lime/15" : "border-line")}>
              {o}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
