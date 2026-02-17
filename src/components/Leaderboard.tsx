"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Medal, Trophy, Zap } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type LeaderboardEntry = {
    rank: number;
    userId: string;
    username: string;
    score?: number;
    streak?: number;
};

export default function Leaderboard() {
    const { data: scores } = useSWR<LeaderboardEntry[]>("/api/leaderboard/score", fetcher, { refreshInterval: 2000 });
    const { data: streaks } = useSWR<LeaderboardEntry[]>("/api/leaderboard/streak", fetcher, { refreshInterval: 2000 });

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Score Leaderboard */}
            <Card className="bg-gradient-to-br from-card to-background border-primary/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        Top Scorers
                    </CardTitle>
                    <CardDescription>Highest total scores this session</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-4">
                        {scores && scores.map((entry) => (
                            <li key={entry.userId} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <span className={`font-mono font-bold w-6 text-center ${entry.rank <= 3 ? "text-yellow-500" : "text-muted-foreground"}`}>
                                        #{entry.rank}
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-sm">{entry.username}</span>
                                        <span className="text-[10px] text-muted-foreground md:hidden">Score: {Math.round(entry.score!)}</span>
                                    </div>
                                </div>
                                <span className="font-black text-primary font-mono hidden md:block">
                                    {Math.round(entry.score!).toLocaleString()}
                                </span>
                            </li>
                        ))}
                        {!scores && <div className="text-center text-muted-foreground p-4">Loading...</div>}
                    </ul>
                </CardContent>
            </Card>

            {/* Streak Leaderboard */}
            <Card className="bg-gradient-to-br from-card to-background border-orange-500/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Zap className="w-5 h-5 text-orange-500" />
                        Highest Streaks
                    </CardTitle>
                    <CardDescription>Consistent styling champions</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-4">
                        {streaks && streaks.map((entry) => (
                            <li key={entry.userId} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <span className={`font-mono font-bold w-6 text-center ${entry.rank <= 3 ? "text-orange-500" : "text-muted-foreground"}`}>
                                        #{entry.rank}
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-sm">{entry.username}</span>
                                        <span className="text-[10px] text-muted-foreground md:hidden">{entry.streak} 🔥</span>
                                    </div>
                                </div>
                                <span className="font-black text-orange-500 font-mono hidden md:block">
                                    {entry.streak} 🔥
                                </span>
                            </li>
                        ))}
                        {!streaks && <div className="text-center text-muted-foreground p-4">Loading...</div>}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
