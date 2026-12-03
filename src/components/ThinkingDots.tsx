import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { theme } from '../theme';

function Dot({ index }: { index: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    // Each dot runs the same rise-and-fall, started a beat after the one before it: that offset makes the wave
    v.value = withDelay(
      index * 150,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 380, easing: Easing.in(Easing.quad) }),
          withTiming(0, { duration: 260 }),
        ),
        -1,
      ),
    );
  }, [index, v]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.3 + v.value * 0.7,
    transform: [{ translateY: -7 * v.value }, { scale: 0.82 + v.value * 0.3 }],
  }));
  return <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.accent2, marginHorizontal: 3 }, style]} />;
}

export function ThinkingDots() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 22, paddingHorizontal: 2 }}>
      {[0, 1, 2].map((i) => (
        <Dot key={i} index={i} />
      ))}
    </View>
  );
}
