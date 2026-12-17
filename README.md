<p align="center">
  <img src="public/icon.svg" width="96" alt="Babelfire logo" />
</p>

<h1 align="center">Babelfire</h1>
<p align="center"><b>Every language. One fire. Talk your way to fluent.</b></p>

Babelfire is a full language-learning web app with an AI voice tutor that understands your mother tongue, or any mix of languages (Hinglish, Spanglish, Taglish...), and answers back out loud.

## Features

- **52 languages**, from Spanish, French, Japanese, Korean and Hindi to Swahili, Tamil, Latin, Sanskrit and Hawaiian.
- **A roadmap from zero to pro** for every language: 7 stages (A1 Foundations, A2 Explorer, B1 Voyager, B2 Navigator, C1 Strategist, C2 Virtuoso, PRO Legend), 8 units each, 224 lessons per language.
- **Voice tutor in every lesson.** Speak in your mother tongue or a mix of languages, it replies sentence by sentence while it thinks, speaks target-language phrases in a native voice, and lets you interrupt it. Hands-free conversation mode included.
- **Voice role-play scenarios**: café, airport, job interview, doctor, shopping, first date, hotel, free talk.
- **"Ask AI" chatbot** for grammar, homework, culture or anything else, plus a floating "Ask Lingo" helper on every screen.
- **Lesson types**: intro cards, multiple choice, listening, matching pairs, sentence building, typing, speaking (pronunciation scored), fill in the blank. Mistakes come back until you get them right.
- **Gamification**: XP, levels, leagues, daily streak with streak freezes, streak reward chests (3 to 365 days), 6 daily quests, 30 badges, gems and a shop (streak freezes, 2x XP potion, avatar rings, titles, mythic avatars).
- **Competition**: 1v1 duels (random, friend challenge or bot), multiplayer rooms with a join code and live chat, and an arena rating (ELO).
- **Leaderboards** by world, country, state/region, city, college, language and friends, weekly or all-time, by XP, arena rating or streak.
- **Profiles** with badges, level, languages learnt, duel and room stats, followers.
- **App ratings and reviews.**
- **Dark and light mode**, an entrance animation (shown once per visit), and a fully responsive layout for phones.
- Signup and login on the landing page, with onboarding for mother tongue, target language, level and daily goal.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Drizzle ORM with PostgreSQL, JWT cookie sessions, and any OpenAI-compatible AI API (Groq by default, Google Gemini also works). Speech uses the browser's built-in speech recognition and voices, with a Whisper fallback on the server.

## Run it locally

```bash
npm install
cp .env.example .env      # then fill in the values
npm run db:push           # creates the database tables
npm run dev               # open http://localhost:3000
```

## Deploy

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for step-by-step instructions (Vercel + Neon Postgres + a free Groq key, about 15 minutes).

## License

See [LICENSE](LICENSE). Made by [SSG-8055](https://github.com/SSG-8055).
