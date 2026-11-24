import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { countdownSpeech, formatCountdown, virtualNow, type ClockAnchor } from '../domain/clock';
import { colors, focusRing } from './theme';

type Props = {
  text: string;
  endsAt: string;
  anchor: ClockAnchor;
  onPress?: () => void;
  onExpire: () => void;
};

export function PromoStrip({ text, endsAt, anchor, onPress, onExpire }: Props) {
  const [mono, setMono] = useState(() => performance.now());
  const [spoken, setSpoken] = useState(() => speech(text, endsAt, anchor, performance.now()));
  const remaining = Date.parse(endsAt) - virtualNow(anchor, mono);
  const clock = formatCountdown(remaining);

  useEffect(() => {
    const id = setInterval(() => setMono(performance.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setSpoken(speech(text, endsAt, anchor, performance.now())), 60_000);
    return () => clearInterval(id);
  }, [anchor, endsAt, text]);

  useEffect(() => {
    if (remaining <= 0) onExpire();
  }, [onExpire, remaining]);

  if (!clock) return null;

  const body = (
    <View style={styles.row}>
      <Text style={styles.text} numberOfLines={2} importantForAccessibility="no">
        {text}
      </Text>
      <Text style={styles.clock} importantForAccessibility="no">
        {clock}
      </Text>
    </View>
  );

  if (!onPress) {
    return (
      <View accessibilityLabel={spoken} style={styles.wrap} onTouchEnd={() => setSpoken(speech(text, endsAt, anchor, performance.now()))}>
        {body}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      onPress={onPress}
      onFocus={() => setSpoken(speech(text, endsAt, anchor, performance.now()))}
      style={({ focused }) => [styles.wrap, focusRing(focused)]}
    >
      {body}
    </Pressable>
  );
}

function speech(text: string, endsAt: string, anchor: ClockAnchor, mono: number): string {
  const remaining = Date.parse(endsAt) - virtualNow(anchor, mono);
  return `${text}. ${countdownSpeech(remaining)}`;
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.ink, paddingHorizontal: 16, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { color: colors.background, flex: 1, fontSize: 14, lineHeight: 18 },
  clock: { color: colors.background, fontVariant: ['tabular-nums'], fontSize: 14, fontWeight: '700' },
});
