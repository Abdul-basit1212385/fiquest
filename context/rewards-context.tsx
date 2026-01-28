import { BADGE_COLLECTION, TROPHY_COLLECTION } from '@/data/rewards-data';
import type { ChallengeType } from '@/types/challenge';
import type { Badge, StreakData, Trophy, UserLevel } from '@/types/reward';
import {
  calculateLevel,
  calculateTotalPoints,
  extractXPFromRewardLabel,
  getXPForNextLevel,
  LEVEL_THRESHOLDS,
} from '@/utils/points-calculator';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface RewardsState {
  points: number;
  totalXP: number;
  userLevel: UserLevel;
  badges: Badge[];
  trophies: Trophy[];
  totalChallengesCompleted: number;
  totalWorkoutsCompleted: number;
  totalSteps: number;
  streak: StreakData;
  challengesCompletedToday: number;
  lastRewardEarned: Badge | Trophy | null;
}

interface RewardsContextValue extends RewardsState {
  addPoints: (
    points: number,
    challengeType?: ChallengeType,
    applyMultipliers?: boolean
  ) => number;
  awardBadge: (badgeId: string) => void;
  awardTrophy: (trophyId: string) => void;
  registerChallengeCompletion: (meta?: {
    title?: string;
    rewardLabel?: string;
    challengeType?: ChallengeType;
  }) => void;
  updateStreak: () => void;
  incrementWorkouts: () => void;
  addSteps: (steps: number) => void;
  checkAndUnlockBadges: () => void;
}

const RewardsContext = createContext<RewardsContextValue | undefined>(undefined);

export function RewardsProvider({ children }: { children: React.ReactNode }) {
  const [totalXP, setTotalXP] = useState(0);
  const [points, setPoints] = useState(0);
  const [badges, setBadges] = useState<Badge[]>(() =>
    BADGE_COLLECTION.map((b) => ({ ...b }))
  );
  const [trophies, setTrophies] = useState<Trophy[]>(() =>
    TROPHY_COLLECTION.map((t) => ({ ...t }))
  );
  const [totalChallengesCompleted, setTotalChallengesCompleted] = useState(0);
  const [totalWorkoutsCompleted, setTotalWorkoutsCompleted] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [challengesCompletedToday, setChallengesCompletedToday] = useState(0);
  const [lastRewardEarned, setLastRewardEarned] = useState<Badge | Trophy | null>(null);
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: null,
  });

  const userLevel: UserLevel = useMemo(() => {
    const level = calculateLevel(totalXP);
    const xpToNextLevel = getXPForNextLevel(level);
    const currentLevelThreshold = level > 1 ? LEVEL_THRESHOLDS[level - 2] : 0;
    const currentXP = totalXP - currentLevelThreshold;

    return {
      level,
      currentXP,
      xpToNextLevel: xpToNextLevel - currentLevelThreshold,
      totalXP,
    };
  }, [totalXP]);

  const addPoints = (
    value: number,
    challengeType: ChallengeType = 'daily',
    applyMultipliers = true
  ): number => {
    if (!Number.isFinite(value) || value <= 0) return 0;

    let finalPoints = value;

    if (applyMultipliers) {
      const calculation = calculateTotalPoints(
        value,
        streak.currentStreak,
        challengeType,
        challengesCompletedToday,
        userLevel.level
      );
      finalPoints = calculation.totalPoints;
    }

    setPoints((prev) => prev + Math.round(finalPoints));
    setTotalXP((prev) => prev + Math.round(finalPoints));

    return Math.round(finalPoints);
  };

  const awardBadge = (badgeId: string) => {
    setBadges((prev) => {
      const badge = prev.find((b) => b.id === badgeId);
      if (!badge || badge.earnedAt) return prev;

      const updatedBadge = { ...badge, earnedAt: new Date(), progress: 100 };
      setLastRewardEarned(updatedBadge);

      return prev.map((b) => (b.id === badgeId ? updatedBadge : b));
    });
  };

  const awardTrophy = (trophyId: string) => {
    setTrophies((prev) => {
      const trophy = prev.find((t) => t.id === trophyId);
      if (!trophy || trophy.earnedAt) return prev;

      const updatedTrophy = { ...trophy, earnedAt: new Date() };
      setLastRewardEarned(updatedTrophy);

      return prev.map((t) => (t.id === trophyId ? updatedTrophy : t));
    });
  };

  const updateStreak = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    setStreak((prev) => {
      if (!prev.lastActivityDate) {
        return {
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: today,
        };
      }

      const lastDate = new Date(prev.lastActivityDate);
      lastDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        // Same day, no change
        return prev;
      } else if (diffDays === 1) {
        // Consecutive day
        const newStreak = prev.currentStreak + 1;
        return {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, prev.longestStreak),
          lastActivityDate: today,
        };
      } else {
        // Streak broken
        return {
          currentStreak: 1,
          longestStreak: prev.longestStreak,
          lastActivityDate: today,
        };
      }
    });
  };

  const incrementWorkouts = () => {
    setTotalWorkoutsCompleted((prev) => prev + 1);
  };

  const addSteps = (steps: number) => {
    setTotalSteps((prev) => prev + steps);
  };

  const checkAndUnlockBadges = () => {
    badges.forEach((badge) => {
      if (badge.earnedAt) return; // Already unlocked

      let shouldUnlock = false;
      let progress = 0;

      switch (badge.unlockCondition.type) {
        case 'challenges':
          progress = (totalChallengesCompleted / badge.unlockCondition.target) * 100;
          shouldUnlock = totalChallengesCompleted >= badge.unlockCondition.target;
          break;
        case 'workouts':
          progress = (totalWorkoutsCompleted / badge.unlockCondition.target) * 100;
          shouldUnlock = totalWorkoutsCompleted >= badge.unlockCondition.target;
          break;
        case 'steps':
          progress = (totalSteps / badge.unlockCondition.target) * 100;
          shouldUnlock = totalSteps >= badge.unlockCondition.target;
          break;
        case 'streak':
          progress = (streak.currentStreak / badge.unlockCondition.target) * 100;
          shouldUnlock = streak.currentStreak >= badge.unlockCondition.target;
          break;
        case 'level':
          progress = (userLevel.level / badge.unlockCondition.target) * 100;
          shouldUnlock = userLevel.level >= badge.unlockCondition.target;
          break;
      }

      // Update progress
      if (progress !== badge.progress) {
        setBadges((prev) =>
          prev.map((b) => (b.id === badge.id ? { ...b, progress: Math.min(progress, 100) } : b))
        );
      }

      // Unlock if condition met
      if (shouldUnlock) {
        awardBadge(badge.id);
        addPoints(badge.xpReward, 'daily', false); // Bonus XP for unlocking badge
      }
    });
  };

  const registerChallengeCompletion: RewardsContextValue['registerChallengeCompletion'] = (
    meta
  ) => {
    const baseXP = meta?.rewardLabel ? extractXPFromRewardLabel(meta.rewardLabel) : 50;
    const challengeType = meta?.challengeType || 'daily';

    // Add points with multipliers
    addPoints(baseXP, challengeType, true);

    // Update stats
    setTotalChallengesCompleted((prev) => prev + 1);
    setChallengesCompletedToday((prev) => prev + 1);
    updateStreak();

    // Check for badge unlocks
    setTimeout(() => checkAndUnlockBadges(), 100);
  };

  // Reset daily challenges counter at midnight
  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const timer = setTimeout(() => {
      setChallengesCompletedToday(0);
    }, msUntilMidnight);

    return () => clearTimeout(timer);
  }, [challengesCompletedToday]);

  // Check badges on mount and when stats change
  useEffect(() => {
    checkAndUnlockBadges();
  }, [totalChallengesCompleted, totalWorkoutsCompleted, totalSteps, streak.currentStreak, userLevel.level]);

  const value = useMemo<RewardsContextValue>(
    () => ({
      points,
      totalXP,
      userLevel,
      badges,
      trophies,
      totalChallengesCompleted,
      totalWorkoutsCompleted,
      totalSteps,
      streak,
      challengesCompletedToday,
      lastRewardEarned,
      addPoints,
      awardBadge,
      awardTrophy,
      registerChallengeCompletion,
      updateStreak,
      incrementWorkouts,
      addSteps,
      checkAndUnlockBadges,
    }),
    [
      points,
      totalXP,
      userLevel,
      badges,
      trophies,
      totalChallengesCompleted,
      totalWorkoutsCompleted,
      totalSteps,
      streak,
      challengesCompletedToday,
      lastRewardEarned,
    ]
  );

  return <RewardsContext.Provider value={value}>{children}</RewardsContext.Provider>;
}

export function useRewards() {
  const ctx = useContext(RewardsContext);
  if (!ctx) {
    throw new Error('useRewards must be used within a RewardsProvider');
  }
  return ctx;
}



