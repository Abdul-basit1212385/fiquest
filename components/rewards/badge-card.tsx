import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Badge } from '@/types/reward';
import { TIER_COLORS } from '@/types/reward';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

interface BadgeCardProps {
    badge: Badge;
    onPress: () => void;
}

export function BadgeCard({ badge, onPress }: BadgeCardProps) {
    const scale = useSharedValue(1);
    const isUnlocked = !!badge.earnedAt;

    const handlePressIn = () => {
        scale.value = withTiming(0.95, { duration: 100 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 10, stiffness: 120 });
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const tierColor = TIER_COLORS[badge.tier];

    return (
        <TouchableOpacity
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={0.9}>
            <Animated.View style={animatedStyle}>
                <ThemedView
                    style={[
                        styles.card,
                        isUnlocked && {
                            borderColor: tierColor,
                            borderWidth: 2,
                        },
                    ]}>
                    {/* Badge Icon */}
                    <View
                        style={[
                            styles.iconContainer,
                            {
                                backgroundColor: isUnlocked ? `${tierColor}20` : 'rgba(0,0,0,0.05)',
                            },
                        ]}>
                        <IconSymbol
                            name={badge.icon as any}
                            size={40}
                            color={isUnlocked ? tierColor : '#999'}
                        />
                        {!isUnlocked && (
                            <View style={styles.lockOverlay}>
                                <IconSymbol name="lock.fill" size={20} color="#666" />
                            </View>
                        )}
                    </View>

                    {/* Badge Name */}
                    <ThemedText
                        type="defaultSemiBold"
                        style={[styles.badgeName, !isUnlocked && styles.lockedText]}
                        numberOfLines={2}>
                        {badge.name}
                    </ThemedText>

                    {/* Progress or Rarity */}
                    {!isUnlocked && badge.progress > 0 ? (
                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${badge.progress}%`, backgroundColor: tierColor },
                                    ]}
                                />
                            </View>
                            <ThemedText style={styles.progressText}>
                                {Math.round(badge.progress)}%
                            </ThemedText>
                        </View>
                    ) : isUnlocked ? (
                        <View style={styles.rarityContainer}>
                            {badge.rarity >= 80 && (
                                <View style={styles.rarityBadge}>
                                    <IconSymbol name="star.fill" size={12} color="#FFD700" />
                                    <ThemedText style={styles.rarityText}>Rare</ThemedText>
                                </View>
                            )}
                        </View>
                    ) : null}
                </ThemedView>
            </Animated.View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        minHeight: 140,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        position: 'relative',
    },
    lockOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeName: {
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 4,
    },
    lockedText: {
        opacity: 0.5,
    },
    progressContainer: {
        width: '100%',
        marginTop: 4,
    },
    progressBar: {
        height: 4,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 2,
        overflow: 'hidden',
        marginBottom: 2,
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    progressText: {
        fontSize: 10,
        textAlign: 'center',
        opacity: 0.6,
    },
    rarityContainer: {
        minHeight: 20,
        justifyContent: 'center',
    },
    rarityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        backgroundColor: 'rgba(255, 215, 0, 0.2)',
        borderRadius: 8,
    },
    rarityText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#FFD700',
    },
});
