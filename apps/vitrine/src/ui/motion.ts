import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useMotionPrefs(): { reduceMotion: boolean; screenReader: boolean } {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [screenReader, setScreenReader] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (alive) setReduceMotion(value);
      })
      .catch(() => undefined);
    AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => {
        if (alive) setScreenReader(value);
      })
      .catch(() => undefined);
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const reader = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => {
      alive = false;
      motion.remove();
      reader.remove();
    };
  }, []);

  return { reduceMotion, screenReader };
}
