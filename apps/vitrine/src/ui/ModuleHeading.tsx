import { Pressable, StyleSheet, Text, View } from 'react-native';
import { copy } from '../domain/copy';
import { focusRing, hit } from './theme';

type Props = {
  title?: string;
  seeAll?: boolean;
  onSeeAll?: () => void;
  showSteps: boolean;
  atStart: boolean;
  atEnd: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function ModuleHeading({ title, seeAll, onSeeAll, showSteps, atStart, atEnd, onPrevious, onNext }: Props) {
  if (!title && !seeAll && !showSteps) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole={title ? 'header' : undefined}>
        {title ?? ''}
      </Text>
      <View style={styles.actions}>
        {showSteps ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.previous}
              accessibilityState={{ disabled: atStart }}
              disabled={atStart}
              onPress={onPrevious}
              style={({ focused }) => [hit, styles.step, atStart ? styles.disabled : null, focusRing(focused)]}
            >
              <Text style={styles.action}>{copy.previous}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.next}
              accessibilityState={{ disabled: atEnd }}
              disabled={atEnd}
              onPress={onNext}
              style={({ focused }) => [hit, styles.step, atEnd ? styles.disabled : null, focusRing(focused)]}
            >
              <Text style={styles.action}>{copy.next}</Text>
            </Pressable>
          </>
        ) : null}
        {seeAll && onSeeAll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.seeAll}
            onPress={onSeeAll}
            style={({ focused }) => [hit, focusRing(focused)]}
          >
            <Text style={styles.action}>{copy.seeAll}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { color: '#1C1C1C', fontSize: 18, fontWeight: '700', flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: 4 },
  step: { flexShrink: 0, paddingHorizontal: 8 },
  action: { color: '#1C1C1C', fontSize: 14, textDecorationLine: 'underline' },
  disabled: { opacity: 0.35 },
});
