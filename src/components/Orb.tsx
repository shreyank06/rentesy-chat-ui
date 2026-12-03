import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { theme } from '../theme';

/** The assistant's avatar: breathes slowly at rest and pulses faster while it thinks or listens */
export function Orb({ busy, size = 38 }: { busy: boolean; size?: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    const ms = busy ? 520 : 1900;
    t.value = withRepeat(withSequence(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: ms, easing: Easing.inOut(Easing.sin) })), -1);
  }, [busy, t]);

  const halo = useAnimatedStyle(() => ({ opacity: 0.18 + t.value * 0.32, transform: [{ scale: 1 + t.value * (busy ? 0.55 : 0.35) }] }));
  const core = useAnimatedStyle(() => ({ transform: [{ scale: 0.96 + t.value * 0.06 }] }));

  return (
    <Animated.View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: size, backgroundColor: theme.accent }, halo]} />
      <Animated.View style={[{ width: size - 6, height: size - 6, borderRadius: size }, core]}>
        <LinearGradient colors={[theme.accent2, theme.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: size }} />
      </Animated.View>
    </Animated.View>
  );
}
