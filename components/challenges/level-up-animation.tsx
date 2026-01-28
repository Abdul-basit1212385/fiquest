import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  withRepeat,
  withSpring,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';

const { width, height } = Dimensions.get('window');

export function LevelUpAnimation() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);
  const translateY = useSharedValue(0);
  const confettiOpacity = useSharedValue(0);
  const textScale = useSharedValue(0.5);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    // Initial entrance
    opacity.value = withTiming(1, { duration: 300 });
    scale.value = withSpring(1, { damping: 10, stiffness: 100 });
    
    // Confetti appears
    confettiOpacity.value = withTiming(1, { duration: 500 });

    // Text animation
    setTimeout(() => {
      textOpacity.value = withTiming(1, { duration: 300 });
      textScale.value = withSpring(1, {
        damping: 8,
        stiffness: 120,
      });
    }, 200);

    // Bounce animation
    translateY.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      ),
      3,
      false
    );

    // Rotation
    rotation.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 200 }),
        withTiming(-10, { duration: 200 }),
        withTiming(0, { duration: 200 })
      ),
      2,
      false
    );

    // Exit animation
    setTimeout(() => {
      scale.value = withTiming(0.8, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 });
      confettiOpacity.value = withTiming(0, { duration: 300 });
      textOpacity.value = withTiming(0, { duration: 300 });
    }, 2500);
  }, []);

  const containerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
        { rotate: `${rotation.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

  const confettiStyle = useAnimatedStyle(() => {
    return {
      opacity: confettiOpacity.value,
    };
  });

  const textStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: textScale.value }],
      opacity: textOpacity.value,
    };
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Confetti */}
      <Animated.View style={[styles.confettiContainer, confettiStyle]}>
        {[...Array(30)].map((_, i) => (
          <ConfettiPiece key={i} index={i} />
        ))}
      </Animated.View>

      {/* Main Level Up Content */}
      <Animated.View style={[styles.contentContainer, containerStyle]}>
        <View style={styles.iconContainer}>
          <IconSymbol name="trophy.fill" size={120} color="#FFD700" />
        </View>
        
        <Animated.View style={[styles.textContainer, textStyle]}>
          <ThemedText style={styles.levelUpText}>LEVEL UP!</ThemedText>
          <ThemedText style={styles.completeText}>Challenge Complete! 🎉</ThemedText>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function ConfettiPiece({ index }: { index: number }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE'];
  const color = colors[index % colors.length];
  const startX = (index % 10) * (width / 10) - width / 2;
  const delay = (index % 5) * 100;

  useEffect(() => {
    setTimeout(() => {
      translateY.value = withTiming(height * 1.5, {
        duration: 2000 + Math.random() * 1000,
        easing: Easing.out(Easing.quad),
      });
      translateX.value = withTiming(
        startX + (Math.random() - 0.5) * 200,
        { duration: 2000 + Math.random() * 1000 }
      );
      rotation.value = withTiming(360 * (Math.random() > 0.5 ? 1 : -1), {
        duration: 2000,
      });
      opacity.value = withTiming(0, {
        duration: 1500,
        easing: Easing.out(Easing.quad),
      });
      scale.value = withTiming(0, { duration: 1500 });
    }, delay);
  }, []);

  const confettiStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation.value}deg` },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View style={[styles.confettiPiece, confettiStyle]}>
      <View style={[styles.confettiDot, { backgroundColor: color }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  confettiPiece: {
    position: 'absolute',
    top: -50,
    left: width / 2,
  },
  confettiDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 20,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
  },
  levelUpText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 12,
    textAlign: 'center',
  },
  completeText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'center',
  },
});








