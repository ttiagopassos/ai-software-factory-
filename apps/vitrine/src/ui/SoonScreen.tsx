import { Pressable, StyleSheet, Text, View } from 'react-native';
import { copy } from '../domain/copy';
import { ScreenFrame } from './ScreenFrame';
import { colors, focusRing, hit, space } from './theme';

type Props = {
  onBack: () => void;
  bagCount: number;
  onHome: () => void;
  onSoon: () => void;
  toast?: string | null;
};

export function SoonScreen(props: Props) {
  return (
    <ScreenFrame bagCount={props.bagCount} onHome={props.onHome} onSoon={props.onSoon} toast={props.toast}>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={props.onBack} style={({ focused }) => [hit, styles.backHit, focusRing(focused)]}>
        <Text style={styles.back}>{copy.back}</Text>
      </Pressable>
      <View style={styles.body}>
        <Text style={styles.phrase}>{copy.soon}</Text>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  backHit: { alignSelf: 'flex-start', paddingHorizontal: 16 },
  back: { color: colors.ink, fontSize: 16 },
  body: { flex: 1, padding: space.page },
  phrase: { color: colors.ink, fontSize: 22, fontWeight: '700' },
});
