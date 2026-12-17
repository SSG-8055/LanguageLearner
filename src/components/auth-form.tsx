"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, cn } from "@/lib/client";
import { NATIVE_OPTIONS } from "@/lib/languages";
import { COUNTRIES } from "@/lib/countries";

const GOOGLE_ERRORS: Record<string, string> = {
  "google-off": "Google sign-in isn't switched on for this site yet. Use your email and password for now.",
  "google-cancelled": "Google sign-in was cancelled. Try again whenever you're ready.",
  "google-expired": "That Google sign-in took too long. Please try again.",
  "google-unverified": "Your Google email isn't verified yet, so we couldn't use it. Verify it with Google or sign up with email.",
  "google-failed": "Google sign-in didn't go through. Please try again, or use your email and password.",
};

export function AuthForm({ initial = "signup", google = false, error }: { initial?: "login" | "signup"; google?: boolean; error?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState(initial);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [gBusy, setGBusy] = useState(false);
  const [err, setErr] = useState(error ? GOOGLE_ERRORS[error] ?? "Sign-in didn't go through. Please try again." : "");
  const [show, setShow] = useState(false);
  const [f, setF] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    login: "",
    nativeLanguage: "hi",
    country: "India",
    region: "",
    city: "",
    college: "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (mode === "signup" && step === 0) {
      if (!f.name || !f.username || !f.email || f.password.length < 6) {
        setErr(f.password.length < 6 ? "Password needs at least 6 characters" : "Please fill in every field");
        return;
      }
      setStep(1);
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const r = await api<{ onboarded: boolean }>("/api/auth/login", { method: "POST", json: { login: f.login, password: f.password } });
        router.push(r.onboarded ? "/learn" : "/onboarding");
      } else {
        await api("/api/auth/signup", {
          method: "POST",
          json: { name: f.name, username: f.username, email: f.email, password: f.password, nativeLanguage: f.nativeLanguage, country: f.country, region: f.region, city: f.city, college: f.college },
        });
        router.push("/onboarding");
      }
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      if (mode === "signup" && /email|username/i.test((e as Error).message)) setStep(0);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-6 grid grid-cols-2 rounded-full border border-line bg-card-2 p-1 text-sm font-bold">
        {(["signup", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setStep(0);
              setErr("");
            }}
            className={cn("relative rounded-full py-2.5 transition-colors", mode === m ? "text-lime-ink" : "text-muted hover:text-fg")}
          >
            {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
            <span className="relative">{m === "signup" ? "Create account" : "Log in"}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3">
        <AnimatePresence mode="wait">
          {mode === "login" ? (
            <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              <Field label="Email or username">
                <input className="input" autoComplete="username" value={f.login} onChange={set("login")} placeholder="you@example.com" />
              </Field>
              <Field label="Password">
                <PasswordInput value={f.password} onChange={set("password")} show={show} setShow={setShow} />
              </Field>
            </motion.div>
          ) : step === 0 ? (
            <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Your name">
                  <input className="input" value={f.name} onChange={set("name")} placeholder="Aarav Sharma" autoComplete="name" />
                </Field>
                <Field label="Username">
                  <input className="input" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} placeholder="aarav_speaks" />
                </Field>
              </div>
              <Field label="Email">
                <input className="input" type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
              </Field>
              <Field label="Password">
                <PasswordInput value={f.password} onChange={set("password")} show={show} setShow={setShow} newPw />
              </Field>
            </motion.div>
          ) : (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              <Field label="Your mother tongue (the helper will understand it)">
                <select className="input" value={f.nativeLanguage} onChange={set("nativeLanguage")}>
                  {NATIVE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.name} · {l.native}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Country">
                  <select className="input" value={f.country} onChange={set("country")}>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="State / region">
                  <input className="input" value={f.region} onChange={set("region")} placeholder="Maharashtra" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City">
                  <input className="input" value={f.city} onChange={set("city")} placeholder="Pune" />
                </Field>
                <Field label="College / school (optional)">
                  <input className="input" value={f.college} onChange={set("college")} placeholder="IIT Bombay" />
                </Field>
              </div>
              <p className="text-xs text-muted">Used for your country, region, city and college leaderboards. You can change it any time.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {err && <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-sm font-semibold text-coral">{err}</p>}

        <div className="flex gap-2 pt-2">
          {mode === "signup" && step === 1 && (
            <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
              <ArrowLeft size={16} />
            </button>
          )}
          <button className="btn btn-primary flex-1 py-3.5 text-base" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" size={18} /> : mode === "login" ? "Let's go" : step === 0 ? "Next" : "Start my journey"}
            {!busy && <ArrowRight size={18} />}
          </button>
        </div>
        {mode === "signup" && (
          <div className="flex justify-center gap-1.5 pt-1">
            {[0, 1].map((s) => (
              <span key={s} className={cn("h-1.5 rounded-full transition-all", s === step ? "w-6 bg-lime" : "w-1.5 bg-line-strong")} />
            ))}
          </div>
        )}
        {google && step === 0 && (
          <>
            <div className="flex items-center gap-3 pt-1 text-xs font-semibold uppercase tracking-wider text-muted">
              <span className="h-px flex-1 bg-line-strong" />
              or
              <span className="h-px flex-1 bg-line-strong" />
            </div>
            <a
              href={`/api/auth/google?mode=${mode}`}
              onClick={() => setGBusy(true)}
              className="btn btn-ghost w-full py-3.5 text-base"
            >
              {gBusy ? <Loader2 className="animate-spin" size={18} /> : <GoogleLogo />}
              {mode === "login" ? "Log in with Google" : "Sign up with Google"}
            </a>
          </>
        )}
      </form>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}

function PasswordInput({
  value,
  onChange,
  show,
  setShow,
  newPw,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean;
  setShow: (b: boolean) => void;
  newPw?: boolean;
}) {
  return (
    <div className="relative">
      <input className="input pr-11" type={show ? "text" : "password"} value={value} onChange={onChange} placeholder="••••••••" autoComplete={newPw ? "new-password" : "current-password"} />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg" aria-label="Show password">
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
