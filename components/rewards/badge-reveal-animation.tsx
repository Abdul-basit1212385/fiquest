import { IconSymbol } from '@/components/ui/icon-symbol';
import { RewardTier, TIER_COLORS, TIER_GLOW_COLORS } from '@/types/reward';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

interface BadgeRevealAnimationProps {
    visible: boolean;
    icon: string;
    tier: RewardTier;
    size?: number;
}

export function BadgeRevealAnimation({
    visible,
    icon,
    tier,
    size = 80,
}: BadgeRevealAnimationProps) {
    const scale = useSharedValue(0);
    const rotate = useSharedValue(0);
    const glowOpacity = useSharedValue(0);
    const glowScale = useSharedValue(1);

    useEffect(() => {
        if (visible) {
            // Badge pop-in with bounce
            scale.value = withSequence(
                withSpring(1.3, { damping: 8, stiffness: 100 }),
                withSpring(1, { damping: 10, stiffness: 120 })
            );

            // Spin animation
            rotate.value = withSequence(
                withTiming(360, { duration: 600, easing: Easing.out(Easing.cubic) }),
                withTiming(360, { duration: 0 })
            );

            // Glow pulse
            glowOpacity.value = withDelay(
                200,
                withRepeat(
                    withSequence(
                        withTiming(1, { duration: 400 }),
                        withTiming(0.3, { duration: 400 })
                    ),
                    -1,
                    true
                )
            );

            glowScale.value = withDelay(
                200,
                withRepeat(
                    withSequence(
                        withTiming(1.2, { duration: 400 }),
                        withTiming(1, { duration: 400 })
                    ),
                    -1,
                    true
                )
            );
        } else {
            scale.value = 0;
            rotate.value = 0;
            glowOpacity.value = 0;
            glowScale.value = 1;
        }
    }, [visible]);

    const badgeStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
    }));

    const glowStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
        transform: [{ scale: glowScale.value }],
    }));

    if (!visible) return null;

    const tierColor = TIER_COLORS[tier];
    const glowColor = TIER_GLOW_COLORS[tier];

    return (
        <View style={styles.container}>
            {/* Glow effect */}
            <Animated.View
                style={[
                    styles.glow,
                    {
                        width: size * 1.5,
                        height: size * 1.5,
                        borderRadius: (size * 1.5) / 2,
                        backgroundColor: glowColor,
                    },
                    glowStyle,
                ]}
            />

            {/* Badge */}
            <Animated.View
                style={[
                    styles.badge,
                    {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        borderColor: tierColor,
                    },
                    badgeStyle,
                ]}>
                <IconSymbol name={icon} size={size * 0.6} color={tierColor} />
            </Animated.View>

            {/* Sparkles */}
            {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((position, index) => (
                <Sparkle key={position} position={position} delay={index * 100} size={size} />
            ))}
        </View>
    );
}

function Sparkle({
    position,
    delay,
    size,
}: {
    position: string;
    delay: number;
    size: number;
}) {
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0);

    useEffect(() => {
        opacity.value = withDelay(
            delay,
            withRepeat(
                withSequence(withTiming(1, { duration: 300 }), withTiming(0, { duration: 300 })),
                3,
                false
            )
        );

        scale.value = withDelay(
            delay,
            withRepeat(
                withSequence(withSpring(1, { damping: 8 }), withTiming(0, { duration: 300 })),
                3,
                false
            )
        );
    }, []);

    const sparkleStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    const positions = {
        'top-left': { top: -size * 0.1, left: -size * 0.1 },
        'top-right': { top: -size * 0.1, right: -size * 0.1 },
        'bottom-left': { bottom: -size * 0.1, left: -size * 0.1 },
        'bottom-right': { bottom: -size * 0.1, right: -size * 0.1 },
    };

    return (
        <Animated.View
            style={[
                styles.sparkle,
                positions[position as keyof typeof positions],
                sparkleStyle,
            ]}>
            <IconSymbol name="star.fill" size={12} color="#FFD700" />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    glow: {
        position: 'absolute',
    },
    badge: {
        backgroundColor: '#fff',
        borderWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    sparkle: {
        position: 'absolute',
    },
});
