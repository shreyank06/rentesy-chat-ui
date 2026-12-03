import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { theme } from '../theme';
import { MicIcon, SendIcon, StopIcon } from './Icons';
import { Waveform } from './Waveform';

type Props = { disabled: boolean; onSend: (text: string) => void; onVoice: (seconds: number) => void; onListening: (on: boolean) => void };

const tap = (kind: 'light' | 'medium') => {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * The input bar. Tap the mic and the bar changes state: the text field slides away, a live waveform and timer take its place,
 * and the button turns into a red stop button with a pulse ring. One spring value (`voice`, 0 to 1) drives all of it,
 * so the pieces always move together and stay in step if the user taps back and forth.
 */
export function Composer({ disabled, onSend, onVoice, onListening }: Props) {
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const voice = useSharedValue(0);
  const pulse = useSharedValue(0);
  const press = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    voice.value = withSpring(recording ? 1 : 0, { damping: 18, stiffness: 170 });
    if (recording) pulse.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }), -1);
    else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
  }, [recording, voice, pulse]);

  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const startVoice = () => {
    tap('medium');
    setSeconds(0);
    setRecording(true);
    onListening(true);
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  };
  const stopVoice = () => {
    tap('light');
    if (timer.current) clearInterval(timer.current);
    setRecording(false);
    onListening(false);
    onVoice(Math.max(seconds, 1));
  };
  const send = () => {
    const t = text.trim();
    if (!t || disabled) return;
    tap('light');
    setText('');
    onSend(t);
  };

  const onButton = () => {
    if (recording) return stopVoice();
    if (text.trim()) return send();
    if (!disabled) startVoice();
  };

  const field = useAnimatedStyle(() => ({ opacity: interpolate(voice.value, [0, 0.5], [1, 0], 'clamp'), transform: [{ translateX: -24 * voice.value }] }));
  const wave = useAnimatedStyle(() => ({ opacity: interpolate(voice.value, [0.4, 1], [0, 1], 'clamp'), transform: [{ translateX: 24 * (1 - voice.value) }] }));
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - pulse.value) * voice.value, transform: [{ scale: 1 + pulse.value * 0.9 }] }));
  const btn = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const btnBg = useAnimatedStyle(() => ({ opacity: voice.value }));
  const hasText = text.trim().length > 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <Animated.View style={[styles.field, field]} pointerEvents={recording ? 'none' : 'auto'}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            placeholder="Message Aria"
            placeholderTextColor={theme.muted}
            style={styles.input}
            returnKeyType="send"
            editable={!recording}
          />
        </Animated.View>

        <Animated.View style={[styles.live, wave]} pointerEvents="none">
          <View style={styles.dot} />
          <Text style={styles.time}>{clock(seconds)}</Text>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Waveform active={recording} />
          </View>
        </Animated.View>

        <View style={styles.btnBox}>
          <Animated.View style={[styles.ring, ring]} />
          <Animated.View style={btn}>
            <Pressable
              onPress={onButton}
              onPressIn={() => (press.value = withSpring(0.88, { damping: 14, stiffness: 400 }))}
              onPressOut={() => (press.value = withSpring(1, { damping: 10, stiffness: 300 }))}
              style={[styles.btn, { backgroundColor: hasText ? theme.accent : theme.surfaceHi }, disabled && !recording && { opacity: 0.45 }]}
              accessibilityLabel={recording ? 'Stop recording' : hasText ? 'Send message' : 'Record a voice message'}
            >
              <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 22, backgroundColor: theme.danger }, btnBg]} />
              <View style={{ zIndex: 1 }}>{recording ? <StopIcon /> : hasText ? <SendIcon /> : <MicIcon />}</View>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 8 },
  bar: { height: 58, borderRadius: 29, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingRight: 7, overflow: 'visible' },
  field: { flex: 1, justifyContent: 'center' },
  input: { color: theme.text, fontSize: 16, height: 44, paddingRight: 8, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null) },
  live: { ...StyleSheet.absoluteFill, left: 18, right: 66, flexDirection: 'row', alignItems: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: theme.danger, marginRight: 8 },
  time: { color: theme.text, fontSize: 15, fontVariant: ['tabular-nums'], fontWeight: '600', width: 40 },
  btnBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: theme.danger },
  btn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
