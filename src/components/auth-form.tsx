"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, cn } from "@/lib/client";
import { NATIVE_OPTIONS } from "@/lib/languages";
import { COUNTRIES } from "@/lib/countries";

export function AuthForm({ initial = "signup" }: { initial?: "login" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState(initial);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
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
      </form>
    </div>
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
