# Aria: an animated AI chat screen (Expo)

One small screen, built to feel polished. Dark theme, no backend, no keys: replies are scripted so the animations are the star.

**Live demo:** https://rentesy-chat-ui.vercel.app/  
**Demo video:** https://drive.google.com/file/d/1h1O7iSpnsdtlkToniUvClQQl-N3FrGkO/view?usp=sharing (about 26 s, also in the repo as `demo.mp4`). **Run it:** `npm install && npx expo start` (press `w` for web, or scan the QR code with Expo Go).

## What animates

| Moment | What happens |
|---|---|
| A message arrives | The bubble springs up from its own corner (the user's from bottom right, Aria's from bottom left), with a slight scale and fade. |
| Aria is thinking | Three dots rise and fall in a wave, each starting a beat after the one before. The avatar orb pulses faster and the status line changes to "Thinking…". |
| Aria answers | The reply streams in word by word with a blinking cursor, and the list follows it down. |
| Voice input | Tapping the mic changes the whole bar: the text field slides away, a live waveform and timer take its place, and the button becomes a red stop button with a pulse ring. A haptic tap fires on native. |

A short exchange plays on its own when the screen opens. After that you can type, tap a suggestion chip, or record a voice message.

## How it's built

- **Reanimated 4** runs every animation on the UI thread, so a busy JavaScript thread never makes them stutter (the replies stream in while the waveform keeps moving).
- **One spring value drives the voice state** (`voice`, 0 to 1). The field, the waveform, the ring and the button colour all read it, so they always move together, even if the user taps back and forth quickly.
- Entering and exiting animations (`FadeIn`, `FadeOut`, `LinearTransition`) handle the thinking bubble and the chips appearing and leaving.
- Expo SDK 58, TypeScript, `expo-linear-gradient`, `react-native-svg` for the icons, `expo-haptics`.

## Layout

```
App.tsx                      chat state, scripted reply, streaming text
src/components/Bubble.tsx    spring-in message bubble
src/components/ThinkingDots.tsx
src/components/Composer.tsx  input bar and the voice state
src/components/Waveform.tsx
src/components/Orb.tsx       the avatar that breathes and pulses
```

## Web build

`npx expo export --platform web` writes `dist/`. `vercel.json` sets that as the build command and output folder.

## Not included

No real speech recognition and no AI model: the voice message and the replies are scripted for the demo.
