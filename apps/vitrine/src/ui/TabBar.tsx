import { Pressable, StyleSheet, Text, View } from 'react-native';
import { bagBadge, bagTabLabel, tabLabels } from '../domain/copy';
import { colors, focusRing, hit } from './theme';

type Props = {
  bagCount: number;
  onHome: () => void;
  onSoon: () => void;
};

const keys = ['inicio', 'categorias', 'favoritos', 'sacola', 'conta'] as const;

export function TabBar({ bagCount, onHome, onSoon }: Props) {
  const badge = bagBadge(bagCount);
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {tabLabels.map((label, index) => {
        const home = index === 0;
        const bag = index === 3;
        const name = bag ? bagTabLabel(bagCount) : label;
        return (
          <Pressable
            key={keys[index]}
            accessibilityRole="tab"
            accessibilityState={{ selected: home }}
            accessibilityLabel={name}
            onPress={home ? onHome : onSoon}
            style={({ pressed, focused }) => [styles.tab, hit, pressed ? styles.pressed : null, focusRing(focused)]}
          >
            {home ? <View style={styles.activeMark} /> : <View style={styles.mark} />}
            <Text style={[styles.label, home ? styles.labelActive : null]} importantForAccessibility="no">
              {label}
            </Text>
            {bag && badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText} importantForAccessibility="no">
                  {badge}
                </Text>
              </View>
            ) : null}
          </Pressable>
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
    paddingBottom: 4,
  },
  tab: { flex: 1, paddingTop: 6, paddingBottom: 4 },
  pressed: { opacity: 0.7 },
  label: { color: colors.secondary, fontSize: 11, textAlign: 'center' },
  labelActive: { color: colors.ink, fontWeight: '700' },
  activeMark: { width: 16, height: 3, borderRadius: 2, backgroundColor: colors.ink, marginBottom: 4 },
  mark: { width: 16, height: 3, marginBottom: 4 },
  badge: {
    position: 'absolute',
    top: 2,
    right: 8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: colors.background, fontSize: 10, fontWeight: '700' },
});
