"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Loader2, Save, Trash2, Volume2 } from "lucide-react";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { Avatar } from "@/components/avatar";
import { ListenLangSelect, useListenLang } from "@/components/tutor";
import { api, cn } from "@/lib/client";
import { NATIVE_OPTIONS, getLanguage } from "@/lib/languages";
import { COUNTRIES } from "@/lib/countries";
import { AVATAR_COLORS, BANNERS, BASE_AVATARS, MYTHIC_AVATARS, SHOP_ITEMS, TITLES_FREE, unlockedBanners } from "@/lib/gamification";
import { speak } from "@/lib/speech";

export default function SettingsPage() {
  const { me, refresh } = useMe();
  const router = useRouter();
  const toast = useToast();
  const { resolvedTheme, setTheme } = useTheme();
  const [f, setF] = useState<Record<string, string | number>>({});
  const [busy, setBusy] = useState(false);
  const [rate, setRate] = useState(1);
  const [sound, setSound] = useState(true);
  const [listenLang, setListenLang] = useListenLang();

  useEffect(() => {
    if (!me) return;
    const u = me.user;
    setF({ name: u.name, bio: u.bio, avatar: u.avatar, avatarColor: u.avatarColor, country: u.country, region: u.region, city: u.city, college: u.college, nativeLanguage: u.nativeLanguage, dailyGoal: u.dailyGoal, title: u.title, banner: u.banner ?? "aurora" });
    setRate(Number(localStorage.getItem("lv-rate") ?? "1"));
    setSound(localStorage.getItem("lv-sound") !== "off");
  }, [me]);
  if (!me) return null;
  const u = me.user;
  const avatars = [...BASE_AVATARS, ...(u.ownedItems.includes("avatar-pack") ? MYTHIC_AVATARS : [])];
  const titles = [...TITLES_FREE, ...SHOP_ITEMS.filter((i) => i.id.startsWith("title-") && u.ownedItems.includes(i.id)).map((i) => i.name.replace("Title: ", ""))];
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function save() {
    setBusy(true);
    try {
      await api("/api/me", { method: "PATCH", json: { ...f, dailyGoal: Number(f.dailyGoal) } });
      await refresh();
      toast("Saved!", "success");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-black">Settings</h1>

      <Section title="Profile">
        <div className="flex flex-col gap-6 sm:flex-row">
          <Avatar emoji={String(f.avatar ?? u.avatar)} color={String(f.avatarColor ?? u.avatarColor)} size={96} ring={u.ownedItems} />
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
              {avatars.map((a) => (
                <button key={a} onClick={() => setF({ ...f, avatar: a })} className={cn("flex aspect-square items-center justify-center rounded-xl border border-line bg-card-2 text-2xl", f.avatar === a && "border-lime bg-lime/15")}>
                  {a}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <button key={c} onClick={() => setF({ ...f, avatarColor: c })} className={cn("rounded-full p-0.5", f.avatarColor === c && "ring-2 ring-lime")}>
                  <Avatar emoji="" color={c} size={28} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <L label="Profile banner">
          <div className="flex flex-wrap gap-2">
            {BANNERS.filter((b) => unlockedBanners(u.ownedItems, me.badges.map((x) => x.badgeId)).includes(b.id)).map((b) => (
              <button key={b.id} type="button" title={b.name} onClick={() => setF({ ...f, banner: b.id })} className={cn("h-10 w-20 rounded-xl border-2 border-transparent", f.banner === b.id && "border-lime")} style={{ background: b.bg }} />
            ))}
            <a href="/shop" className="flex h-10 items-center rounded-xl border border-dashed border-line px-3 text-xs font-bold text-muted hover:text-fg">
              + More in the shop
            </a>
          </div>
        </L>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <L label="Name">
            <input className="input" value={String(f.name ?? "")} onChange={set("name")} />
          </L>
          <L label="Title">
            <select className="input" value={String(f.title ?? "")} onChange={set("title")}>
              {titles.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </L>
        </div>
        <L label="Bio">
          <textarea className="input mt-0 resize-none" rows={2} maxLength={200} value={String(f.bio ?? "")} onChange={set("bio")} placeholder="Learning languages to travel the world 🌍" />
        </L>
      </Section>

      <Section title="Location & college (for leaderboards)">
        <div className="grid gap-3 sm:grid-cols-2">
          <L label="Country">
            <select className="input" value={String(f.country ?? "")} onChange={set("country")}>
              <option value="">Not set</option>
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </L>
          <L label="State / region">
            <input className="input" value={String(f.region ?? "")} onChange={set("region")} />
          </L>
          <L label="City">
            <input className="input" value={String(f.city ?? "")} onChange={set("city")} />
          </L>
          <L label="College / school">
            <input className="input" value={String(f.college ?? "")} onChange={set("college")} />
          </L>
        </div>
      </Section>

      <Section title="Learning">
        <div className="grid gap-3 sm:grid-cols-2">
          <L label="Mother tongue (helper understands it)">
            <select className="input" value={String(f.nativeLanguage ?? "en")} onChange={set("nativeLanguage")}>
              {NATIVE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </L>
          <L label="Daily goal">
            <select className="input" value={String(f.dailyGoal ?? 50)} onChange={set("dailyGoal")}>
              {[20, 50, 100, 200].map((g) => (
                <option key={g} value={g}>
                  {g} XP / day
                </option>
              ))}
            </select>
          </L>
        </div>
      </Section>

      <div className="flex justify-end">
        <button onClick={save} disabled={busy} className="btn btn-primary px-8">
          {busy ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save changes
        </button>
      </div>

      <Section title="Voice & sound (this device)">
        <L label="When I talk to the tutor I usually speak">
          <ListenLangSelect value={listenLang} onChange={setListenLang} />
        </L>
        <L label={`Voice speed: ${rate.toFixed(2)}x`}>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0.6}
              max={1.4}
              step={0.05}
              value={rate}
              onChange={(e) => {
                setRate(Number(e.target.value));
                localStorage.setItem("lv-rate", e.target.value);
              }}
              className="flex-1 accent-[var(--lime)]"
            />
            <button className="btn btn-ghost px-3 py-2" onClick={() => speak(getLanguage(u.activeLanguage)?.hello ?? "Hello", getLanguage(u.activeLanguage)?.speech ?? "en-US")}>
              <Volume2 size={16} />
            </button>
          </div>
        </L>
        <div className="flex flex-wrap gap-3">
          <button
            className={cn("chip cursor-pointer px-4 py-2", sound && "border-lime/40 bg-lime/15")}
            onClick={() => {
              localStorage.setItem("lv-sound", sound ? "off" : "on");
              setSound(!sound);
            }}
          >
            {sound ? "🔊 Sound effects on" : "🔇 Sound effects off"}
          </button>
          <button className="chip cursor-pointer px-4 py-2" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? "🌙 Dark mode" : "☀️ Light mode"}
          </button>
          <button className="chip cursor-pointer px-4 py-2" onClick={() => sessionStorage.removeItem("lv-intro")}>
            🎬 Replay intro next visit
          </button>
        </div>
      </Section>

      <AiStatus />

      <Section title="Account">
        <div className="text-sm text-muted">
          Signed in as <b className="text-fg">{u.email}</b> (@{u.username})
        </div>
        <button
          className="btn mt-3 border border-coral/40 bg-coral/10 text-coral"
          onClick={async () => {
            if (!confirm("Delete your account and all progress forever? This cannot be undone.")) return;
            await api("/api/me", { method: "DELETE" });
            await api("/api/auth/logout", { method: "POST" });
            router.push("/");
          }}
        >
          <Trash2 size={16} /> Delete account
        </button>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4 p-6">
      <h2 className="font-display text-lg font-black">{title}</h2>
      {children}
    </section>
  );
}
function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}

function AiStatus() {
  const [st, setSt] = useState<{ ok: boolean; provider: string; model: string | null; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    try {
      setSt(await api("/api/ai/status"));
    } catch (e) {
      setSt({ ok: false, provider: "?", model: null, message: (e as Error).message });
    }
    setBusy(false);
  };
  useEffect(() => {
    check();
  }, []);
  return (
    <Section title="AI tutor status">
      <div className={cn("flex items-start gap-3 rounded-2xl border p-4", st?.ok ? "border-lime/40 bg-lime/10" : "border-coral/40 bg-coral/10")}>
        <span className="text-2xl">{!st ? "⏳" : st.ok ? "🟢" : "🔴"}</span>
        <div className="flex-1 text-sm">
          <div className="font-bold">{!st ? "Checking the AI connection…" : st.ok ? "Lingo's brain is online" : "Lingo's brain is offline"}</div>
          {st && <div className="mt-0.5 text-muted">{st.message}</div>}
          {st?.model && <div className="mt-1 font-mono text-xs text-muted">{st.provider} · {st.model}</div>}
        </div>
        <button onClick={check} disabled={busy} className="btn btn-ghost px-3 py-2 text-sm">
          {busy ? <Loader2 className="animate-spin" size={14} /> : "Re-check"}
        </button>
      </div>
    </Section>
  );
}
