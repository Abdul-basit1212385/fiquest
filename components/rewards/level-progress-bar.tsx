import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRewards } from '@/context/rewards-context';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

export function LevelProgressBar() {
    const { userLevel } = useRewards();
    const progressWidth = useSharedValue(0);
    const glowOpacity = useSharedValue(0);

    const progressPercentage =
        userLevel.xpToNextLevel > 0
            ? (userLevel.currentXP / userLevel.xpToNextLevel) * 100
            : 100;

    useEffect(() => {
        progressWidth.value = withSpring(progressPercentage, {
            damping: 15,
            stiffness: 100,
        });

        // Glow animation
        glowOpacity.value = withRepeat(
            withSequence(
                withTiming(0.6, { duration: 1000 }),
                withTiming(0.2, { duration: 1000 })
            ),
            -1,
            true
        );
    }, [progressPercentage]);

    const progressStyle = useAnimatedStyle(() => ({
        width: `${progressWidth.value}%`,
    }));

    const glowStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
    }));

    return (
        <ThemedView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.levelBadge}>
                    <IconSymbol name="star.circle.fill" size={32} color="#FFD700" />
                    <ThemedText type="defaultSemiBold" style={styles.levelNumber}>
                        {userLevel.level}
                    </ThemedText>
                </View>
                <View style={styles.xpInfo}>
                    <ThemedText type="subtitle" style={styles.levelText}>
                        Level {userLevel.level}
                    </ThemedText>
                    <ThemedText style={styles.xpText}>
                        {userLevel.currentXP.toLocaleString()} / {userLevel.xpToNextLevel.toLocaleString()} XP
                    </ThemedText>
                </View>
            </View>

            <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                    <Animated.View style={[styles.progressBarFill, progressStyle]}>
                        <Animated.View style={[styles.progressGlow, glowStyle]} />
                    </Animated.View>
                </View>
                <ThemedText style={styles.percentageText}>
                    {Math.round(progressPercentage)}%
                </ThemedText>
            </View>

            <ThemedText style={styles.totalXpText}>
                Total XP: {userLevel.totalXP.toLocaleString()}
            </ThemedText>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        borderRadius: 16,
        marginHorizontal: 20,
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    levelBadge: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    levelNumber: {
        position: 'absolute',
        fontSize: 14,
        fontWeight: '700',
        color: '#000',
    },
    xpInfo: {
        flex: 1,
    },
    levelText: {
        marginBottom: 2,
    },
    xpText: {
        fontSize: 13,
        opacity: 0.7,
    },
    progressBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    progressBarBackground: {
        flex: 1,
        height: 12,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 6,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#FFD700',
        borderRadius: 6,
        position: 'relative',
    },
    progressGlow: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFF',
        borderRadius: 6,
    },
    percentageText: {
        fontSize: 12,
        fontWeight: '600',
        minWidth: 40,
        textAlign: 'right',
    },
    totalXpText: {
        fontSize: 11,
        opacity: 0.6,
        marginTop: 8,
        textAlign: 'center',
    },
});
