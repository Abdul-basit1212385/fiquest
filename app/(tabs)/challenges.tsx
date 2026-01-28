import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { ChallengeCard } from '@/components/challenges/challenge-card';
import { ChallengeDetailModal } from '@/components/challenges/challenge-detail-modal';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Challenge } from '@/types/challenge';

// Dummy data for challenges
const dailyChallenges: Challenge[] = [
  {
    id: '1',
    title: '10,000 Steps Today',
    description: 'Walk 10,000 steps to complete this challenge',
    type: 'daily',
    target: 10000,
    current: 0,
    unit: 'steps',
    reward: '50 XP',
    joined: false,
    completed: false,
  },
  {
    id: '2',
    title: '30 Min Cardio',
    description: 'Complete 30 minutes of cardio exercise',
    type: 'daily',
    target: 30,
    current: 0,
    unit: 'minutes',
    reward: '75 XP',
    joined: false,
    completed: false,
  },
  {
    id: '3',
    title: 'Drink 8 Glasses of Water',
    description: 'Stay hydrated! Drink 8 glasses of water',
    type: 'daily',
    target: 8,
    current: 0,
    unit: 'glasses',
    reward: '30 XP',
    joined: false,
    completed: false,
  },
];

const weeklyChallenges: Challenge[] = [
  {
    id: '4',
    title: '5 Workouts This Week',
    description: 'Complete 5 workout sessions this week',
    type: 'weekly',
    target: 5,
    current: 0,
    unit: 'workouts',
    reward: '200 XP',
    joined: false,
    completed: false,
  },
  {
    id: '5',
    title: '70,000 Steps This Week',
    description: 'Walk 70,000 steps throughout the week',
    type: 'weekly',
    target: 70000,
    current: 0,
    unit: 'steps',
    reward: '300 XP',
    joined: false,
    completed: false,
  },
  {
    id: '6',
    title: 'Complete 3 Strength Training',
    description: 'Do 3 strength training sessions',
    type: 'weekly',
    target: 3,
    current: 0,
    unit: 'sessions',
    reward: '250 XP',
    joined: false,
    completed: false,
  },
];

const monthlyChallenges: Challenge[] = [
  {
    id: '7',
    title: '300,000 Steps This Month',
    description: 'Walk 300,000 steps this month',
    type: 'monthly',
    target: 300000,
    current: 0,
    unit: 'steps',
    reward: '1000 XP',
    joined: false,
    completed: false,
  },
  {
    id: '8',
    title: '20 Workouts This Month',
    description: 'Complete 20 workout sessions',
    type: 'monthly',
    target: 20,
    current: 0,
    unit: 'workouts',
    reward: '1500 XP',
    joined: false,
    completed: false,
  },
  {
    id: '9',
    title: 'Master Consistency',
    description: 'Work out for 25 days this month',
    type: 'monthly',
    target: 25,
    current: 0,
    unit: 'days',
    reward: '2000 XP',
    joined: false,
    completed: false,
  },
];

type ChallengeType = 'daily' | 'weekly' | 'monthly';

export default function ChallengesScreen() {
  const colorScheme = useColorScheme();
  const [selectedType, setSelectedType] = useState<ChallengeType>('daily');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [challenges, setChallenges] = useState({
    daily: dailyChallenges,
    weekly: weeklyChallenges,
    monthly: monthlyChallenges,
  });

  const getCurrentChallenges = () => {
    // Filter out completed challenges
    return challenges[selectedType].filter((c) => !c.completed);
  };

  const handleChallengeUpdate = (updatedChallenge: Challenge) => {
    setChallenges((prev) => ({
      ...prev,
      [updatedChallenge.type]: prev[updatedChallenge.type].map((c) =>
        c.id === updatedChallenge.id ? updatedChallenge : c
      ),
    }));
    
    // Auto-close modal if challenge is completed
    if (updatedChallenge.completed && selectedChallenge?.id === updatedChallenge.id) {
      setTimeout(() => {
        setSelectedChallenge(null);
      }, 3000); // Close after level-up animation (3 seconds)
    }
  };

  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Challenges
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Complete challenges to earn rewards and level up!
        </ThemedText>
      </ThemedView>

      {/* Challenge Type Tabs */}
      <ThemedView style={styles.tabContainer}>
        {(['daily', 'weekly', 'monthly'] as ChallengeType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.tab,
              selectedType === type && {
                backgroundColor: colors.tint,
              },
            ]}
            onPress={() => setSelectedType(type)}>
            <ThemedText
              style={[
                styles.tabText,
                selectedType === type && styles.tabTextActive,
              ]}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ThemedView>

      {/* Challenges List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {getCurrentChallenges().length > 0 ? (
          getCurrentChallenges().map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onPress={() => {
                // Prevent opening completed challenges
                if (!challenge.completed) {
                  setSelectedChallenge(challenge);
                }
              }}
              onUpdate={handleChallengeUpdate}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <IconSymbol name="trophy.fill" size={80} color={colors.tint} />
            <ThemedText type="title" style={styles.emptyTitle}>
              All Challenges Complete! 🎉
            </ThemedText>
            <ThemedText style={styles.emptyDescription}>
              You've completed all {selectedType} challenges! Check back tomorrow for new challenges.
            </ThemedText>
          </View>
        )}
      </ScrollView>

      {/* Challenge Detail Modal */}
      {selectedChallenge && (
        <ChallengeDetailModal
          challenge={selectedChallenge}
          visible={!!selectedChallenge}
          onClose={() => setSelectedChallenge(null)}
          onUpdate={handleChallengeUpdate}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    opacity: 0.7,
    fontSize: 14,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.6,
  },
  tabTextActive: {
    opacity: 1,
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 24,
  },
});








