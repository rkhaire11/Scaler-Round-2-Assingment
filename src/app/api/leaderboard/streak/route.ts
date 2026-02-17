import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        // Get top 10 streaks
        const result = await redis.zrevrange("leaderboard:streak", 0, 9, "WITHSCORES");

        // Result is array [userId, streak, userId, streak, ...]
        const leaderboard: { userId: string; streak: number }[] = [];
        for (let i = 0; i < result.length; i += 2) {
            leaderboard.push({
                userId: result[i],
                streak: parseInt(result[i + 1]),
            });
        }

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
            streak: entry.streak
        }));

        return NextResponse.json(enrichedLeaderboard);
    } catch (error) {
        console.error("Error in /leaderboard/streak:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
