import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

export function RocketAnimation() {
  const translateY = useSharedValue(height);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0.5);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(0);
  const messageOpacity = useSharedValue(0);
  const messageScale = useSharedValue(0.8);

  useEffect(() => {
    // Start animation
    opacity.value = withTiming(1, { duration: 300 });

    // Rocket flies up
    translateY.value = withSequence(
      withTiming(-height * 0.3, {
        duration: 2000,
        easing: Easing.out(Easing.cubic),
      }),
      withTiming(-height, { duration: 500 }),
    );

    // Rocket moves side to side
    translateX.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: 500, easing: Easing.inOut(Easing.sin) }),
        withTiming(20, { duration: 500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 500, easing: Easing.inOut(Easing.sin) }),
      ),
      2,
      false,
    );

    // Rocket scales up
    scale.value = withSequence(
      withTiming(1.2, { duration: 500 }),
      withTiming(1, { duration: 1500 }),
    );

    // Rocket rotates slightly
    rotation.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 300 }),
        withTiming(10, { duration: 300 }),
        withTiming(0, { duration: 300 }),
      ),
      3,
      false,
    );

    // Show message after a delay
    setTimeout(() => {
      messageOpacity.value = withTiming(1, { duration: 300 });
      messageScale.value = withSpring(1, { damping: 10, stiffness: 100 });
    }, 800);

    // Hide message
    setTimeout(() => {
      messageOpacity.value = withTiming(0, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 });
    }, 2500);
  }, []);

  const rocketStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale: scale.value },
        { rotate: `${rotation.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

  const messageStyle = useAnimatedStyle(() => {
    return {
      opacity: messageOpacity.value,
      transform: [{ scale: messageScale.value }],
    };
  });

  const particlesStyle = useAnimatedStyle(() => {
    const progress = interpolate(translateY.value, [height, -height], [0, 1]);
    return {
      opacity: progress * opacity.value,
    };
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Rocket */}
      <Animated.View style={[styles.rocketContainer, rocketStyle]}>
        <IconSymbol name="airplane" size={80} color="#FF6B6B" />
      </Animated.View>

      {/* Particles */}
      <Animated.View style={[styles.particlesContainer, particlesStyle]}>
        {[...Array(20)].map((_, i) => (
          <Particle key={i} index={i} />
        ))}
      </Animated.View>

      {/* Milestone Message */}
      <Animated.View style={[styles.messageContainer, messageStyle]}>
        <View style={styles.messageBox}>
          <ThemedText style={styles.messageText}>
            🎉 50% Milestone! 🎉
          </ThemedText>
          <ThemedText style={styles.messageSubtext}>
            You're halfway there! Keep going!
          </ThemedText>
        </View>
      </Animated.View>
    </View>
  );
}

function Particle({ index }: { index: number }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    const angle = (index / 20) * Math.PI * 2;
    const distance = 50 + Math.random() * 50;

    translateX.value = withTiming(Math.cos(angle) * distance, {
      duration: 1000,
    });
    translateY.value = withTiming(Math.sin(angle) * distance, {
      duration: 1000,
    });
    opacity.value = withTiming(0, { duration: 1000 });
    scale.value = withTiming(0, { duration: 1000 });
  }, []);

  const particleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View style={[styles.particle, particleStyle]}>
      <View style={styles.particleDot} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  rocketContainer: {
    position: "absolute",
    bottom: height * 0.2,
    alignItems: "center",
    justifyContent: "center",
  },
  particlesContainer: {
    position: "absolute",
    bottom: height * 0.2,
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  particle: {
    position: "absolute",
  },
  particleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFD700",
  },
  messageContainer: {
    position: "absolute",
    top: height * 0.3,
    alignItems: "center",
    width: width * 0.8,
  },
  messageBox: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  messageText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 8,
    textAlign: "center",
  },
  messageSubtext: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});
