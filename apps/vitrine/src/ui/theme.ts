import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  background: '#FFFFFF',
  ink: '#1C1C1C',
  secondary: '#5C5C5C',
  discount: '#8E1B2C',
  banner: '#F3EFE4',
  placeholder: '#E6E6E6',
  line: '#E4E4E4',
  canvas: '#E7E2D8',
};

export const space = {
  page: 16,
  gap: 12,
};

export const hit: ViewStyle = {
  minWidth: 48,
  minHeight: 48,
  alignItems: 'center',
  justifyContent: 'center',
};

export function focusRing(focused?: boolean): ViewStyle | null {
  if (!focused) return null;
  return { borderWidth: 2, borderColor: colors.ink };
}

export const frame: ViewStyle =
  Platform.OS === 'web'
    ? { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.background }
    : { flex: 1, backgroundColor: colors.background };
