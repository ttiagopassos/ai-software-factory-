import { StyleSheet, Text, View } from 'react-native';

import { bagAccessibilityLabel, bagBadge, copy } from '../copy';
import { colors, hit } from '../theme';
import { Hit } from './Hit';

const TAB_IDS = ['inicio', 'categorias', 'favoritos', 'sacola', 'conta'] as const;

type Props = {
  bagCount: number;
  onInicio: () => void;
  onInactive: () => void;
};

export function TabBar({ bagCount, onInicio, onInactive }: Props) {
  const badge = bagBadge(bagCount);
  return (
    <View style={styles.bar} testID="tab-bar">
      {copy.tabs.map((label, index) => {
        const id = TAB_IDS[index];
        const selected = id === 'inicio';
        const accessible = id === 'sacola' ? bagAccessibilityLabel(bagCount) : label;
        return (
          <Hit
            key={id}
            label={accessible}
            selected={selected}
            onPress={selected ? onInicio : onInactive}
            testID={`tab-${id}`}
            style={styles.tab}
          >
            <Text style={[styles.label, selected && styles.active]}>{label}</Text>
            {id === 'sacola' && badge ? <Text style={styles.badge}>{badge}</Text> : null}
            {selected ? <View style={styles.indicator} /> : <View style={styles.indicatorSpacer} />}
          </Hit>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  tab: { flex: 1, minHeight: hit, paddingVertical: 4 },
  label: { color: colors.textSecondary, fontSize: 11, textAlign: 'center' },
  active: { color: colors.text, fontWeight: '700' },
  badge: { color: colors.text, fontSize: 12, fontWeight: '700' },
  indicator: { marginTop: 4, height: 3, width: 24, backgroundColor: colors.text },
  indicatorSpacer: { marginTop: 4, height: 3, width: 24 },
});
