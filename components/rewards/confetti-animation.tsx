import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

interface ConfettiParticle {
    id: number;
    color: string;
    startX: number;
    rotation: number;
    delay: number;
}

interface ConfettiAnimationProps {
    visible: boolean;
    intensity?: 'low' | 'medium' | 'high' | 'extreme';
}

const COLORS = ['#FFD700', '#C0C0C0', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0', '#FF9800'];

export function ConfettiAnimation({ visible, intensity = 'medium' }: ConfettiAnimationProps) {
    const particleCount = {
        low: 15,
        medium: 25,
        high: 35,
        extreme: 50,
    }[intensity];

    const particles: ConfettiParticle[] = Array.from({ length: particleCount }, (_, i) => ({
        id: i,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        startX: Math.random() * 100,
        rotation: Math.random() * 360,
        delay: Math.random() * 300,
    }));

    if (!visible) return null;

    return (
        <View style={styles.container} pointerEvents="none">
            {particles.map((particle) => (
                <ConfettiParticle key={particle.id} particle={particle} />
            ))}
        </View>
    );
}

function ConfettiParticle({ particle }: { particle: ConfettiParticle }) {
    const translateY = useSharedValue(-20);
    const translateX = useSharedValue(0);
    const rotate = useSharedValue(particle.rotation);
    const opacity = useSharedValue(1);
    const scale = useSharedValue(1);

    useEffect(() => {
        // Falling animation
        translateY.value = withDelay(
            particle.delay,
            withTiming(600, { duration: 2500, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
        );

        // Horizontal drift
        const drift = (Math.random() - 0.5) * 100;
        translateX.value = withDelay(
            particle.delay,
            withTiming(drift, { duration: 2500, easing: Easing.inOut(Easing.ease) })
        );

        // Rotation
        rotate.value = withDelay(
            particle.delay,
            withRepeat(
                withTiming(particle.rotation + 720, { duration: 2500, easing: Easing.linear }),
                1,
                false
            )
        );

        // Fade out near the end
        opacity.value = withDelay(
            particle.delay + 2000,
            withTiming(0, { duration: 500 })
        );

        // Slight scale variation
        scale.value = withDelay(
            particle.delay,
            withSpring(0.8 + Math.random() * 0.4, { damping: 10 })
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { translateX: translateX.value },
            { rotate: `${rotate.value}deg` },
            { scale: scale.value },
        ],
        opacity: opacity.value,
    }));

    return (
        <Animated.View
            style={[
                styles.particle,
                {
                    left: `${particle.startX}%`,
                    backgroundColor: particle.color,
                },
                animatedStyle,
            ]}
        />
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1000,
    },
    particle: {
        position: 'absolute',
        top: 0,
        width: 8,
        height: 8,
        borderRadius: 2,
    },
});
