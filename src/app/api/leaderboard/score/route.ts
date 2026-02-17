import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        // Get top 10 scores
        // ZREVRANGE leaderboard:score 0 9 WITHSCORES
        const result = await redis.zrevrange("leaderboard:score", 0, 9, "WITHSCORES");

        // Result is array [userId, score, userId, score, ...]
        const leaderboard: { userId: string; score: number }[] = [];
        for (let i = 0; i < result.length; i += 2) {
            leaderboard.push({
                userId: result[i],
                score: parseFloat(result[i + 1]),
            });
        }

        // Enhance with user details (username)
        // Optimization: Cache user details or store in Redis hash
        // For now, fetch from DB
        const userIds = leaderboard.map((e) => e.userId);
        const users = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, username: true },
        });

        const userMap = new Map(users.map(u => [u.id, u]));

        const enrichedLeaderboard = leaderboard.map((entry, index) => ({
            rank: index + 1,
            userId: entry.userId,
            username: userMap.get(entry.userId)?.username || `User-${entry.userId.slice(0, 4)}`,
            score: entry.score
        }));

        return NextResponse.json(enrichedLeaderboard);
    } catch (error) {
        console.error("Error in /leaderboard/score:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
