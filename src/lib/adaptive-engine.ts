import { GameState, QuestionAttempt } from "./types";

interface AdaptiveConfig {
    baseStep: number;
    maxDifficulty: number;
    minDifficulty: number;
    volatilityWindow: number; 
}

const DEFAULT_CONFIG: AdaptiveConfig = {
    baseStep: 0.5,
    maxDifficulty: 10,
    minDifficulty: 1,
    volatilityWindow: 3,
};

export class AdaptiveEngine {
   
    static processAnswer(
        currentState: GameState,
        isCorrect: boolean,
        config = DEFAULT_CONFIG
    ): {
        newDifficulty: number;
        newStreak: number;
        scoreDelta: number;
        newHistory: QuestionAttempt[];
    } {
        const { currentDifficulty, currentStreak, history } = currentState;
        const step = config.baseStep;

        
        const newStreak = isCorrect ? currentStreak + 1 : 0;

      
        const streakMultiplier = Math.min(newStreak * 0.1, 1.0);
        const scoreDelta = isCorrect
            ? (currentDifficulty * 10) * (1 + streakMultiplier)
            : 0;

      
        let change = 0;

        if (isCorrect) {
           
            const escalationBonus = newStreak >= 3 ? 0.2 : 0;
            change = step + escalationBonus;
        } else {
           
            change = -step;
        }

        if (history.length >= 2) {
            const last = history[history.length - 1];
            const secondLast = history[history.length - 2];

           
            const wasCorrect = last.isCorrect;
            const prevWasCorrect = secondLast.isCorrect;

            if (isCorrect !== wasCorrect || wasCorrect !== prevWasCorrect) {
               
                if (isCorrect !== wasCorrect) {
                    change *= 0.5; 
                }
            }
        }

        let newDifficulty = currentDifficulty + change;

      
        newDifficulty = Math.max(
            config.minDifficulty,
            Math.min(config.maxDifficulty, newDifficulty)
        );

        newDifficulty = Math.round(newDifficulty * 10) / 10;

      
        const newAttempt: QuestionAttempt = {
            isCorrect,
            difficulty: currentDifficulty,
            timestamp: Date.now(),
        };

      
        const newHistory = [...history, newAttempt].slice(-config.volatilityWindow * 2);

        return {
            newDifficulty,
            newStreak,
            scoreDelta,
            newHistory,
        };
    }
}
