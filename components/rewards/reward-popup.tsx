import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRewards } from '@/context/rewards-context';
import type { Badge, Trophy } from '@/types/reward';
import { RewardTier } from '@/types/reward';
import { BadgeRevealAnimation } from './badge-reveal-animation';
import { ConfettiAnimation } from './confetti-animation';

interface RewardPopupProps {
  visible: boolean;
  reward?: Badge | Trophy | null;
  message?: string;
  xpGained?: number;
}

export function RewardPopup({ visible, reward, message, xpGained }: RewardPopupProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(40);
  const { userLevel } = useRewards();

  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Entrance animation
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSequence(
        withSpring(1.1, { damping: 8, stiffness: 100 }),
        withSpring(1, { damping: 10, stiffness: 120 })
      );
      translateY.value = withSpring(0, { damping: 12, stiffness: 120 });

      // Auto-dismiss after 3 seconds
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
        translateY.value = withTiming(40, { duration: 300 });
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(40, { duration: 200 });
    }
  }, [visible]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  if (!visible) return null;

  const tier = reward?.tier || RewardTier.BRONZE;
  const confettiIntensity = {
    [RewardTier.BRONZE]: 'low' as const,
    [RewardTier.SILVER]: 'medium' as const,
    [RewardTier.GOLD]: 'high' as const,
    [RewardTier.PLATINUM]: 'high' as const,
    [RewardTier.DIAMOND]: 'extreme' as const,
  }[tier];

  return (
    <>
      {/* Confetti Animation */}
      <ConfettiAnimation visible={visible} intensity={confettiIntensity} />

      {/* Popup */}
      <View pointerEvents="none" style={styles.overlay}>
        <Animated.View style={[styles.popupContainer, containerStyle]}>
          <ThemedView style={styles.popup}>
            {reward ? (
              <>
                {/* Badge Reveal */}
                <View style={styles.badgeContainer}>
                  <BadgeRevealAnimation
                    visible={visible}
                    icon={reward.icon}
                    tier={reward.tier}
                    size={64}
                  />
                </View>

                {/* Reward Info */}
                <View style={styles.textContainer}>
                  <ThemedText type="subtitle" style={styles.title}>
                    {reward.type === 'BADGE' ? '🏅 Badge Unlocked!' : '🏆 Trophy Earned!'}
                  </ThemedText>
                  <ThemedText type="defaultSemiBold" style={styles.rewardName}>
                    {reward.name}
                  </ThemedText>
                  <ThemedText style={styles.description}>{reward.description}</ThemedText>
                  {xpGained && (
                    <View style={styles.xpContainer}>
                      <IconSymbol name="star.fill" size={16} color="#FFD700" />
                      <ThemedText style={styles.xpText}>+{xpGained} XP</ThemedText>
                    </View>
                  )}
                  <ThemedText style={styles.levelText}>
                    Level {userLevel.level} • {userLevel.totalXP} Total XP
                  </ThemedText>
                </View>
              </>
            ) : (
              <>
                {/* Simple message popup */}
                <View style={styles.row}>
                  <IconSymbol name="star.fill" size={32} color="#FFD700" />
                  <View style={styles.textContainer}>
                    <ThemedText type="subtitle" style={styles.title}>
                      Reward Unlocked!
                    </ThemedText>
                    <ThemedText style={styles.message}>{message}</ThemedText>
                    {xpGained && (
                      <View style={styles.xpContainer}>
                        <IconSymbol name="star.fill" size={16} color="#FFD700" />
                        <ThemedText style={styles.xpText}>+{xpGained} XP</ThemedText>
                      </View>
                    )}
                    <ThemedText style={styles.levelText}>
                      Level {userLevel.level} • {userLevel.totalXP} Total XP
                    </ThemedText>
                  </View>
                </View>
              </>
            )}
          </ThemedView>
        </Animated.View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 100,
    alignItems: 'center',
    zIndex: 999,
  },
  popupContainer: {
    width: '90%',
    maxWidth: 400,
  },
  popup: {
    borderRadius: 24,
    paddingVertical: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    alignItems: 'center',
  },
  badgeContainer: {
    marginBottom: 16,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textContainer: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    marginBottom: 4,
    textAlign: 'center',
  },
  rewardName: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    opacity: 0.8,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  xpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  xpText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFD700',
  },
  levelText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
});




