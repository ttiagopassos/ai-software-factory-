import { Pressable, StyleSheet, Text, View } from 'react-native';
import { copy } from '../domain/copy';
import { colors, focusRing, hit } from './theme';

type Props = { onSearch: () => void };

export function AppHeader({ onSearch }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">
        {copy.appName}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.search}
        onPress={onSearch}
        style={({ pressed, focused }) => [hit, pressed ? styles.pressed : null, focusRing(focused)]}
      >
        <Text style={styles.icon} importantForAccessibility="no">
          ⌕
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
  },
  title: { color: colors.ink, fontSize: 18, fontWeight: '700', flexShrink: 1 },
  icon: { color: colors.ink, fontSize: 22 },
  pressed: { opacity: 0.7 },
});
