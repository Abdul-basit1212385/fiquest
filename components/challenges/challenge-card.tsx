import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Challenge } from '@/types/challenge';

interface ChallengeCardProps {
  challenge: Challenge;
  onPress: () => void;
  onUpdate: (challenge: Challenge) => void;
}

export function ChallengeCard({ challenge, onPress, onUpdate }: ChallengeCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const progress = challenge.target > 0 
    ? Math.min((challenge.current / challenge.target) * 100, 100) 
    : 0;
  
  const progressValue = useSharedValue(progress);
  const scaleValue = useSharedValue(1);

  useEffect(() => {
    progressValue.value = withSpring(progress, {
      damping: 15,
      stiffness: 100,
    });
  }, [progress]);

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressValue.value}%`,
    };
  });

  const animatedCardStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
    };
  });

  const handlePress = () => {
    scaleValue.value = withTiming(0.95, { duration: 100 }, () => {
      scaleValue.value = withSpring(1);
    });
    onPress();
  };

  const getProgressColor = () => {
    if (progress >= 100) return '#4CAF50';
    if (progress >= 50) return '#FF9800';
    return colors.tint;
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
      <Animated.View style={[animatedCardStyle]}>
        <ThemedView style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={[styles.iconContainer, { backgroundColor: `${getProgressColor()}20` }]}>
                <IconSymbol
                  name={challenge.completed ? 'checkmark.circle.fill' : 'trophy.fill'}
                  size={24}
                  color={getProgressColor()}
                />
              </View>
              <View style={styles.cardHeaderText}>
                <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
                  {challenge.title}
                </ThemedText>
                <ThemedText style={styles.cardDescription} numberOfLines={2}>
                  {challenge.description}
                </ThemedText>
              </View>
            </View>
            {challenge.completed && (
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>✓</ThemedText>
              </View>
            )}
          </View>

          {challenge.joined && (
            <>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { backgroundColor: `${getProgressColor()}20` }]}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      animatedProgressStyle,
                      { backgroundColor: getProgressColor() },
                    ]}
                  />
                </View>
                <View style={styles.progressTextContainer}>
                  <ThemedText style={styles.progressText}>
                    {challenge.current} / {challenge.target} {challenge.unit}
                  </ThemedText>
                  <ThemedText style={styles.progressPercent}>
                    {Math.round(progress)}%
                  </ThemedText>
                </View>
              </View>
            </>
          )}

          <View style={styles.cardFooter}>
            <View style={styles.rewardContainer}>
              <IconSymbol name="star.fill" size={16} color="#FFD700" />
              <ThemedText style={styles.rewardText}>{challenge.reward}</ThemedText>
            </View>
            {!challenge.joined && (
              <View style={[styles.joinButton, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.joinButtonText}>Join</ThemedText>
              </View>
            )}
          </View>
        </ThemedView>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressContainer: {
    marginTop: 12,
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
    opacity: 0.7,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
  },
  joinButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});








