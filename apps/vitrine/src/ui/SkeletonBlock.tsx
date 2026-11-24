import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { copy } from '../domain/copy';
import { colors } from './theme';
import { useMotionPrefs } from './motion';

type Props = { aspectRatio?: number; height?: number; label?: string };

export function SkeletonBlock({ aspectRatio, height, label = copy.loadingBlock }: Props) {
  const { reduceMotion } = useMotionPrefs();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduceMotion]);

  return (
    <Animated.View
      accessibilityLabel={label}
      style={[styles.block, { opacity, aspectRatio, height }]}
    />
  );
}

const styles = StyleSheet.create({
  block: { width: '100%', backgroundColor: colors.placeholder, minHeight: 12 },
});
