import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useScrollerRef } from './scroller';
import { resolveDestination } from '../catalog/resolve-destination';
import type { CatalogAdapter } from '../catalog/types';
import { visibleFraction } from '../domain/visibility';
import type { HomeModule, ShortcutItem } from '../layout/types';
import { ModuleHeading } from './ModuleHeading';
import { RemoteImage } from './RemoteImage';
import { focusRing, space } from './theme';
import { useImpression } from './use-impression';

type Props = {
  module: HomeModule;
  adapter: CatalogAdapter;
  visitId: string;
  forceBroken?: boolean;
  viewportHeight: number;
  scrollY: number;
  topInset: number;
  bottomInset: number;
  initialOffset: number;
  onOffset: (value: number) => void;
  onImpression: () => void;
  onOpen: (item: ShortcutItem, index: number) => void;
  onInvalid: (raw: string) => void;
};

export function CategoryShortcuts(props: Props) {
  const items = props.module.items ?? [];
  const { width } = useWindowDimensions();
  const frame = Math.min(width, 480);
  const [box, setBox] = useState({ y: 0, height: 0 });
  const fraction = visibleFraction({
    itemStart: box.y - props.scrollY,
    itemSize: box.height,
    viewStart: props.topInset,
    viewEnd: props.viewportHeight - props.bottomInset,
  });
  useImpression(`${props.visitId}:${props.module.moduleId}`, items.length > 0 && fraction >= 0.5, props.onImpression);
  if (items.length === 0) return null;

  const itemWidth = 104;
  const count = items.length;
  const step = itemWidth + space.gap;
  const max = Math.max(0, (count - 1) * step);
  const totalWidth = space.page * 2 + count * itemWidth + Math.max(0, count - 1) * space.gap;

  return (
    <ShortcutRow
      {...props}
      items={items}
      frame={frame}
      itemWidth={itemWidth}
      max={max}
      overflows={totalWidth > frame + 1}
      box={box}
      setBox={setBox}
    />
  );
}

function ShortcutRow(
  props: Props & {
    items: ShortcutItem[];
    frame: number;
    itemWidth: number;
    max: number;
    overflows: boolean;
    box: { y: number; height: number };
    setBox: (value: { y: number; height: number }) => void;
  },
) {
  const scrollerRef = useScrollerRef();
  const [offset, setOffset] = useState(props.initialOffset);
  const step = props.itemWidth + space.gap;

  useEffect(() => {
    if (props.initialOffset > 0) scrollerRef.current?.scrollTo({ x: props.initialOffset, animated: false });
  }, [props.initialOffset, scrollerRef]);

  function go(direction: -1 | 1) {
    const next = Math.min(props.max, Math.max(0, offset + direction * step));
    scrollerRef.current?.scrollTo({ x: next, animated: true });
    setOffset(next);
    props.onOffset(next);
  }

  return (
    <View onLayout={(event) => props.setBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
      <ModuleHeading
        title={props.module.title}
        showSteps={props.overflows}
        atStart={offset <= 1}
        atEnd={offset >= props.max - 1}
        onPrevious={() => go(-1)}
        onNext={() => go(1)}
      />
      <ScrollView
        ref={(node) => {
          scrollerRef.current = node;
        }}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={styles.content}
        onScroll={(event) => {
          const x = event.nativeEvent.contentOffset.x;
          setOffset(x);
          props.onOffset(x);
        }}
        scrollEventThrottle={32}
      >
        {props.items.map((item, index) => (
          <Shortcut
            key={item.itemId}
            item={item}
            width={props.itemWidth}
            adapter={props.adapter}
            forceBroken={props.forceBroken}
            onOpen={() => props.onOpen(item, index)}
            onInvalid={props.onInvalid}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Shortcut({
  item,
  width,
  adapter,
  forceBroken,
  onOpen,
  onInvalid,
}: {
  item: ShortcutItem;
  width: number;
  adapter: CatalogAdapter;
  forceBroken?: boolean;
  onOpen: () => void;
  onInvalid: (raw: string) => void;
}) {
  const resolved = resolveDestination(item.destination, adapter);
  useEffect(() => {
    if (resolved.kind === 'invalid') onInvalid(resolved.raw);
  }, [onInvalid, resolved]);
  const open = resolved.kind === 'listing' ? onOpen : undefined;
  return (
    <Pressable
      accessibilityRole={open ? 'button' : 'text'}
      accessibilityLabel={item.label}
      disabled={!open}
      onPress={open}
      style={({ focused }) => [{ width }, focusRing(focused)]}
    >
      <RemoteImage imageKey={item.image} aspectRatio={1} forceBroken={forceBroken} />
      <Text style={styles.label} numberOfLines={1} importantForAccessibility="no">
        {item.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.page, gap: space.gap },
  label: { color: '#1C1C1C', fontSize: 13, marginTop: 6, textAlign: 'center' },
});
