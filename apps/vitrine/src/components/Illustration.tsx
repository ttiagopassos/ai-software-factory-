import { StyleSheet, View } from 'react-native';

import { resolveIllustration, type Palette } from '../illustrations/palettes';
import { colors } from '../theme';

type Props = {
  imageKey: string;
  ratio: number;
  forceBroken?: boolean;
};

export function Illustration({ imageKey, ratio, forceBroken }: Props) {
  const palette = forceBroken ? null : resolveIllustration(imageKey);
  if (!palette) {
    return (
      <View accessibilityElementsHidden style={[styles.broken, { aspectRatio: ratio }]}>
        <View style={styles.frame} />
      </View>
    );
  }
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.canvas, { aspectRatio: ratio, backgroundColor: palette.background }]}
    >
      <Garment palette={palette} />
    </View>
  );
}

function Garment({ palette }: { palette: Palette }) {
  if (palette.shape === 'pants') {
    return (
      <View style={styles.garmentRow}>
        <View style={[styles.leg, { backgroundColor: palette.cloth, borderColor: palette.detail }]} />
        <View style={[styles.leg, { backgroundColor: palette.cloth, borderColor: palette.detail }]} />
      </View>
    );
  }
  if (palette.shape === 'dress') {
    return <View style={[styles.dress, { backgroundColor: palette.cloth, borderColor: palette.detail }]} />;
  }
  if (palette.shape === 'coat') {
    return <View style={[styles.coat, { backgroundColor: palette.cloth, borderColor: palette.detail }]} />;
  }
  return <View style={[styles.shirt, { backgroundColor: palette.cloth, borderColor: palette.detail }]} />;
}

const styles = StyleSheet.create({
  canvas: { width: '100%', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  broken: {
    width: '100%',
    backgroundColor: colors.placeholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: { width: '36%', height: '46%', borderWidth: 2, borderColor: '#BDBDBD' },
  garmentRow: { flexDirection: 'row', gap: 8, height: '78%', alignItems: 'flex-end' },
  leg: { width: 28, height: '100%', borderWidth: 2 },
  dress: { width: '46%', height: '82%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 2 },
  coat: { width: '58%', height: '84%', borderWidth: 2 },
  shirt: { width: '52%', height: '70%', borderTopLeftRadius: 18, borderTopRightRadius: 18, borderWidth: 2 },
});
