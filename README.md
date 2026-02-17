# BrainBolt - Adaptive Infinite Quiz Platform

BrainBolt is a real-time, adaptive quiz platform that adjusts difficulty based on user performance. It features a streak system, dynamic scoring, and live leaderboards powered by Redis.

## 🚀 Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS v4
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (via Prisma ORM)
- **Cache/Real-time**: Redis (for Leaderboards)
- **Containerization**: Docker & Docker Compose

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- Docker & Docker Compose

### 1. Clone & Install
```bash
git clone <repository-url>
cd brainbolt
npm install
```

### 2. Start Infrastructure
Start PostgreSQL and Redis containers:
```bash
docker compose up -d
```

### 3. Database Setup
Initialize the database schema and seed questions:
```bash
# Push schema to DB
npx prisma db push

# Seed initial question bank
npx prisma db seed
```

### 4. Run Application
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to start the quiz.

## 🧠 Adaptive Engine
The core of BrainBolt is its adaptive algorithm (`src/lib/adaptive-engine.ts`):
- **Difficulty Range**: 1.0 - 10.0
- **Dynamic Adjustment**: Difficulty increases on correct answers, decreases on wrong ones.
- **Stabilization**: Prevents "ping-pong" effect (rapid oscillation) by dampening difficulty changes when user performance fluctuates unpredictably.
- **Streak Logic**: 
  - Correct answers increment streak.
  - Streak multipliers boost score (capped at 2.0x).
  - **Decay**: Inactivity > 1 hour resets streak.

## 🏆 Leaderboards
Powered by Redis Sorted Sets for O(log N) real-time ranking:
- **Top Scores**: `/api/leaderboard/score`
- **Top Streaks**: `/api/leaderboard/streak`

## 📂 Project Structure
```
├── prisma/             # DB Schema & Seeds
├── public/             # Static assets
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── api/        # Backend API Endpoints
│   │   └── page.tsx    # Main Frontend View
│   ├── components/     # React Components (Quiz, Leaderboard)
│   ├── lib/            # Utilities (AdaptiveEngine, Redis, DB)
└── docker-compose.yml  # Infrastructure Config
```
