import type { ChallengeType } from '@/types/challenge';

export interface PointsCalculationResult {
    basePoints: number;
    streakMultiplier: number;
    difficultyMultiplier: number;
    comboBonus: number;
    levelBonus: number;
    totalPoints: number;
}

// XP thresholds for each level (exponential growth)
export const LEVEL_THRESHOLDS: number[] = Array.from({ length: 50 }, (_, i) => {
    const level = i + 1;
    return Math.floor(100 * Math.pow(level, 1.5));
});

export function calculateLevel(totalXP: number): number {
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
        if (totalXP < LEVEL_THRESHOLDS[i]) {
            return i + 1;
        }
    }
    return 50; // Max level
}

export function getXPForNextLevel(currentLevel: number): number {
    if (currentLevel >= 50) return 0;
    return LEVEL_THRESHOLDS[currentLevel];
}

export function getStreakMultiplier(streakDays: number): number {
    if (streakDays >= 30) return 2.0; // 30+ days: 2x
    if (streakDays >= 14) return 1.75; // 14-29 days: 1.75x
    if (streakDays >= 7) return 1.5; // 7-13 days: 1.5x
    if (streakDays >= 3) return 1.25; // 3-6 days: 1.25x
    return 1.0; // Less than 3 days: 1x
}

export function getDifficultyMultiplier(challengeType: ChallengeType): number {
    switch (challengeType) {
        case 'daily':
            return 1.0;
        case 'weekly':
            return 2.0;
        case 'monthly':
            return 3.0;
        default:
            return 1.0;
    }
}

export function calculateComboBonus(challengesCompletedToday: number): number {
    if (challengesCompletedToday >= 5) return 100; // 5+ challenges: +100 XP
    if (challengesCompletedToday >= 3) return 50; // 3-4 challenges: +50 XP
    if (challengesCompletedToday >= 2) return 20; // 2 challenges: +20 XP
    return 0; // 1 challenge: no bonus
}

export function calculateLevelBonus(userLevel: number, basePoints: number): number {
    // 1% bonus per level (max 50% at level 50)
    const bonusPercentage = Math.min(userLevel, 50) / 100;
    return Math.floor(basePoints * bonusPercentage);
}

export function calculateTotalPoints(
    basePoints: number,
    streakDays: number,
    challengeType: ChallengeType,
    challengesCompletedToday: number,
    userLevel: number
): PointsCalculationResult {
    const streakMultiplier = getStreakMultiplier(streakDays);
    const difficultyMultiplier = getDifficultyMultiplier(challengeType);
    const comboBonus = calculateComboBonus(challengesCompletedToday);

    // Apply multipliers to base points
    const multipliedPoints = Math.floor(
        basePoints * streakMultiplier * difficultyMultiplier
    );

    const levelBonus = calculateLevelBonus(userLevel, multipliedPoints);
    const totalPoints = multipliedPoints + comboBonus + levelBonus;

    return {
        basePoints,
        streakMultiplier,
        difficultyMultiplier,
        comboBonus,
        levelBonus,
        totalPoints,
    };
}

export function extractXPFromRewardLabel(rewardLabel: string): number {
    const match = rewardLabel.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
}
