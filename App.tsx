import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { theme } from './src/theme';
import { Bubble } from './src/components/Bubble';
import { Composer } from './src/components/Composer';
import { Orb } from './src/components/Orb';
import { ThinkingDots } from './src/components/ThinkingDots';

type Msg = { id: number; role: 'user' | 'assistant'; text: string; voice?: boolean };

const REPLIES = [
  "Here's a calm way to run your morning: start with the one task that needs real focus, batch your messages after 11, and keep a short walk before lunch. Want me to put it on your calendar?",
  'Reanimated runs animations on the UI thread, so a busy JavaScript thread never makes them stutter. That is why the bubbles and the waveform stay smooth even while text streams in.',
  "Got it. I'll remind you at 4 pm to review the pull request, and I'll add a note to check the failing test first.",
];
const SUGGESTIONS = ['Plan my morning', 'Why is Reanimated smooth?', 'Summarize my day'];

/** Reveals a reply word by word, with a blinking cursor, the way a streamed answer arrives */
function StreamedText({ text, onDone }: { text: string; onDone: () => void }) {
  const words = useRef(text.split(' ')).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= words.length) {
      onDone();
      return;
    }
    const id = setTimeout(() => setN((x) => x + 1), 42 + Math.random() * 40);
    return () => clearTimeout(id);
  }, [n, words.length, onDone]);
  return (
    <Text style={styles.reply}>
      {words.slice(0, n).join(' ')}
      {n < words.length ? <Text style={{ color: theme.accent2 }}> ▍</Text> : null}
    </Text>
  );
}

export default function App() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [thinking, setThinking] = useState(false);
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const next = useRef(0);
  const reply = useRef(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const busy = thinking || streamingId !== null;

  const ask = useCallback((text: string, voice = false, replyIndex?: number) => {
    setMsgs((m) => [...m, { id: next.current++, role: 'user', text, voice }]);
    setThinking(true);
    setTimeout(() => {
      const id = next.current++;
      const i = replyIndex ?? reply.current++ % REPLIES.length;
      setThinking(false);
      setStreamingId(id);
      setMsgs((m) => [...m, { id, role: 'assistant', text: REPLIES[i] }]);
    }, 1700);
  }, []);

  // A short scripted exchange plays on its own, so the screen shows its animations the moment it opens
  useEffect(() => {
    const id = setTimeout(() => ask('Can you plan my morning?', false, 0), 700);
    return () => clearTimeout(id);
  }, [ask]);

  const done = useCallback(() => setStreamingId(null), []);
  const status = listening ? 'Listening…' : thinking ? 'Thinking…' : streamingId !== null ? 'Typing…' : 'Online';

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.page}>
        <SafeAreaView style={styles.phone} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <Orb busy={busy || listening} />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.name}>Aria</Text>
              <Text style={[styles.status, (busy || listening) && { color: listening ? theme.danger : theme.accent2 }]}>{status}</Text>
            </View>
          </View>

          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
              ref={scroll}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingTop: 12, paddingBottom: 8 }}
              onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
              keyboardShouldPersistTaps="handled"
            >
              {msgs.map((m) =>
                m.role === 'user' ? (
                  <Bubble key={m.id} role="user" text={m.text} voice={m.voice} />
                ) : (
                  <Bubble key={m.id} role="assistant">
                    {m.id === streamingId ? <StreamedText text={m.text} onDone={done} /> : <Text style={styles.reply}>{m.text}</Text>}
                  </Bubble>
                ),
              )}
              {thinking && (
                <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)} layout={LinearTransition}>
                  <Bubble role="assistant">
                    <ThinkingDots />
                  </Bubble>
                </Animated.View>
              )}
            </ScrollView>

            {!busy && msgs.length > 0 && !listening && (
              <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(150)} style={styles.chips}>
                {SUGGESTIONS.map((s, i) => (
                  <Pressable key={s} onPress={() => ask(s, false, i)} style={({ pressed }) => [styles.chip, pressed && { opacity: 0.6 }]}>
                    <Text style={styles.chipText}>{s}</Text>
                  </Pressable>
                ))}
              </Animated.View>
            )}

            <Composer
              disabled={busy}
              onSend={(t) => ask(t)}
              onVoice={() => ask('Remind me to review the pull request at 4 pm', true, 2)}
              onListening={setListening}
            />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg, alignItems: 'center' },
  phone: { flex: 1, width: '100%', maxWidth: 440, backgroundColor: theme.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border },
  name: { color: theme.text, fontSize: 17, fontWeight: '700' },
  status: { color: theme.muted, fontSize: 13, marginTop: 1 },
  reply: { color: theme.text, fontSize: 16, lineHeight: 23 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 6 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 16, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
  chipText: { color: theme.text, fontSize: 14 },
});
