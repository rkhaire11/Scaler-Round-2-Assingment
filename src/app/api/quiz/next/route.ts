import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { redis } from "@/lib/redis"; // For future use if we cache session state
import { AdaptiveEngine } from "@/lib/adaptive-engine";
import { GameState, QuestionAttempt } from "@/lib/types";
import { v4 as uuidv4 } from 'uuid'; // Need to install uuid or just use crypto

// Using Web Crypto API for UUID if not installed, or just install uuid
// implementing simple uuid for now to avoid dependency if not needed
function generateUUID() {
    return crypto.randomUUID();
}

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get("userId");
    const sessionId = searchParams.get("sessionId");

    if (!userId) {
        return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    try {
        let session;
        let isNewSession = false;

        if (sessionId) {
            session = await prisma.gameSession.findUnique({
                where: { id: sessionId },
                include: { user: true },
            });
        }

        if (!session) {
            // Create new session or find existing active one for user?
            // For now, let's create a fresh session if no sessionId provided

            // Ensure user exists
            let user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) {
                // In a real app, this might be an error or auto-create. Auto-creating for demo.
                try {
                    user = await prisma.user.create({
                        data: {
                            id: userId,
                            username: `User-${userId.slice(0, 4)}` // rudimentary username
                        }
                    });
                } catch (e) {
                    // specific handling if user created in parallel
                    user = await prisma.user.findUnique({ where: { id: userId } });
                }
            }

            session = await prisma.gameSession.create({
                data: {
                    userId: userId,
                    currentDifficulty: 5.0, // Start at median difficulty
                    currentStreak: 0,
                    score: 0,
                    history: [],
                },
                include: { user: true }
            });
            isNewSession = true;
        } else {
            // Streak Decay (Inactivity > 1 hour)
            const lastUpdate = new Date(session.updatedAt).getTime();
            const now = Date.now();
            const DECAY_THRESHOLD = 60 * 60 * 1000; // 1 Hour

            if (now - lastUpdate > DECAY_THRESHOLD && session.currentStreak > 0) {
                session = await prisma.gameSession.update({
                    where: { id: session.id },
                    data: { currentStreak: 0 },
                    include: { user: true }
                });
            }
        }

        // Determine difficulty for next question
        // If it's a new session, use default.
        // If existing, it's already in session.currentDifficulty (updated by answer endpoint)

        // We need to fetch a question with difficulty close to currentDifficulty.
        // Let's find questions within range [diff - 0.5, diff + 0.5] first, then widen if needed.
        // Actually, simple logic: order by absolute difference from target difficulty.

        // Prisma doesn't support ABS(x - y) in orderBy easily without raw query.
        // Let's try raw query or fetch a range.

        const targetDiff = session.currentDifficulty;

        // Fetch a pool of questions around the target difficulty
        // Optimization: in production, cache these pools in Redis.
        const questionPool = await prisma.question.findMany({
            where: {
                difficulty: {
                    gte: targetDiff - 1.0,
                    lte: targetDiff + 1.0
                }
            },
            take: 20
        });

        let selectedQuestion;

        if (questionPool.length > 0) {
            // Randomly pick one
            const randomIndex = Math.floor(Math.random() * questionPool.length);
            selectedQuestion = questionPool[randomIndex];
        } else {
            // Fallback: find any question
            selectedQuestion = await prisma.question.findFirst();
        }

        if (!selectedQuestion) {
            return NextResponse.json({ error: "No questions available" }, { status: 500 });
        }

        // Hide correct answer
        const { correctAnswer, ...safeQuestion } = selectedQuestion;

        return NextResponse.json({
            sessionId: session.id,
            question: safeQuestion,
            currentScore: session.score,
            currentStreak: session.currentStreak,
            currentDifficulty: session.currentDifficulty,
            stateVersion: session.updatedAt.getTime(), // Simple versioning
        });

    } catch (error) {
        console.error("Error in /quiz/next:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
