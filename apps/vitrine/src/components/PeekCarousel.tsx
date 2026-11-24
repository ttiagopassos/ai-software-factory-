import { forwardRef, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';

import { space } from '../theme';

export type CarouselHandle = {
  scrollBy: (direction: -1 | 1) => void;
  canPrevious: boolean;
  canNext: boolean;
};

type Props<T> = {
  items: T[];
  itemWidth: number;
  renderItem: (item: T, index: number) => ReactNode;
  onOverflow?: (overflow: boolean, edges: { previous: boolean; next: boolean }) => void;
  testID?: string;
};

function PeekCarouselInner<T>(
  { items, itemWidth, renderItem, onOverflow, testID }: Props<T>,
  ref: Ref<CarouselHandle>,
) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const [viewport, setViewport] = useState(0);
  const gap = space.gap;
  const stride = itemWidth + gap;
  const contentWidth = items.length * itemWidth + Math.max(0, items.length - 1) * gap;
  const maxIndex = Math.max(0, items.length - 1);

  const report = (nextIndex: number, nextViewport = viewport) => {
    const nextOverflow = contentWidth > nextViewport + 1;
    onOverflow?.(nextOverflow, {
      previous: nextIndex > 0,
      next: nextIndex < maxIndex,
    });
  };

  useImperativeHandle(ref, () => ({
    scrollBy(direction) {
      const next = Math.min(maxIndex, Math.max(0, index + direction));
      scrollRef.current?.scrollTo({ x: next * stride, animated: true });
      setIndex(next);
      report(next);
    },
    get canPrevious() {
      return index > 0;
    },
    get canNext() {
      return index < maxIndex;
    },
  }));

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.min(maxIndex, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / stride)));
    setIndex(next);
    report(next);
  };

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      testID={testID}
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={stride}
      snapToAlignment="start"
      disableIntervalMomentum
      onLayout={(event) => {
        const width = event.nativeEvent.layout.width;
        setViewport(width);
        report(index, width);
      }}
      onMomentumScrollEnd={onScrollEnd}
      onScrollEndDrag={onScrollEnd}
      contentContainerStyle={styles.content}
    >
      {items.map((item, itemIndex) => (
        <View key={itemIndex} style={{ width: itemWidth, marginRight: itemIndex === items.length - 1 ? 0 : gap }}>
          {renderItem(item, itemIndex)}
        </View>
      ))}
    </ScrollView>
  );
}

export const PeekCarousel = forwardRef(PeekCarouselInner) as <T>(
  props: Props<T> & { ref?: Ref<CarouselHandle> },
) => ReactNode;

const styles = StyleSheet.create({
  content: { alignItems: 'flex-start' },
});
