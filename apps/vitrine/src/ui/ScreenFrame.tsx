import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, frame } from './theme';
import { TabBar } from './TabBar';
import { StatusNote } from './StatusNote';

type Props = {
  children: ReactNode;
  bagCount: number;
  onHome: () => void;
  onSoon: () => void;
  toast?: string | null;
};

export function ScreenFrame({ children, bagCount, onHome, onSoon, toast }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.canvas}>
      <View style={[frame, { paddingTop: insets.top }]}>
        <View style={styles.body}>{children}</View>
        {toast ? <StatusNote text={toast} live /> : null}
        <View style={{ paddingBottom: insets.bottom }}>
          <TabBar bagCount={bagCount} onHome={onHome} onSoon={onSoon} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: colors.canvas },
  body: { flex: 1 },
});
