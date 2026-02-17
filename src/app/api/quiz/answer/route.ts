import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { redis } from "@/lib/redis";
import { AdaptiveEngine } from "@/lib/adaptive-engine";
import { GameState, QuestionAttempt } from "@/lib/types";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { userId, sessionId, questionId, answer } = body;

        if (!userId || !sessionId || !questionId || answer === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Fetch Session & Question
        const session = await prisma.gameSession.findUnique({
            where: { id: sessionId },
        });

        if (!session || session.userId !== userId) {
            return NextResponse.json({ error: "Invalid session" }, { status: 404 });
        }

        const question = await prisma.question.findUnique({
            where: { id: questionId },
        });

        if (!question) {
            return NextResponse.json({ error: "Invalid question" }, { status: 404 });
        }

        // 2. Verify Answer
        // Logic: check against correctAnswer field.
        // If options are objects, we might need to parse. For now assuming simple string match.
        const isCorrect = question.correctAnswer === answer;

        // 3. Compute New State
        // Cast history from JSON
        const currentHistory = (session.history as unknown as QuestionAttempt[]) || [];

        const currentState: GameState = {
            currentDifficulty: session.currentDifficulty,
            currentStreak: session.currentStreak,
            score: session.score,
            history: currentHistory,
        };

        const { newDifficulty, newStreak, scoreDelta, newHistory } =
            AdaptiveEngine.processAnswer(currentState, isCorrect);

        const newScore = session.score + scoreDelta;

        // 4. Update Database (Transaction)
        // We update session, create answer log, and update aggregates for user/leaderboard tables

        // Note: User.bestStreak and User.totalScore are aggregated. 
        // We should update them if current session metrics exceed them or add to them.
        // Actually totalScore usually accumulates? Or is it high score? 
        // Requirement says "Live Leaderboards: total user score". Usually means accumulative or max.
        // Let's assume cumulative for "Total Score" unless it's a "High Score" board.
        // BrainBolt sounds like an infinite run, so "High Score" of the session might be better, 
        // but "Total Score" implies lifetime or current run. 
        // Let's stick to "Current Run Score" for the leaderboard for now to make it competitive per session,
        // OR "Lifetime Score". Prompt says "user score... difficulty weight...". 
        // Let's go with Cumulative Session Score for the leaderboard.

        await prisma.$transaction(async (tx) => {
            // Update Session
            await tx.gameSession.update({
                where: { id: sessionId },
                data: {
                    currentDifficulty: newDifficulty,
                    currentStreak: newStreak,
                    score: newScore,
                    history: newHistory as any, // Cast to JSON
                }
            });

            // Log Answer
            await tx.answerLog.create({
                data: {
                    userId,
                    questionId,
                    difficulty: session.currentDifficulty,
                    isCorrect,
                    scoreDelta,
                    streakAtAnswer: session.currentStreak,
                }
            });

            // Update User Best Streak if needed
            if (newStreak > session.currentStreak) { // Optimization: only check if streak increased
                // We need to fetch user's best streak to compare?
                // Or just update if newStreak is high.
                // Let's just update if newStreak > current stored best (need to fetch user)
                // For efficiency, maybe just update blindly or do it async?
                // Let's do it:
                const user = await tx.user.findUnique({ where: { id: userId } });
                if (user && newStreak > user.bestStreak) {
                    await tx.user.update({
                        where: { id: userId },
                        data: { bestStreak: newStreak }
                    });
                }
            }
        });

        // 5. Update Redis Leaderboards (Fire and Forget or Await)
        // We want real-time.
        try {
            await Promise.all([
                redis.zadd("leaderboard:score", newScore, userId),
                redis.zadd("leaderboard:streak", newStreak, userId)
            ]);
        } catch (e) {
            console.error("Redis update failed", e);
            // Don't fail the request if leaderboard update fails
        }

        // Get Rank?
        let rankScore = null;
        let rankStreak = null;
        try {
            // ZREVRANK is 0-indexed, so +1
            rankScore = await redis.zrevrank("leaderboard:score", userId);
            rankStreak = await redis.zrevrank("leaderboard:streak", userId);
        } catch (e) { }

        return NextResponse.json({
            correct: isCorrect,
            newDifficulty,
            newStreak,
            scoreDelta,
            totalScore: newScore,
            leaderboardRankScore: rankScore !== null ? rankScore + 1 : null,
            leaderboardRankStreak: rankStreak !== null ? rankStreak + 1 : null,
        });

    } catch (error) {
        console.error("Error in /quiz/answer:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
