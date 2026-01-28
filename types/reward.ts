export enum RewardType {
  BADGE = 'BADGE',
  TROPHY = 'TROPHY',
  ACHIEVEMENT = 'ACHIEVEMENT',
}

export enum RewardTier {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
  DIAMOND = 'DIAMOND',
}

export enum RewardCategory {
  STEPS = 'STEPS',
  WORKOUTS = 'WORKOUTS',
  CONSISTENCY = 'CONSISTENCY',
  MILESTONES = 'MILESTONES',
  SOCIAL = 'SOCIAL',
}

export interface UnlockCondition {
  type: 'steps' | 'workouts' | 'challenges' | 'streak' | 'level' | 'custom';
  target: number;
  current?: number;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: RewardTier;
  category: RewardCategory;
  type: RewardType;
  unlockCondition: UnlockCondition;
  rarity: number; // 1-100, higher = more rare
  xpReward: number;
}

export interface Badge extends Reward {
  type: RewardType.BADGE;
  earnedAt?: Date;
  progress: number; // 0-100
}

export interface Trophy extends Reward {
  type: RewardType.TROPHY;
  earnedAt?: Date;
  rank?: number; // For competitive trophies
}

export interface Achievement extends Reward {
  type: RewardType.ACHIEVEMENT;
  earnedAt?: Date;
  isSecret: boolean; // Hidden until unlocked
}

export interface UserLevel {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
  totalXP: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date | null;
}

export const TIER_COLORS: Record<RewardTier, string> = {
  [RewardTier.BRONZE]: '#CD7F32',
  [RewardTier.SILVER]: '#C0C0C0',
  [RewardTier.GOLD]: '#FFD700',
  [RewardTier.PLATINUM]: '#E5E4E2',
  [RewardTier.DIAMOND]: '#B9F2FF',
};

export const TIER_GLOW_COLORS: Record<RewardTier, string> = {
  [RewardTier.BRONZE]: 'rgba(205, 127, 50, 0.4)',
  [RewardTier.SILVER]: 'rgba(192, 192, 192, 0.4)',
  [RewardTier.GOLD]: 'rgba(255, 215, 0, 0.5)',
  [RewardTier.PLATINUM]: 'rgba(229, 228, 226, 0.5)',
  [RewardTier.DIAMOND]: 'rgba(185, 242, 255, 0.6)',
};
