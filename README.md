# ♟️ ChessMind — Strategic Intelligence Platform

**ChessMind** is a high-performance chess ecosystem that bridges the gap between grandmaster logic and engineering leadership. It uses AI to translate your chess decisions into strategic insights for career and system design.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime-green?style=for-the-badge&logo=supabase)](https://supabase.com)
[![Stockfish](https://img.shields.io/badge/Stockfish-v16-red?style=for-the-badge&logo=chess.com)](https://stockfishchess.org)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-6366f1?style=for-the-badge&logo=stripe)](https://stripe.com)

---

## 🌟 Core Pillars

### 🤖 Cognitive AI Coaching
*   **System Design Lens:** Our AI doesn't just show "blunders"; it explains them through the lens of engineering trade-offs, resource management, and risk mitigation.
*   **Gemini 2.5 Integration:** Leveraging Google's latest models for nuanced, multi-turn game analysis and strategic feedback.
*   **Moment Cards:** Interactive snapshots of critical decision points for focused post-game reflection.

### ⚡ Competitive Arena
*   **Real-time Multiplayer:** Low-latency games powered by Supabase Realtime and persistent PostgreSQL state.
*   **AI Battleground:** Train against **Stockfish.js** with precision-tuned difficulty levels from "Novice" to "Grandmaster".
*   **Global Matchmaking:** Seamless queue system with ELO-based pairing and anti-cheat verification.

### 📚 Skill Acquisition
*   **Interactive Skill Tree:** A RPG-like progression system for tactical patterns. Unlock "nodes" as you solve puzzles.
*   **MindShorts:** A high-retention vertical video feed for tactical bites and community highlights.
*   **Hall of Fame:** Explore a deep database of Grandmaster profiles and historical masterpieces.

---

## 🎨 Premium Design System

ChessMind is built with a **Glassmorphism** design language, emphasizing depth, transparency, and high contrast.

*   **Custom Themes:** Choose from Neo, Wood, Glass, and Minimal piece sets.
*   **Fluid Animations:** Powered by `framer-motion` for a tactile, responsive feel.
*   **Dark Mode Native:** Optimized for high-focus deep work environments.

---

## 🛠 Engineering Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) |
| **Logic** | TypeScript (Strict Mode) |
| **Database** | PostgreSQL (Supabase) |
| **Realtime** | Supabase Broadcast/Presence |
| **Engine** | Stockfish.js (WebAssembly) |
| **Styling** | Tailwind CSS + CSS Modules |
| **Analytics** | Google Gemini API / NVIDIA API |

---

## 🚀 Getting Started

### 1. Requirements
- Node.js 18+ 
- Supabase Project
- API Keys for NVIDIA/Gemini

### 2. Installation
```bash
git clone https://github.com/yourusername/chessmind.git
cd chessmind
npm install
```

### 3. Environment Config
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_admin_key
NVIDIA_API_KEY=your_key
GEMINI_API_KEY=your_key
NEXT_PUBLIC_URL=http://localhost:3000
```

### 4. Development
```bash
npm run dev
```

---

## 📂 Project Architecture

- `/app` — Type-safe routing and Server Actions.
- `/components` — Atomic design components (ui, layouts, game).
- `/lib` — Core business logic, chess utils, and theme providers.
- `/public` — Optimized assets including custom WebAssembly builds for Stockfish.

---

## 📝 License & Community

Designed and engineered with ❤️ for the global chess community. 

- **Vision:** To make strategic thinking accessible through the world's greatest game.
- **Support:** Open an issue or join our Discord.

---

*ChessMind — Elevate your game, elevate your mind.*
