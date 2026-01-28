import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Badge } from '@/types/reward';
import { TIER_COLORS, TIER_GLOW_COLORS } from '@/types/reward';
import React, { useEffect } from 'react';
import {
    Dimensions,
    Modal,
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
import { BadgeRevealAnimation } from './badge-reveal-animation';

interface BadgeDetailModalProps {
    visible: boolean;
    badge: Badge | null;
    onClose: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function BadgeDetailModal({ visible, badge, onClose }: BadgeDetailModalProps) {
    const backdropOpacity = useSharedValue(0);
    const translateY = useSharedValue(SCREEN_HEIGHT);

    useEffect(() => {
        if (visible) {
            backdropOpacity.value = withTiming(1, { duration: 200 });
            translateY.value = withSpring(0, { damping: 20, stiffness: 120 });
        } else {
            backdropOpacity.value = withTiming(0, { duration: 200 });
            translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 });
        }
    }, [visible]);

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacity.value,
    }));

    const modalStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    if (!badge) return null;

    const isUnlocked = !!badge.earnedAt;
    const tierColor = TIER_COLORS[badge.tier];
    const glowColor = TIER_GLOW_COLORS[badge.tier];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}>
            <View style={styles.container}>
                {/* Backdrop */}
                <Animated.View style={[styles.backdrop, backdropStyle]}>
                    <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
                </Animated.View>

                {/* Modal Content */}
                <Animated.View style={[styles.modal, modalStyle]}>
                    <ThemedView style={styles.content}>
                        {/* Close Button */}
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            <IconSymbol name="xmark.circle.fill" size={32} color="#999" />
                        </TouchableOpacity>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}>
                            {/* Badge Display */}
                            <View style={styles.badgeDisplay}>
                                {isUnlocked ? (
                                    <BadgeRevealAnimation
                                        visible={visible}
                                        icon={badge.icon}
                                        tier={badge.tier}
                                        size={120}
                                    />
                                ) : (
                                    <View
                                        style={[
                                            styles.lockedBadge,
                                            { borderColor: tierColor, backgroundColor: `${tierColor}10` },
                                        ]}>
                                        <IconSymbol name={badge.icon as any} size={80} color="#999" />
                                        <View style={styles.lockOverlay}>
                                            <IconSymbol name="lock.fill" size={40} color="#666" />
                                        </View>
                                    </View>
                                )}
                            </View>

                            {/* Tier Badge */}
                            <View
                                style={[
                                    styles.tierBadge,
                                    { backgroundColor: tierColor, shadowColor: glowColor },
                                ]}>
                                <ThemedText style={styles.tierText}>{badge.tier}</ThemedText>
                            </View>

                            {/* Badge Info */}
                            <ThemedText type="title" style={styles.badgeName}>
                                {badge.name}
                            </ThemedText>
                            <ThemedText style={styles.description}>{badge.description}</ThemedText>

                            {/* Stats */}
                            <View style={styles.statsContainer}>
                                {isUnlocked ? (
                                    <>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="calendar" size={20} color={tierColor} />
                                            <ThemedText style={styles.statLabel}>Earned</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {new Date(badge.earnedAt!).toLocaleDateString()}
                                            </ThemedText>
                                        </View>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="star.fill" size={20} color="#FFD700" />
                                            <ThemedText style={styles.statLabel}>XP Reward</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {badge.xpReward} XP
                                            </ThemedText>
                                        </View>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="chart.bar.fill" size={20} color={tierColor} />
                                            <ThemedText style={styles.statLabel}>Rarity</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {badge.rarity >= 80 ? 'Rare' : badge.rarity >= 50 ? 'Uncommon' : 'Common'}
                                            </ThemedText>
                                        </View>
                                    </>
                                ) : (
                                    <>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="target" size={20} color={tierColor} />
                                            <ThemedText style={styles.statLabel}>Progress</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {Math.round(badge.progress)}%
                                            </ThemedText>
                                        </View>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="star.fill" size={20} color="#FFD700" />
                                            <ThemedText style={styles.statLabel}>XP Reward</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {badge.xpReward} XP
                                            </ThemedText>
                                        </View>
                                        <View style={styles.statItem}>
                                            <IconSymbol name="flag.fill" size={20} color={tierColor} />
                                            <ThemedText style={styles.statLabel}>Goal</ThemedText>
                                            <ThemedText type="defaultSemiBold" style={styles.statValue}>
                                                {badge.unlockCondition.target} {badge.unlockCondition.type}
                                            </ThemedText>
                                        </View>
                                    </>
                                )}
                            </View>

                            {/* Progress Bar for Locked Badges */}
                            {!isUnlocked && (
                                <View style={styles.progressSection}>
                                    <View style={styles.progressBar}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                { width: `${badge.progress}%`, backgroundColor: tierColor },
                                            ]}
                                        />
                                    </View>
                                    <ThemedText style={styles.progressText}>
                                        {badge.unlockCondition.current || 0} / {badge.unlockCondition.target}
                                    </ThemedText>
                                </View>
                            )}
                        </ScrollView>
                    </ThemedView>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modal: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: SCREEN_HEIGHT * 0.85,
    },
    content: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 20,
        paddingBottom: 40,
    },
    closeButton: {
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 10,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 10,
        alignItems: 'center',
    },
    badgeDisplay: {
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    lockedBadge: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    lockOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderRadius: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tierBadge: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
        marginBottom: 16,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    tierText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    badgeName: {
        marginBottom: 8,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        textAlign: 'center',
        opacity: 0.8,
        marginBottom: 24,
        lineHeight: 22,
    },
    statsContainer: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-around',
        marginBottom: 24,
    },
    statItem: {
        alignItems: 'center',
        gap: 4,
    },
    statLabel: {
        fontSize: 12,
        opacity: 0.6,
    },
    statValue: {
        fontSize: 14,
    },
    progressSection: {
        width: '100%',
        marginTop: 8,
    },
    progressBar: {
        height: 8,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
    progressText: {
        fontSize: 14,
        textAlign: 'center',
        opacity: 0.7,
    },
});
