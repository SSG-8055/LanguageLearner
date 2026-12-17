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
  level: number;
  gems: number;
  banners: number;
  formatWins: Record<string, number>;
  formatsPlayed: number;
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
  // ---- streaks & study ----
  { id: "streak-14", name: "Fortnight Fire", desc: "Reach a 14 day streak", emoji: "🧨", tier: "silver", test: (c) => c.longestStreak >= 14 },
  { id: "streak-50", name: "Wildfire", desc: "Reach a 50 day streak", emoji: "🌪️", tier: "gold", test: (c) => c.longestStreak >= 50 },
  { id: "streak-365", name: "Year of Fire", desc: "Reach a 365 day streak", emoji: "🐲", tier: "legend", test: (c) => c.longestStreak >= 365 },
  { id: "lessons-500", name: "Lesson Machine", desc: "Complete 500 lessons", emoji: "🤖", tier: "legend", test: (c) => c.lessons >= 500 },
  { id: "stage-c1", name: "C1 Certified", desc: "Finish the Strategist stage in any language", emoji: "🧠", tier: "gold", test: (c) => c.maxLangLessons >= 160 },
  { id: "xp-5k", name: "Shooting Star", desc: "Earn 5,000 XP", emoji: "🌠", tier: "silver", test: (c) => c.xp >= 5000 },
  { id: "xp-100k", name: "Infinite", desc: "Earn 100,000 XP", emoji: "♾️", tier: "legend", test: (c) => c.xp >= 100000 },
  { id: "level-10", name: "Double Digits", desc: "Reach level 10", emoji: "🔟", tier: "silver", test: (c) => c.level >= 10 },
  { id: "level-25", name: "Veteran", desc: "Reach level 25", emoji: "🎖️", tier: "gold", test: (c) => c.level >= 25 },
  { id: "level-50", name: "Mythic", desc: "Reach level 50", emoji: "🦄", tier: "legend", test: (c) => c.level >= 50 },
  { id: "voice-500", name: "Golden Voice", desc: "Talk 500 times with the voice tutor", emoji: "🎤", tier: "legend", test: (c) => c.voiceTurns >= 500 },
  // ---- arena ----
  { id: "duel-100", name: "Arena Legend", desc: "Win 100 duels", emoji: "🐉", tier: "legend", test: (c) => c.duelsWon >= 100 },
  { id: "room-5", name: "Room Royalty", desc: "Win 5 multiplayer rooms", emoji: "🎪", tier: "gold", test: (c) => c.roomsWon >= 5 },
  { id: "room-25", name: "Party Boss", desc: "Win 25 multiplayer rooms", emoji: "🥳", tier: "legend", test: (c) => c.roomsWon >= 25 },
  { id: "arena-1600", name: "Master Duelist", desc: "Reach 1600 arena rating", emoji: "🔮", tier: "gold", test: (c) => c.arenaRating >= 1600 },
  { id: "arena-1800", name: "Grandmaster", desc: "Reach 1800 arena rating", emoji: "🧙", tier: "legend", test: (c) => c.arenaRating >= 1800 },
  { id: "win-blitz", name: "Lightning Fast", desc: "Win a Blitz duel", emoji: "⚡", tier: "silver", test: (c) => (c.formatWins.blitz ?? 0) >= 1 },
  { id: "win-listening", name: "Golden Ears", desc: "Win an Ear Battle duel", emoji: "👂", tier: "silver", test: (c) => (c.formatWins.listening ?? 0) >= 1 },
  { id: "win-translate", name: "Living Dictionary", desc: "Win a Translator duel", emoji: "📖", tier: "silver", test: (c) => (c.formatWins.translate ?? 0) >= 1 },
  { id: "win-emoji", name: "Emoji Whisperer", desc: "Win an Emoji Rush duel", emoji: "😜", tier: "bronze", test: (c) => (c.formatWins.emoji ?? 0) >= 1 },
  { id: "win-spelling", name: "Spelling Champion", desc: "Win a Spelling Bee duel", emoji: "🐝", tier: "silver", test: (c) => (c.formatWins.spelling ?? 0) >= 1 },
  { id: "win-sudden", name: "Survivor", desc: "Win a Sudden Death duel", emoji: "💀", tier: "gold", test: (c) => (c.formatWins.sudden ?? 0) >= 1 },
  { id: "win-mayhem", name: "Chaos Master", desc: "Win a Mayhem duel", emoji: "🎲", tier: "gold", test: (c) => (c.formatWins.mayhem ?? 0) >= 1 },
  { id: "all-formats", name: "Arena Explorer", desc: "Play all 8 duel types", emoji: "🧭", tier: "silver", test: (c) => c.formatsPlayed >= 8 },
  // ---- collecting & social ----
  { id: "gems-1000", name: "Gem Hoarder", desc: "Hold 1,000 gems at once", emoji: "💰", tier: "gold", test: (c) => c.gems >= 1000 },
  { id: "banners-5", name: "Collector", desc: "Own 5 profile banners", emoji: "🖼️", tier: "silver", test: (c) => c.banners >= 5 },
  { id: "social-10", name: "Influencer", desc: "Follow 10 learners", emoji: "📣", tier: "silver", test: (c) => c.following >= 10 },
];

/** Profile banners: the big cover behind your profile. Some are bought with gems, some are earned. */
export type Banner = { id: string; name: string; emoji: string; bg: string; price?: number; badge?: string; hint?: string };
export const BANNERS: Banner[] = [
  { id: "aurora", name: "Aurora", emoji: "🌌", bg: "linear-gradient(120deg,#8b6dff,#ff5ec4 55%,#5ce1e6)" },
  { id: "lime-wave", name: "Lime Wave", emoji: "🌊", bg: "linear-gradient(135deg,#c6ff3d,#5ce1e6 60%,#2a6bff)" },
  { id: "sunset", name: "Sunset Boulevard", emoji: "🌇", bg: "linear-gradient(135deg,#ff9a3d,#ff5a5f 45%,#8b3dff)", price: 250 },
  { id: "ocean", name: "Deep Ocean", emoji: "🐋", bg: "radial-gradient(circle at 20% 20%,#5ce1e6,transparent 45%),linear-gradient(160deg,#0a3d62,#062a49 60%,#01111f)", price: 250 },
  { id: "sakura", name: "Sakura Bloom", emoji: "🌸", bg: "radial-gradient(circle at 80% 30%,#fff0f6,transparent 35%),linear-gradient(135deg,#ffb7d5,#ff7eb6 50%,#c84b9e)", price: 350 },
  { id: "diwali", name: "Festival of Lights", emoji: "🪔", bg: "radial-gradient(circle at 15% 80%,#ffd166,transparent 30%),radial-gradient(circle at 85% 20%,#ff9f1c,transparent 30%),linear-gradient(135deg,#5a189a,#9d0208)", price: 350 },
  { id: "neon-city", name: "Neon City", emoji: "🌃", bg: "repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 2px,transparent 2px 40px),linear-gradient(135deg,#ff00c8,#2d00f7 55%,#00f0ff)", price: 450 },
  { id: "jungle", name: "Jungle Trek", emoji: "🌴", bg: "radial-gradient(circle at 70% 30%,#b7e4c7,transparent 35%),linear-gradient(135deg,#1b4332,#2d6a4f 50%,#95d5b2)", price: 300 },
  { id: "arctic", name: "Arctic Glow", emoji: "❄️", bg: "radial-gradient(circle at 30% 30%,#ffffff,transparent 40%),linear-gradient(135deg,#a2d2ff,#cdb4db 60%,#e0fbfc)", price: 300 },
  { id: "retro", name: "Retro Wave", emoji: "📼", bg: "repeating-linear-gradient(0deg,rgba(255,255,255,.08) 0 2px,transparent 2px 18px),linear-gradient(180deg,#2b1055,#d53369 60%,#ffcb6b)", price: 500 },
  { id: "matrix", name: "Code Rain", emoji: "💻", bg: "repeating-linear-gradient(90deg,rgba(0,255,120,.18) 0 1px,transparent 1px 14px),linear-gradient(180deg,#001b0e,#003d1f)", price: 500 },
  { id: "rainbow", name: "Pride Rainbow", emoji: "🌈", bg: "linear-gradient(90deg,#ff5a5f,#ffb84d,#ffe66d,#c6ff3d,#5ce1e6,#8b6dff,#ff5ec4)", price: 400 },
  { id: "lava", name: "Lava Core", emoji: "🌋", bg: "radial-gradient(circle at 50% 120%,#ffb703,transparent 50%),linear-gradient(160deg,#370617,#9d0208 50%,#f48c06)", badge: "streak-30", hint: "Earn the Inferno badge (30 day streak)" },
  { id: "galaxy", name: "Galaxy Brain", emoji: "🪐", bg: "radial-gradient(circle at 20% 30%,rgba(255,255,255,.7) 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.6) 0 1px,transparent 2px),radial-gradient(circle at 40% 80%,#ff5ec4,transparent 40%),linear-gradient(135deg,#10002b,#3c096c 50%,#240046)", badge: "xp-10k", hint: "Earn the Supernova badge (10,000 XP)" },
  { id: "arena-gold", name: "Champion's Gold", emoji: "🏆", bg: "radial-gradient(circle at 70% 20%,#fff3b0,transparent 35%),linear-gradient(135deg,#b8860b,#ffd700 50%,#8a6d00)", badge: "duel-10", hint: "Earn the Duelist badge (10 duel wins)" },
  { id: "dragon", name: "Dragon Fire", emoji: "🐉", bg: "radial-gradient(circle at 80% 80%,#ffd166,transparent 35%),linear-gradient(135deg,#03071e,#6a040f 45%,#e85d04)", badge: "win-sudden", hint: "Win a Sudden Death duel" },
  { id: "polyglot", name: "Tower of Babel", emoji: "🗼", bg: "repeating-conic-gradient(from 0deg,#8b6dff 0 15deg,#5ce1e6 15deg 30deg,#c6ff3d 30deg 45deg,#ff5ec4 45deg 60deg)", badge: "polyglot", hint: "Learn 5 languages (Polyglot badge)" },
  { id: "legend", name: "Legend's Crown", emoji: "👑", bg: "radial-gradient(circle at 50% 0%,#fff,transparent 30%),linear-gradient(135deg,#1a1a1a,#3a2a00 40%,#ffd700)", badge: "stage-pro", hint: "Finish a whole roadmap (Legend Certified)" },
];
export const BANNER_MAP = Object.fromEntries(BANNERS.map((b) => [b.id, b])) as Record<string, Banner>;

/** Banners a user can use right now. */
export function unlockedBanners(owned: string[], badges: string[]) {
  return BANNERS.filter((b) => (!b.price && !b.badge) || owned.includes(`banner:${b.id}`) || (b.badge && badges.includes(b.badge))).map((b) => b.id);
}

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
