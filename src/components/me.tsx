"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/client";

export type Me = {
  user: {
    id: string;
    email: string;
    username: string;
    name: string;
    avatar: string;
    avatarColor: string;
    bio: string;
    country: string;
    region: string;
    city: string;
    college: string;
    nativeLanguage: string;
    activeLanguage: string | null;
    xp: number;
    gems: number;
    streak: number;
    longestStreak: number;
    lastActiveDate: string | null;
    streakFreezes: number;
    xpBoostUntil: string | null;
    dailyGoal: number;
    arenaRating: number;
    duelsPlayed: number;
    duelsWon: number;
    roomsWon: number;
    voiceTurns: number;
    perfectLessons: number;
    title: string;
    ownedItems: string[];
    banner?: string;
    onboarded: boolean;
    createdAt: string;
  };
  languages: { lang: string; xp: number; lessonsCompleted: number; unlocked: number; startedAt: string }[];
  badges: { badgeId: string; earnedAt: string }[];
  claimedRewards: string[];
  daily: { xp: number; lessons: number; perfect: number; voiceTurns: number; chatTurns: number; duelsWon: number; arenaGames: number; claimed: string[] };
};

const Ctx = createContext<{ me: Me | null; refresh: () => Promise<void> }>({ me: null, refresh: async () => {} });

export function MeProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const refresh = useCallback(async () => {
    try {
      setMe(await api<Me>("/api/me"));
    } catch {
      /* session expired: the server layout will redirect on next navigation */
    }
  }, []);
  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);
  return <Ctx.Provider value={{ me, refresh }}>{children}</Ctx.Provider>;
}

export const useMe = () => useContext(Ctx);
