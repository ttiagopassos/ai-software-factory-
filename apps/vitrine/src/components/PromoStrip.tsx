import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { copy } from '../copy';
import { countdownSpeech, formatCountdown, remainingMs } from '../domain/clock';
import { colors, space } from '../theme';
import { Hit } from './Hit';

type Props = {
  text: string;
  endsAt: string;
  clockNow: string;
  readAtMs: number;
  onPress?: () => void;
  onExpire: (height: number) => void;
};

export function PromoStrip({ text, endsAt, clockNow, readAtMs, onPress, onExpire }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [height, setHeight] = useState(0);
  const left = remainingMs(endsAt, clockNow, readAtMs, now);
  useEffect(() => {
    if (left <= 0) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [left]);
  const expired = useRef(false);
  useEffect(() => {
    if (left <= 0 && !expired.current) {
      expired.current = true;
      onExpire(height);
    }
  }, [left, height, onExpire]);
  if (Number.isNaN(left) || left <= 0) return null;
  const clock = formatCountdown(left);
  const speech = `${text}. ${countdownSpeech(left)}`;
  const body = (
    <View style={styles.row}>
      <Text style={styles.text} numberOfLines={2}>
        {text}
      </Text>
      <Text style={styles.clock} accessibilityElementsHidden>
        {clock}
      </Text>
    </View>
  );
  return (
    <View testID="promo-strip" onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      {onPress ? (
        <Hit label={speech} onPress={onPress} style={styles.hit}>
          {body}
        </Hit>
      ) : (
        <View accessible accessibilityLabel={speech} style={styles.static}>
          {body}
        </View>
      )}
    </View>
  );
}

export function PromoSkeleton() {
  return <View style={styles.skeleton} accessibilityLabel={copy.loading} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.page },
  text: { flex: 1, color: colors.text, fontSize: 14 },
  clock: { color: colors.text, fontVariant: ['tabular-nums'], fontWeight: '700' },
  hit: { backgroundColor: colors.notice, alignItems: 'stretch', borderWidth: 1, borderColor: '#C8BBA4' },
  static: { backgroundColor: colors.notice, minHeight: 48, justifyContent: 'center', borderWidth: 1, borderColor: '#C8BBA4' },
  skeleton: { height: 48, marginHorizontal: space.page, backgroundColor: colors.skeleton },
});
