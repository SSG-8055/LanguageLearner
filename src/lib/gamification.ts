// ---------- Levels ----------
// XP needed to reach level n is 50 * n * (n - 1) (L2 = 100, L3 = 300, L10 = 4500 ...)
export function levelFromXp(xp: number) {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const cur = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, cur, next, progress: (xp - cur) / (next - cur) };
}

// ---------- Leagues (by total XP) ----------
export const LEAGUES = [
  { name: "Bronze", min: 0, emoji: "🥉", color: "#cd7f32" },
  { name: "Silver", min: 500, emoji: "🥈", color: "#c0c0c0" },
  { name: "Gold", min: 1500, emoji: "🥇", color: "#ffd700" },
  { name: "Sapphire", min: 4000, emoji: "💎", color: "#3d7bff" },
  { name: "Ruby", min: 8000, emoji: "❤️‍🔥", color: "#ff3864" },
  { name: "Emerald", min: 15000, emoji: "💚", color: "#2ee59d" },
  { name: "Obsidian", min: 30000, emoji: "🖤", color: "#9a7bff" },
  { name: "Diamond", min: 60000, emoji: "💠", color: "#7ff6ff" },
];
export function leagueFor(xp: number) {
  let l = LEAGUES[0];
  for (const x of LEAGUES) if (xp >= x.min) l = x;
  return l;
}

// ---------- Arena rank (by rating) ----------
export function arenaRank(rating: number) {
  if (rating >= 1800) return { name: "Grandmaster", emoji: "👑" };
  if (rating >= 1600) return { name: "Master", emoji: "🔮" };
  if (rating >= 1400) return { name: "Diamond", emoji: "💠" };
  if (rating >= 1250) return { name: "Platinum", emoji: "🛡️" };
  if (rating >= 1100) return { name: "Gold", emoji: "🥇" };
  if (rating >= 950) return { name: "Silver", emoji: "🥈" };
  return { name: "Bronze", emoji: "🥉" };
}

// ---------- Streak rewards ----------
export const STREAK_REWARDS = [
  { id: "streak-3", days: 3, gems: 30, freezes: 0, title: "Spark", emoji: "✨" },
  { id: "streak-7", days: 7, gems: 75, freezes: 1, title: "On Fire", emoji: "🔥" },
  { id: "streak-14", days: 14, gems: 150, freezes: 1, title: "Unstoppable", emoji: "⚡" },
  { id: "streak-30", days: 30, gems: 300, freezes: 2, title: "Monthly Monster", emoji: "🐲" },
  { id: "streak-50", days: 50, gems: 500, freezes: 2, title: "Half-Century", emoji: "🏏" },
  { id: "streak-100", days: 100, gems: 1000, freezes: 3, title: "Centurion", emoji: "💯" },
  { id: "streak-180", days: 180, gems: 2000, freezes: 3, title: "Half-Year Hero", emoji: "🦸" },
  { id: "streak-365", days: 365, gems: 5000, freezes: 5, title: "Year Legend", emoji: "👑" },
];

// ---------- Daily quests ----------
export type DailyStatsLike = {
  xp: number;
  lessons: number;
  perfect: number;
  voiceTurns: number;
  chatTurns: number;
  duelsWon: number;
  arenaGames: number;
};

export const QUESTS: { id: string; title: string; emoji: string; goal: number; gems: number; key: keyof DailyStatsLike }[] = [
  { id: "q-xp", title: "Earn 50 XP", emoji: "⚡", goal: 50, gems: 15, key: "xp" },
  { id: "q-lessons", title: "Finish 3 lessons", emoji: "📘", goal: 3, gems: 20, key: "lessons" },
  { id: "q-perfect", title: "Ace a lesson with 100%", emoji: "🎯", goal: 1, gems: 20, key: "perfect" },
  { id: "q-voice", title: "Talk 5 times with the voice tutor", emoji: "🎙️", goal: 5, gems: 25, key: "voiceTurns" },
  { id: "q-chat", title: "Ask the AI helper 3 questions", emoji: "💬", goal: 3, gems: 10, key: "chatTurns" },
  { id: "q-arena", title: "Play 2 duels or rooms", emoji: "⚔️", goal: 2, gems: 25, key: "arenaGames" },
];

// ---------- Shop ----------
export const SHOP_ITEMS = [
  { id: "freeze", name: "Streak Freeze", emoji: "🧊", price: 200, desc: "Protects your streak for one missed day. Stack up to 5.", consumable: true },
  { id: "boost", name: "Double XP Potion", emoji: "🧪", price: 150, desc: "Earn 2x XP for the next 30 minutes.", consumable: true },
  { id: "frame-neon", name: "Neon Avatar Ring", emoji: "💫", price: 400, desc: "A glowing animated ring around your avatar.", consumable: false },
  { id: "frame-gold", name: "Golden Crown Ring", emoji: "👑", price: 900, desc: "Royalty. Shown on your profile and leaderboards.", consumable: false },
  { id: "title-polyglot", name: "Title: The Polyglot", emoji: "🗺️", price: 600, desc: "Unlock a special title for your profile.", consumable: false },
  { id: "title-wizard", name: "Title: Word Wizard", emoji: "🧙", price: 600, desc: "Unlock a special title for your profile.", consumable: false },
  { id: "title-ninja", name: "Title: Grammar Ninja", emoji: "🥷", price: 600, desc: "Unlock a special title for your profile.", consumable: false },
  { id: "avatar-pack", name: "Mythic Avatar Pack", emoji: "🐉", price: 500, desc: "Unlocks 8 mythic avatars: dragon, unicorn, phoenix and more.", consumable: false },
];

export const BASE_AVATARS = ["🦊", "🐼", "🐯", "🦁", "🐸", "🐙", "🦉", "🐨", "🐧", "🦄", "🐬", "🐝"];
export const MYTHIC_AVATARS = ["🐉", "🦅", "🧜", "🧚", "🧞", "🦖", "🪐", "👾"];
export const AVATAR_COLORS = ["violet", "lime", "coral", "cyan", "amber", "pink"] as const;

export const TITLES_FREE = ["Rookie Explorer", "Word Hunter", "Accent Chaser"];

// ---------- Badges ----------
export type BadgeCtx = {
  xp: number;
  streak: number;
  longestStreak: number;
  languages: number;
  lessons: number;
  perfect: number;
  duelsWon: number;
  duelsPlayed: number;
  roomsWon: number;
  voiceTurns: number;
  arenaRating: number;
  rated: boolean;
  following: number;
  hour: number;
  maxLangLessons: number;
};

export const BADGES: { id: string; name: string; desc: string; emoji: string; tier: "bronze" | "silver" | "gold" | "legend"; test: (c: BadgeCtx) => boolean }[] = [
  { id: "first-steps", name: "First Steps", desc: "Complete your first lesson", emoji: "👣", tier: "bronze", test: (c) => c.lessons >= 1 },
  { id: "ten-lessons", name: "Bookworm", desc: "Complete 10 lessons", emoji: "📚", tier: "bronze", test: (c) => c.lessons >= 10 },
  { id: "fifty-lessons", name: "Scholar", desc: "Complete 50 lessons", emoji: "🎓", tier: "silver", test: (c) => c.lessons >= 50 },
  { id: "two-hundred", name: "Professor", desc: "Complete 200 lessons", emoji: "🧑‍🏫", tier: "gold", test: (c) => c.lessons >= 200 },
  { id: "streak-3", name: "Kindling", desc: "Reach a 3 day streak", emoji: "🕯️", tier: "bronze", test: (c) => c.longestStreak >= 3 },
  { id: "streak-7", name: "Week Warrior", desc: "Reach a 7 day streak", emoji: "🔥", tier: "silver", test: (c) => c.longestStreak >= 7 },
  { id: "streak-30", name: "Inferno", desc: "Reach a 30 day streak", emoji: "🌋", tier: "gold", test: (c) => c.longestStreak >= 30 },
  { id: "streak-100", name: "Eternal Flame", desc: "Reach a 100 day streak", emoji: "☄️", tier: "legend", test: (c) => c.longestStreak >= 100 },
  { id: "xp-1k", name: "Rising Star", desc: "Earn 1,000 XP", emoji: "⭐", tier: "bronze", test: (c) => c.xp >= 1000 },
  { id: "xp-10k", name: "Supernova", desc: "Earn 10,000 XP", emoji: "🌟", tier: "gold", test: (c) => c.xp >= 10000 },
  { id: "xp-50k", name: "Galaxy Brain", desc: "Earn 50,000 XP", emoji: "🌌", tier: "legend", test: (c) => c.xp >= 50000 },
  { id: "bilingual", name: "Bilingual", desc: "Start learning 2 languages", emoji: "🗣️", tier: "bronze", test: (c) => c.languages >= 2 },
  { id: "polyglot", name: "Polyglot", desc: "Start learning 5 languages", emoji: "🌐", tier: "silver", test: (c) => c.languages >= 5 },
  { id: "hyperpolyglot", name: "Hyperpolyglot", desc: "Start learning 10 languages", emoji: "🪐", tier: "legend", test: (c) => c.languages >= 10 },
  { id: "stage-a1", name: "A1 Certified", desc: "Finish the Foundations stage in any language", emoji: "🌱", tier: "silver", test: (c) => c.maxLangLessons >= 32 },
  { id: "stage-b1", name: "B1 Certified", desc: "Finish the Voyager stage in any language", emoji: "✈️", tier: "gold", test: (c) => c.maxLangLessons >= 96 },
  { id: "stage-pro", name: "Legend Certified", desc: "Finish the whole roadmap in a language", emoji: "👑", tier: "legend", test: (c) => c.maxLangLessons >= 224 },
  { id: "perfect-1", name: "Sharpshooter", desc: "Finish a lesson with 100% accuracy", emoji: "🎯", tier: "bronze", test: (c) => c.perfect >= 1 },
  { id: "perfect-25", name: "Perfectionist", desc: "25 perfect lessons", emoji: "💎", tier: "gold", test: (c) => c.perfect >= 25 },
  { id: "duel-1", name: "First Blood", desc: "Win your first duel", emoji: "⚔️", tier: "bronze", test: (c) => c.duelsWon >= 1 },
  { id: "duel-10", name: "Duelist", desc: "Win 10 duels", emoji: "🤺", tier: "silver", test: (c) => c.duelsWon >= 10 },
  { id: "duel-50", name: "Gladiator", desc: "Win 50 duels", emoji: "🏟️", tier: "gold", test: (c) => c.duelsWon >= 50 },
  { id: "room-1", name: "Room Champion", desc: "Win a multiplayer room", emoji: "🏆", tier: "silver", test: (c) => c.roomsWon >= 1 },
  { id: "arena-1300", name: "Arena Elite", desc: "Reach 1300 arena rating", emoji: "🛡️", tier: "gold", test: (c) => c.arenaRating >= 1300 },
  { id: "voice-10", name: "Chatterbox", desc: "Talk 10 times with the voice tutor", emoji: "🎙️", tier: "bronze", test: (c) => c.voiceTurns >= 10 },
  { id: "voice-100", name: "Silver Tongue", desc: "Talk 100 times with the voice tutor", emoji: "👅", tier: "gold", test: (c) => c.voiceTurns >= 100 },
  { id: "night-owl", name: "Night Owl", desc: "Learn after 11 PM", emoji: "🦉", tier: "bronze", test: (c) => c.hour >= 23 || c.hour < 4 },
  { id: "early-bird", name: "Early Bird", desc: "Learn before 7 AM", emoji: "🐦", tier: "bronze", test: (c) => c.hour >= 4 && c.hour < 7 },
  { id: "critic", name: "Critic", desc: "Rate the app", emoji: "📝", tier: "bronze", test: (c) => c.rated },
  { id: "social", name: "Social Butterfly", desc: "Follow 3 learners", emoji: "🦋", tier: "bronze", test: (c) => c.following >= 3 },
];

export const BADGE_MAP = Object.fromEntries(BADGES.map((b) => [b.id, b]));

/** XP for finishing a lesson */
export function lessonXp(kind: string, accuracy: number, combo: number) {
  const base = kind === "boss" ? 30 : kind === "speak" ? 15 : 12;
  const acc = accuracy >= 100 ? 8 : accuracy >= 80 ? 4 : 0;
  return base + acc + Math.min(10, Math.floor(combo / 3) * 2);
}

export function stars(accuracy: number) {
  return accuracy >= 100 ? 3 : accuracy >= 80 ? 2 : 1;
}
