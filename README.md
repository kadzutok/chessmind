# ChessMind ♟️

> **Chess that reveals how you think — not just how you play.**

ChessMind is an AI-powered chess platform that analyzes your **cognitive patterns** through the games you play. After each game, you get a psychological profile of your decision-making — the same patterns that show up in engineering interviews, under pressure at work, and in high-stakes situations.

---

## What is this?

Most chess platforms tell you *what* move was wrong. ChessMind tells you *why* — and what it means about how your brain works.

**For developers and engineers**, chess is a proxy for thinking. The way you handle time pressure, calculate risk, and commit to long-term plans in chess is the same way you do it in system design interviews, production incidents, and architectural decisions.

---

## Who is it for?

- **Software engineers** preparing for technical interviews who want to understand their thinking patterns
- **Chess players** who want insight beyond "blunder on move 14"
- **Anyone** curious about their cognitive style under pressure

---

## Why is it valuable?

| Traditional chess platforms | ChessMind |
|---|---|
| "You blundered a piece on move 12" | "You show bias-to-action under time pressure — here's how it appears in system design interviews" |
| Stockfish evaluation bars | Cognitive profile: Risk-taking, Patience, Creativity, Pressure Handling, Strategic Depth |
| Replay your moves | Understand your thinking style |

---

## Features

- ♟️ **Multiplayer** — play with a friend via invite link or find a random opponent via instant matchmaking
- 🤖 **vs AI** — Stockfish from beginner (~800 ELO) to master (~2000+ ELO)  
- 🧠 **AI Analysis** — powered by NVIDIA NIM (Mistral Nemotron), analyzes your game's key decision moments
- 📊 **Cognitive Profile** — radar chart of your thinking traits across 5 dimensions
- 🏆 **Leaderboard** — global ranking of registered players
- 🔐 **Google OAuth** — one-click sign in, profile auto-created

---

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Vanilla CSS
- **Backend**: Supabase (Postgres + Realtime + Auth)
- **Chess Engine**: Stockfish via `stockfish.js`
- **AI Analysis**: NVIDIA NIM (Llama 3.1 70B)
- **Deployment**: Vercel

---

## Getting Started

```bash
git clone https://github.com/yourusername/chessmind
cd chessmind
npm install
cp .env.example .env.local
npm run dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NVIDIA_API_KEY=your_nvidia_nim_key       # get free at build.nvidia.com
ANTHROPIC_API_KEY=your_anthropic_key     # optional fallback
```

### Database Setup

Run `supabase/profiles.sql` in your Supabase SQL Editor to create the `profiles` table, enable RLS policies, and set up the auto-profile trigger.

---

## Live Demo

**[chess-beta-three.vercel.app](https://chess-beta-three.vercel.app)**

---

## License

MIT
