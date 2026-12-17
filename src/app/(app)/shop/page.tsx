"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gem, Check } from "lucide-react";
import { useMe } from "@/components/me";
import { useToast } from "@/components/toast";
import { BANNERS, SHOP_ITEMS, unlockedBanners } from "@/lib/gamification";
import { api, cn, confetti, sfx } from "@/lib/client";

export default function ShopPage() {
  const { me, refresh } = useMe();
  const toast = useToast();
  const [busy, setBusy] = useState("");
  if (!me) return null;
  async function buy(id: string, name: string) {
    setBusy(id);
    try {
      await api("/api/shop", { method: "POST", json: { itemId: id } });
      sfx.win();
      confetti();
      toast(`${name} is yours!`, "success", "🛍️");
      await refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy("");
    }
  }
  const myBadges = me.badges.map((b) => b.badgeId);
  const unlocked = unlockedBanners(me.user.ownedItems, myBadges);
  async function equip(id: string) {
    try {
      await api("/api/me", { method: "PATCH", json: { banner: id } });
      sfx.tap();
      toast("Banner equipped!", "success", "🖼️");
      await refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black">Shop</h1>
          <p className="text-muted">Earn gems from quests, checkpoints, duels and streak rewards.</p>
        </div>
        <div className="chip border-cyan/40 bg-cyan/10 px-5 py-2.5 text-lg">
          <Gem className="text-cyan" size={20} /> <span className="font-mono font-black">{me.user.gems}</span>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SHOP_ITEMS.map((it, i) => {
          const owned = !it.consumable && me.user.ownedItems.includes(it.id);
          const count = it.id === "freeze" ? me.user.streakFreezes : null;
          return (
            <motion.div key={it.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -6 }} className="card flex flex-col p-5">
              <motion.div whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }} className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-card-2 text-6xl">
                {it.emoji}
              </motion.div>
              <div className="mt-4 font-display font-black">{it.name}</div>
              <p className="mt-1 flex-1 text-sm text-muted">{it.desc}</p>
              {count !== null && <div className="mt-2 text-xs font-bold text-cyan">You have {count}/5</div>}
              <button disabled={owned || busy === it.id || me.user.gems < it.price} onClick={() => buy(it.id, it.name)} className={cn("btn mt-4 w-full", owned ? "btn-ghost" : "btn-primary")}>
                {owned ? (
                  <>
                    <Check size={16} /> Owned
                  </>
                ) : (
                  <>
                    <Gem size={16} /> {it.price}
                  </>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="mb-4 mt-12 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-black">Profile banners</h2>
          <p className="text-sm text-muted">The big cover on your profile. Buy them with gems, or unlock legendary ones with badges.</p>
        </div>
        <span className="chip">
          🖼️ {unlocked.length}/{BANNERS.length} unlocked
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BANNERS.map((b, i) => {
          const has = unlocked.includes(b.id);
          const equipped = (me.user.banner ?? "aurora") === b.id;
          return (
            <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -4 }} className={cn("card overflow-hidden", equipped && "ring-2 ring-lime")}>
              <div className="relative h-28" style={{ background: b.bg }}>
                <span className="absolute bottom-2 right-3 text-4xl drop-shadow-lg">{b.emoji}</span>
                {!has && <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-3xl">🔒</div>}
                {equipped && <span className="absolute left-3 top-3 rounded-full bg-lime px-2 py-0.5 text-xs font-black text-lime-ink">EQUIPPED</span>}
              </div>
              <div className="flex items-center gap-3 p-4">
                <div className="flex-1">
                  <div className="font-display font-black">{b.name}</div>
                  <div className="text-xs text-muted">{b.badge ? `🏅 ${b.hint}` : b.price ? "Shop exclusive" : "Free for everyone"}</div>
                </div>
                {has ? (
                  <button disabled={equipped} onClick={() => equip(b.id)} className={cn("btn px-4 py-2 text-sm", equipped ? "btn-ghost" : "btn-iris")}>
                    {equipped ? <Check size={14} /> : "Equip"}
                  </button>
                ) : b.price ? (
                  <button disabled={busy === `banner:${b.id}` || me.user.gems < b.price} onClick={() => buy(`banner:${b.id}`, b.name)} className="btn btn-primary px-4 py-2 text-sm">
                    <Gem size={14} /> {b.price}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-muted">Locked</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
