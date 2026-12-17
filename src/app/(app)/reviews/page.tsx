"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Loader2 } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { useToast } from "@/components/toast";
import { useCelebrate } from "@/components/celebrate";
import { api, cn, confetti } from "@/lib/client";

type R = {
  average: number;
  count: number;
  distribution: Record<string, number>;
  recent: { stars: number; review: string; name: string; username: string; avatar: string; avatarColor: string; country: string; createdAt: string }[];
  mine: { stars: number; review: string } | null;
};

const LABELS = ["", "Not for me", "Could be better", "It's good", "Love it", "Best app ever!"];

export default function ReviewsPage() {
  const [data, setData] = useState<R | null>(null);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const celebrate = useCelebrate();
  const load = () =>
    api<R>("/api/rating").then((d) => {
      setData(d);
      if (d.mine) {
        setStars(d.mine.stars);
        setText(d.mine.review);
      }
    });
  useEffect(() => {
    load();
  }, []);
  async function submit() {
    setBusy(true);
    try {
      const r = await api<{ newBadges: string[] }>("/api/rating", { method: "POST", json: { stars, review: text } });
      confetti();
      toast("Thanks for rating Babelfire!", "success", "💜");
      if (r.newBadges.length) celebrate(r.newBadges.map((id) => ({ kind: "badge" as const, id })));
      load();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }
  const shown = hover || stars;
  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        <div className="card p-6 text-center">
          <div className="font-display text-6xl font-black">{data?.count ? data.average.toFixed(1) : "–"}</div>
          <div className="mt-2 flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={22} className={s <= Math.round(data?.average ?? 0) ? "fill-amber text-amber" : "text-line-strong"} />
            ))}
          </div>
          <div className="mt-1 text-sm text-muted">{data?.count ?? 0} ratings</div>
          <div className="mt-5 space-y-1.5">
            {[5, 4, 3, 2, 1].map((s) => {
              const n = data?.distribution[s] ?? 0;
              const pct = data?.count ? (n / data.count) * 100 : 0;
              return (
                <div key={s} className="flex items-center gap-2 text-sm">
                  <span className="w-3 font-mono">{s}</span>
                  <Star size={12} className="fill-amber text-amber" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-card-2">
                    <motion.div className="h-full rounded-full bg-amber" initial={{ width: 0 }} animate={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right font-mono text-xs text-muted">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-black">{data?.mine ? "Update your rating" : "Rate Babelfire"}</h2>
          <div className="mt-4 flex justify-center gap-2" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((s) => (
              <motion.button key={s} whileHover={{ scale: 1.25, rotate: 10 }} whileTap={{ scale: 0.9 }} onMouseEnter={() => setHover(s)} onClick={() => setStars(s)} aria-label={`${s} stars`}>
                <Star size={40} className={cn("transition-colors", s <= shown ? "fill-amber text-amber drop-shadow-[0_0_10px_rgba(255,176,0,.6)]" : "text-line-strong")} />
              </motion.button>
            ))}
          </div>
          <div className="mt-2 h-5 text-center text-sm font-bold text-amber">{LABELS[shown]}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={4} className="input mt-4 resize-none" placeholder="What do you love? What should we add?" />
          <button onClick={submit} disabled={!stars || busy} className="btn btn-primary mt-3 w-full">
            {busy ? <Loader2 className="animate-spin" size={16} /> : data?.mine ? "Update rating" : "Submit rating"}
          </button>
        </div>
      </div>
      <div>
        <h2 className="mb-4 font-display text-2xl font-black">What learners say</h2>
        {data?.recent.length ? (
          <div className="columns-1 gap-4 md:columns-2">
            {data.recent.map((r, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card mb-4 break-inside-avoid p-5">
                <div className="flex items-center gap-3">
                  <Avatar emoji={r.avatar} color={r.avatarColor} size={36} />
                  <div>
                    <div className="text-sm font-bold">{r.name}</div>
                    <div className="text-xs text-muted">
                      @{r.username}
                      {r.country ? ` · ${r.country}` : ""}
                    </div>
                  </div>
                  <div className="ml-auto flex">
                    {Array.from({ length: r.stars }).map((_, k) => (
                      <Star key={k} size={13} className="fill-amber text-amber" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed">{r.review}</p>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card p-10 text-center text-muted">No written reviews yet. Yours could be the first!</div>
        )}
      </div>
    </div>
  );
}
