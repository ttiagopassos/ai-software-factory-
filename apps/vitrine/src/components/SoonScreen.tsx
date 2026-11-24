import { StyleSheet, Text, View } from 'react-native';

import { useVitrine } from '../shell/context';
import { copy } from '../copy';
import { colors, space } from '../theme';
import { Hit } from './Hit';

export function SoonScreen() {
  const app = useVitrine();
  return (
    <View style={styles.fill} testID="search-screen">
      <Hit label={copy.back} onPress={app.pop} testID="search-back" style={styles.backHit}>
        <Text style={styles.back}>{copy.back}</Text>
      </Hit>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          {copy.soon}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  backHit: { alignSelf: 'flex-start' },
  back: { color: colors.text, fontSize: 16 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.page },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
});
