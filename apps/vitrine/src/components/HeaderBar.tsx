import { StyleSheet, Text, View } from 'react-native';

import { copy } from '../copy';
import { colors, space } from '../theme';
import { Hit } from './Hit';

type Props = {
  onSearch: () => void;
  overlay?: boolean;
};

export function HeaderBar({ onSearch, overlay }: Props) {
  return (
    <View
      testID="app-header"
      accessibilityRole="header"
      style={[styles.bar, overlay && styles.overlay]}
    >
      <Text style={styles.title} accessibilityRole="header">
        {copy.appName}
      </Text>
      <Hit label={copy.search} onPress={onSearch} testID="search-button">
        <Text style={styles.search}>⌕</Text>
      </Hit>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 56,
    paddingLeft: space.page,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', flex: 1 },
  search: { fontSize: 22, color: colors.text },
});
