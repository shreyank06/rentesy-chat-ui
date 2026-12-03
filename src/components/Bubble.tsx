import { ReactNode, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { theme } from '../theme';
import { MicIcon } from './Icons';

type Props = { role: 'user' | 'assistant'; children?: ReactNode; text?: string; voice?: boolean };

/** A message bubble that springs up from the corner it belongs to: the user's from bottom right, the assistant's from bottom left */
export function Bubble({ role, children, text, voice }: Props) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withSpring(1, { damping: 15, stiffness: 190, mass: 0.8 });
  }, [p]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.6], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(p.value, [0, 1], [18, 0]) }, { scale: interpolate(p.value, [0, 1], [0.9, 1]) }],
  }));
  const mine = role === 'user';
  const origin = mine ? 'bottom right' : 'bottom left';

  const body = (
    <View style={styles.inner}>
      {voice && (
        <View style={styles.voiceTag}>
          <MicIcon size={12} color="rgba(255,255,255,0.85)" />
          <Text style={styles.voiceText}>Voice message</Text>
        </View>
      )}
      {text !== undefined && <Text style={[styles.text, mine && { color: '#fff' }]}>{text}</Text>}
      {children}
    </View>
  );

  return (
    <Animated.View style={[styles.row, { justifyContent: mine ? 'flex-end' : 'flex-start' }, { transformOrigin: origin } as object, style]}>
      {mine ? (
        <LinearGradient colors={[theme.accent, theme.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.bubble, styles.mine]}>
          {body}
        </LinearGradient>
      ) : (
        <View style={[styles.bubble, styles.theirs]}>{body}</View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 10, paddingHorizontal: 16 },
  bubble: { maxWidth: '82%', borderRadius: 20 },
  mine: { borderBottomRightRadius: 6 },
  theirs: { backgroundColor: theme.surface, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: theme.border },
  inner: { paddingHorizontal: 15, paddingVertical: 11 },
  text: { color: theme.text, fontSize: 16, lineHeight: 23 },
  voiceTag: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  voiceText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
});
