export type ChallengeType = 'daily' | 'weekly' | 'monthly';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  target: number;
  current: number;
  unit: string;
  reward: string;
  joined: boolean;
  completed: boolean;
}








