import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { theme } from '../theme';

const BARS = 26;

function Bar({ active, seed }: { active: boolean; seed: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      cancelAnimation(v);
      v.value = withTiming(0, { duration: 200 });
      return;
    }
    const hi = 0.45 + ((seed * 37) % 55) / 100;
    const lo = 0.08 + ((seed * 17) % 25) / 100;
    const d = 260 + ((seed * 53) % 320);
    v.value = withRepeat(withSequence(withTiming(hi, { duration: d, easing: Easing.inOut(Easing.sin) }), withTiming(lo, { duration: d, easing: Easing.inOut(Easing.sin) })), -1);
    return () => cancelAnimation(v);
  }, [active, seed, v]);
  const style = useAnimatedStyle(() => ({ height: 5 + v.value * 28 }));
  return <Animated.View style={[{ width: 3, borderRadius: 2, backgroundColor: theme.danger, marginHorizontal: 1.5 }, style]} />;
}

/** The live level meter shown while the mic is on */
export function Waveform({ active }: { active: boolean }) {
  const seeds = useMemo(() => Array.from({ length: BARS }, (_, i) => i + 1), []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 36 }}>
      {seeds.map((s) => (
        <Bar key={s} active={active} seed={s} />
      ))}
    </View>
  );
}
