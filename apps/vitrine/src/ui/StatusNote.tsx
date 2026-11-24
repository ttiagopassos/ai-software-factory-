import { StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

type Props = {
  text: string;
  live?: boolean;
};

export function StatusNote({ text, live = false }: Props) {
  return (
    <View style={styles.box} accessibilityRole="text" accessibilityLiveRegion={live ? 'polite' : 'none'}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.banner,
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  text: { color: colors.ink, fontSize: 14, lineHeight: 20 },
});
