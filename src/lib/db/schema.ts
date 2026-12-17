import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  jsonb,
  primaryKey,
  serial,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    username: text("username").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    avatar: text("avatar").notNull().default("🦊"),
    avatarColor: text("avatar_color").notNull().default("violet"),
    banner: text("banner").notNull().default("aurora"),
    googleId: text("google_id").unique(),
    bio: text("bio").notNull().default(""),
    country: text("country").notNull().default(""),
    region: text("region").notNull().default(""),
    city: text("city").notNull().default(""),
    college: text("college").notNull().default(""),
    nativeLanguage: text("native_language").notNull().default("en"),
    activeLanguage: text("active_language"),
    xp: integer("xp").notNull().default(0),
    gems: integer("gems").notNull().default(100),
    streak: integer("streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    lastActiveDate: text("last_active_date"),
    streakFreezes: integer("streak_freezes").notNull().default(1),
    xpBoostUntil: timestamp("xp_boost_until", { withTimezone: true }),
    dailyGoal: integer("daily_goal").notNull().default(50),
    arenaRating: integer("arena_rating").notNull().default(1000),
    duelsPlayed: integer("duels_played").notNull().default(0),
    duelsWon: integer("duels_won").notNull().default(0),
    roomsWon: integer("rooms_won").notNull().default(0),
    voiceTurns: integer("voice_turns").notNull().default(0),
    perfectLessons: integer("perfect_lessons").notNull().default(0),
    title: text("title").notNull().default("Rookie Explorer"),
    ownedItems: jsonb("owned_items").$type<string[]>().notNull().default([]),
    onboarded: boolean("onboarded").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email), uniqueIndex("users_username_idx").on(t.username)],
);

export const userLanguages = pgTable(
  "user_languages",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    lang: text("lang").notNull(),
    xp: integer("xp").notNull().default(0),
    lessonsCompleted: integer("lessons_completed").notNull().default(0),
    unlocked: integer("unlocked").notNull().default(0),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lang] })],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    lang: text("lang").notNull(),
    lessonId: text("lesson_id").notNull(),
    stars: integer("stars").notNull().default(0),
    bestAccuracy: integer("best_accuracy").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lang, t.lessonId] })],
);

export const xpEvents = pgTable(
  "xp_events",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    lang: text("lang"),
    source: text("source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("xp_events_user_idx").on(t.userId), index("xp_events_time_idx").on(t.createdAt)],
);

export const dailyStats = pgTable(
  "daily_stats",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    xp: integer("xp").notNull().default(0),
    lessons: integer("lessons").notNull().default(0),
    perfect: integer("perfect").notNull().default(0),
    voiceTurns: integer("voice_turns").notNull().default(0),
    chatTurns: integer("chat_turns").notNull().default(0),
    duelsWon: integer("duels_won").notNull().default(0),
    arenaGames: integer("arena_games").notNull().default(0),
    claimed: jsonb("claimed").$type<string[]>().notNull().default([]),
  },
  (t) => [primaryKey({ columns: [t.userId, t.date] })],
);

export const userBadges = pgTable(
  "user_badges",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    badgeId: text("badge_id").notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.badgeId] })],
);

export const claimedRewards = pgTable(
  "claimed_rewards",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    rewardId: text("reward_id").notNull(),
    claimedAt: timestamp("claimed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.rewardId] })],
);

export const ratings = pgTable("ratings", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  stars: integer("stars").notNull(),
  review: text("review").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ArenaQuestion = {
  prompt: string;
  options: string[];
  answer: number;
  hint?: string;
  /** text the browser should read aloud (listening questions) */
  audio?: string;
  /** big visual shown above the prompt, e.g. an emoji */
  visual?: string;
};

export const duels = pgTable("duels", {
  id: text("id").primaryKey(),
  lang: text("lang").notNull(),
  playerA: text("player_a").notNull(),
  playerB: text("player_b"),
  isBot: boolean("is_bot").notNull().default(false),
  format: text("format").notNull().default("classic"),
  inviteUsername: text("invite_username"),
  questions: jsonb("questions").$type<ArenaQuestion[]>().notNull(),
  scoreA: integer("score_a").notNull().default(0),
  scoreB: integer("score_b").notNull().default(0),
  progressA: integer("progress_a").notNull().default(0),
  progressB: integer("progress_b").notNull().default(0),
  timeA: integer("time_a").notNull().default(0),
  timeB: integer("time_b").notNull().default(0),
  status: text("status").notNull().default("waiting"), // waiting | active | finished
  winner: text("winner"),
  ratingDelta: integer("rating_delta").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true }),
});

export const rooms = pgTable("rooms", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  hostId: text("host_id").notNull(),
  lang: text("lang").notNull(),
  questions: jsonb("questions").$type<ArenaQuestion[]>().notNull(),
  format: text("format").notNull().default("classic"),
  status: text("status").notNull().default("lobby"), // lobby | active | finished
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true }),
});

export const roomPlayers = pgTable(
  "room_players",
  {
    roomCode: text("room_code").notNull().references(() => rooms.code, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    score: integer("score").notNull().default(0),
    progress: integer("progress").notNull().default(0),
    finished: boolean("finished").notNull().default(false),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.roomCode, t.userId] })],
);

export const roomMessages = pgTable("room_messages", {
  id: serial("id").primaryKey(),
  roomCode: text("room_code").notNull().references(() => rooms.code, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const lessonCache = pgTable("lesson_cache", {
  key: text("key").primaryKey(),
  content: jsonb("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;

export const follows = pgTable(
  "follows",
  {
    followerId: text("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    followingId: text("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.followerId, t.followingId] })],
);
