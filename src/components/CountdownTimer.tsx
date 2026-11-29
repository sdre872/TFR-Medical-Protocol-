import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Button } from './ui';

function mmss(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Countdown that derives remaining time from a persisted start timestamp, so it
 * stays accurate if the app is backgrounded or the screen is left.
 */
export function CountdownTimer({
  label,
  durationMs,
  startedAt,
  onStart,
  onReset,
  doneText,
  startLabel,
}: {
  label: string;
  durationMs: number;
  startedAt: number | null;
  onStart: () => void;
  onReset: () => void;
  doneText: string;
  startLabel: string;
}) {
  const [now, setNow] = useState(() => Date.now());
  const firedFor = useRef<number | null>(null);

  useEffect(() => {
    if (startedAt === null) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [startedAt]);

  const remaining = startedAt === null ? durationMs : startedAt + durationMs - now;
  const done = startedAt !== null && remaining <= 0;

  useEffect(() => {
    if (done && startedAt !== null && firedFor.current !== startedAt) {
      firedFor.current = startedAt;
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  }, [done, startedAt]);

  const pct = startedAt === null ? 0 : Math.min(1, 1 - remaining / durationMs);

  return (
    <View className={`gap-2 rounded-xl border-2 p-3 ${done ? 'border-warn bg-warn/15' : 'border-line bg-raised'}`}>
      <Text className="text-sm font-extrabold uppercase text-muted">{label}</Text>
      <Text
        className={`text-center text-6xl font-black ${done ? 'text-warn' : 'text-ink'}`}
        accessibilityLiveRegion="polite"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {done ? '0:00' : mmss(remaining)}
      </Text>
      <View className="h-2 overflow-hidden rounded-full bg-line">
        <View className={`h-2 ${done ? 'bg-warn' : 'bg-info'}`} style={{ width: `${pct * 100}%` }} />
      </View>
      {done ? <Text className="text-center text-lg font-extrabold text-warn">{doneText}</Text> : null}
      {startedAt === null ? (
        <Button tone="primary" size="lg" label={startLabel} onPress={onStart} />
      ) : (
        <Button label="Reset timer" onPress={onReset} />
      )}
    </View>
  );
}
