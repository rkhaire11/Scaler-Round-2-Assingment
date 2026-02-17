export type QuestionAttempt = {
    isCorrect: boolean;
    difficulty: number;
    timestamp: number;
};

export type GameState = {
    currentDifficulty: number;
    currentStreak: number;
    score: number;
    history: QuestionAttempt[];
};
