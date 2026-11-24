import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { imageSource } from '../catalog/images';
import { colors } from './theme';

type Props = {
  imageKey?: string;
  aspectRatio: number;
  forceBroken?: boolean;
  onBroken?: () => void;
};

export function RemoteImage({ imageKey, aspectRatio, forceBroken = false, onBroken }: Props) {
  const source = imageSource(imageKey);
  const [broken, setBroken] = useState(forceBroken || source == null);
  function markBroken() {
    setBroken(true);
    onBroken?.();
  }
  if (broken || source == null) {
    return (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.placeholder, { aspectRatio }]}
      >
        <View style={styles.glyph} />
      </View>
    );
  }
  return (
    <Image
      accessibilityElementsHidden
      importantForAccessibility="no"
      source={source}
      style={{ width: '100%', aspectRatio }}
      contentFit="cover"
      onError={markBroken}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    width: '100%',
    backgroundColor: colors.placeholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    width: '36%',
    height: '28%',
    borderWidth: 2,
    borderColor: '#BDBDBD',
  },
});
