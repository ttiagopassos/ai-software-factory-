import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, hit } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  selected?: boolean;
};

export function Hit({ label, onPress, disabled, children, style, testID, selected }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled), selected }}
      disabled={disabled || !onPress}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      testID={testID}
      style={[styles.hit, style, focused && styles.focused]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    minWidth: hit,
    minHeight: hit,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focused: {
    borderWidth: 2,
    borderColor: colors.focus,
  },
});
