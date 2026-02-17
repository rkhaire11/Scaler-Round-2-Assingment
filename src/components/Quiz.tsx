"use client";

import React, { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import useSWR from "swr"; // For leaderboard polling
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Loader2, Trophy, Flame, Brain, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// --- Types ---
type Question = {
    id: string;
    content: string;
    options: string[];
    difficulty: number;
};

type QuizState = {
    sessionId: string | null;
    userId: string | null;
    question: Question | null;
    currentScore: number;
    currentStreak: number;
    currentDifficulty: number;
    loading: boolean;
    answering: boolean;
    feedback: {
        isCorrect: boolean;
        scoreDelta: number;
        correctAnswer?: string; // We might not get this from API if we want to keep it secret, but for UX usually we show it.
        // API currently doesn't return correct answer on 'next', but 'answer' endpoint returns 'correct' boolean.
        // If wrong, we might want to know what was correct.
    } | null;
};

// --- API Helpers ---
// --- API Helpers ---

export default function Quiz() {
    // State
    const [state, setState] = useState<QuizState>({
        sessionId: null,
        userId: null,
        question: null,
        currentScore: 0,
        currentStreak: 0,
        currentDifficulty: 5.0,
        loading: true,
        answering: false,
        feedback: null,
    });

    // Init User & Session
    useEffect(() => {
        let storedUserId = localStorage.getItem("brainbolt_userid");
        if (!storedUserId) {
            storedUserId = uuidv4();
            localStorage.setItem("brainbolt_userid", storedUserId);
        }

        // Start Quiz
        fetchNextQuestion(storedUserId, null);
    }, []);

    const fetchNextQuestion = async (userId: string, sessionId: string | null) => {
        setState((prev) => ({ ...prev, loading: true, feedback: null }));
        try {
            const url = new URL("/api/quiz/next", window.location.origin);
            url.searchParams.set("userId", userId);
            if (sessionId) url.searchParams.set("sessionId", sessionId);

            const res = await fetch(url.toString());
            const data = await res.json();

            if (data.error) throw new Error(data.error);

            setState((prev) => ({
                ...prev,
                userId,
                sessionId: data.sessionId,
                question: data.question,
                currentScore: data.currentScore,
                currentStreak: data.currentStreak,
                currentDifficulty: data.currentDifficulty,
                loading: false,
            }));
        } catch (e: any) {
            console.error("Failed to fetch question", e);
            setState((prev) => ({
                ...prev,
                loading: false,
                feedback: {
                    isCorrect: false,
                    scoreDelta: 0,
                    correctAnswer: "Error connecting to server. Please ensure backend is running.",
                }
            }));
        }
    };

    const handleAnswer = async (answer: string) => {
        if (state.answering || !state.question || !state.userId || !state.sessionId) return;

        setState((prev) => ({ ...prev, answering: true }));

        try {
            const res = await fetch("/api/quiz/answer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: state.userId,
                    sessionId: state.sessionId,
                    questionId: state.question.id,
                    answer,
                }),
            });
            const result = await res.json();

            setState((prev) => ({
                ...prev,
                currentScore: result.totalScore,
                currentStreak: result.newStreak,
                currentDifficulty: result.newDifficulty,
                feedback: {
                    isCorrect: result.correct,
                    scoreDelta: result.scoreDelta,
                },
                answering: false,
            }));

            // Auto-advance after delay
            setTimeout(() => {
                fetchNextQuestion(state.userId!, state.sessionId);
            }, 1500);

        } catch (e) {
            console.error("Failed to submit answer", e);
            setState((prev) => ({ ...prev, answering: false }));
            alert("Failed to submit answer. Check server connection.");
        }
    };

    if (!state.userId && state.loading) {
        return <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">
            {/* HUD */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="bg-secondary/50 border-none">
                    <CardContent className="flex flex-col items-center justify-center p-4">
                        <span className="text-xs text-muted-foreground uppercase font-bold">Score</span>
                        <span className="text-2xl font-black text-primary flex items-center gap-2">
                            <Trophy className="w-5 h-5" /> {Math.round(state.currentScore)}
                        </span>
                    </CardContent>
                </Card>
                <Card className="bg-secondary/50 border-none">
                    <CardContent className="flex flex-col items-center justify-center p-4">
                        <span className="text-xs text-muted-foreground uppercase font-bold">Streak</span>
                        <span className={cn("text-2xl font-black flex items-center gap-2", state.currentStreak > 3 ? "text-orange-500" : "text-foreground")}>
                            <Flame className={cn("w-5 h-5", state.currentStreak > 3 && "animate-pulse")} /> {state.currentStreak}
                        </span>
                    </CardContent>
                </Card>
                <Card className="bg-secondary/50 border-none">
                    <CardContent className="flex flex-col items-center justify-center p-4">
                        <span className="text-xs text-muted-foreground uppercase font-bold">Difficulty</span>
                        <span className="text-2xl font-black text-blue-400 flex items-center gap-2">
                            <Brain className="w-5 h-5" /> {state.currentDifficulty.toFixed(1)}
                        </span>
                    </CardContent>
                </Card>
            </div>

            {/* Main Game Card */}
            <Card className="min-h-[400px] flex flex-col justify-between relative overflow-hidden">
                {state.loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                        <Loader2 className="w-10 h-10 animate-spin text-primary" />
                    </div>
                ) : null}

                {state.feedback && (
                    <div className={cn(
                        "absolute inset-0 flex flex-col items-center justify-center z-20 backdrop-blur-sm transition-all",
                        state.feedback.isCorrect ? "bg-green-500/20" : "bg-red-500/20"
                    )}>
                        {state.feedback.isCorrect ? (
                            <CheckCircle className="w-20 h-20 text-green-500 mb-4 animate-bounce" />
                        ) : (
                            <XCircle className="w-20 h-20 text-red-500 mb-4 animate-shake" />
                        )}
                        <h2 className="text-4xl font-black mb-2">
                            {state.feedback.isCorrect ? "CORRECT!" : "WRONG!"}
                        </h2>
                        <p className="text-xl font-bold">
                            {state.feedback.scoreDelta > 0 ? `+${Math.round(state.feedback.scoreDelta)} pts` : "Streak Reset"}
                        </p>
                    </div>
                )}

                <CardHeader>
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-mono text-muted-foreground p-1 bg-secondary rounded">
                            QID: {state.question?.id.slice(0, 8)}
                        </span>
                    </div>
                    <CardTitle className="text-2xl md:text-3xl leading-tight">
                        {state.question?.content}
                    </CardTitle>
                </CardHeader>

                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.question?.options.map((option, idx) => (
                        <Button
                            key={idx}
                            variant="outline"
                            className="h-auto py-6 text-lg justify-start px-6 hover:border-primary hover:bg-primary/10 transition-all"
                            onClick={() => handleAnswer(option)}
                            disabled={state.answering || state.loading || !!state.feedback}
                        >
                            <span className="mr-4 opacity-50 font-mono text-sm">{String.fromCharCode(65 + idx)}.</span>
                            {option}
                        </Button>
                    ))}
                </CardContent>

                <CardFooter className="justify-center text-muted-foreground text-sm">
                    BrainBolt Adaptive Engine v1.0
                </CardFooter>
            </Card>
        </div>
    );
}
