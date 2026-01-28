import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useRewards } from '@/context/rewards-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Challenge } from '@/types/challenge';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LevelUpAnimation } from './level-up-animation';
import { RocketAnimation } from './rocket-animation';

interface ChallengeDetailModalProps {
  challenge: Challenge;
  visible: boolean;
  onClose: () => void;
  onUpdate: (challenge: Challenge) => void;
}

const { width, height } = Dimensions.get('window');

export function ChallengeDetailModal({
  challenge,
  visible,
  onClose,
  onUpdate,
}: ChallengeDetailModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { registerChallengeCompletion } = useRewards();
  
  const [localChallenge, setLocalChallenge] = useState(challenge);
  const [showRocket, setShowRocket] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [previousProgress, setPreviousProgress] = useState(0);

  const progress = localChallenge.target > 0
    ? Math.min((localChallenge.current / localChallenge.target) * 100, 100)
    : 0;

  const progressValue = useSharedValue(progress);
  const scaleValue = useSharedValue(0);
  const opacityValue = useSharedValue(0);

  useEffect(() => {
    const newProgress = challenge.target > 0
      ? Math.min((challenge.current / challenge.target) * 100, 100)
      : 0;
    setLocalChallenge(challenge);
    setPreviousProgress(newProgress);
  }, [challenge]);

  useEffect(() => {
    if (visible) {
      scaleValue.value = withSpring(1, { damping: 15, stiffness: 100 });
      opacityValue.value = withTiming(1, { duration: 300 });
    } else {
      scaleValue.value = withTiming(0, { duration: 200 });
      opacityValue.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  useEffect(() => {
    progressValue.value = withSpring(progress, {
      damping: 15,
      stiffness: 100,
    });

    // Check for milestones
    if (previousProgress < 50 && progress >= 50 && progress < 100) {
      setShowRocket(true);
      setTimeout(() => setShowRocket(false), 3000);
    }

    if (previousProgress < 100 && progress >= 100) {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
      const updated = { ...localChallenge, completed: true };
      setLocalChallenge(updated);
      onUpdate(updated);
      registerChallengeCompletion({
        title: updated.title,
        rewardLabel: updated.reward,
      });
      // Auto-close modal after animation
      setTimeout(() => {
        onClose();
      }, 3000);
    }

    setPreviousProgress(progress);
  }, [progress]);

  const animatedModalStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
      opacity: opacityValue.value,
    };
  });

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressValue.value}%`,
    };
  });

  const handleJoin = () => {
    const updated = { ...localChallenge, joined: true };
    setLocalChallenge(updated);
    onUpdate(updated);
  };

  const handleProgressUpdate = (amount: number) => {
    const newCurrent = Math.min(
      localChallenge.current + amount,
      localChallenge.target
    );
    const updated = { ...localChallenge, current: newCurrent };
    setLocalChallenge(updated);
    onUpdate(updated);
  };

  const getProgressColor = () => {
    if (progress >= 100) return '#4CAF50';
    if (progress >= 50) return '#FF9800';
    return colors.tint;
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContainer,
            { maxHeight: height * 0.8 },
            animatedModalStyle,
          ]}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <ThemedView style={styles.modalContent}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: `${getProgressColor()}20` },
                      ]}>
                      <IconSymbol
                        name={
                          localChallenge.completed
                            ? 'checkmark.circle.fill'
                            : 'trophy.fill'
                        }
                        size={32}
                        color={getProgressColor()}
                      />
                    </View>
                    <View style={styles.headerText}>
                      <ThemedText type="title" style={styles.modalTitle}>
                        {localChallenge.title}
                      </ThemedText>
                      <ThemedText style={styles.modalDescription}>
                        {localChallenge.description}
                      </ThemedText>
                    </View>
                  </View>
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <IconSymbol
                      name="xmark.circle.fill"
                      size={28}
                      color={colors.icon}
                    />
                  </TouchableOpacity>
                </View>

                {/* Progress Section */}
                {localChallenge.joined ? (
                  <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                      <ThemedText type="subtitle">Progress</ThemedText>
                      <ThemedText style={styles.progressPercent}>
                        {Math.round(progress)}%
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        styles.progressBar,
                        { backgroundColor: `${getProgressColor()}20` },
                      ]}>
                      <Animated.View
                        style={[
                          styles.progressFill,
                          animatedProgressStyle,
                          { backgroundColor: getProgressColor() },
                        ]}
                      />
                    </View>
                    <ThemedText style={styles.progressText}>
                      {localChallenge.current} / {localChallenge.target}{' '}
                      {localChallenge.unit}
                    </ThemedText>

                    {/* Progress Update Buttons */}
                    <View style={styles.progressButtons}>
                      <TouchableOpacity
                        style={[
                          styles.progressButton,
                          { backgroundColor: colors.tint },
                        ]}
                        onPress={() =>
                          handleProgressUpdate(localChallenge.target * 0.1)
                        }>
                        <ThemedText style={styles.progressButtonText}>
                          +10%
                        </ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.progressButton,
                          { backgroundColor: colors.tint },
                        ]}
                        onPress={() =>
                          handleProgressUpdate(localChallenge.target * 0.25)
                        }>
                        <ThemedText style={styles.progressButtonText}>
                          +25%
                        </ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.progressButton,
                          { backgroundColor: colors.tint },
                        ]}
                        onPress={() =>
                          handleProgressUpdate(localChallenge.target * 0.5)
                        }>
                        <ThemedText style={styles.progressButtonText}>
                          +50%
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View style={styles.joinSection}>
                    <ThemedText style={styles.joinDescription}>
                      Join this challenge to start tracking your progress and earn
                      rewards!
                    </ThemedText>
                    <TouchableOpacity
                      style={[
                        styles.joinButton,
                        { backgroundColor: colors.tint },
                      ]}
                      onPress={handleJoin}>
                      <ThemedText style={styles.joinButtonText}>
                        Join Challenge
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Reward Section */}
                <View style={styles.rewardSection}>
                  <View style={styles.rewardContainer}>
                    <IconSymbol name="star.fill" size={24} color="#FFD700" />
                    <ThemedText style={styles.rewardText}>
                      Reward: {localChallenge.reward}
                    </ThemedText>
                  </View>
                </View>
              </ScrollView>
            </ThemedView>
          </Pressable>
        </Animated.View>
      </Pressable>

      {/* Rocket Animation for 50% milestone */}
      {showRocket && <RocketAnimation />}

      {/* Level Up Animation for 100% completion */}
      {showLevelUp && <LevelUpAnimation />}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 400,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 16,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 24,
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  closeButton: {
    padding: 4,
  },
  progressSection: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressPercent: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 16,
  },
  progressButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  progressButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  progressButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  joinSection: {
    marginBottom: 24,
    alignItems: 'center',
  },
  joinDescription: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  joinButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  rewardSection: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
  },
  rewardText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

