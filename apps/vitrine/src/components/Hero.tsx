import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { copy } from '../copy';
import { nowMs } from '../domain/now';
import { colors, space } from '../theme';
import { Hit } from './Hit';
import { Illustration } from './Illustration';

export type HeroSlideModel = {
  id: string;
  imageKey: string;
  alt: string;
  onPress?: () => void;
};

type Props = {
  slides: HeroSlideModel[];
  forceBroken?: boolean;
  onImpression?: (index: number) => void;
};

export function Hero({ slides, forceBroken, onImpression }: Props) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const pauseUntil = useRef(0);
  const count = slides.length;

  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (alive) setReduceMotion(value);
    });
    void AccessibilityInfo.isScreenReaderEnabled().then((value) => {
      if (alive) setScreenReader(value);
    });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const reader = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => {
      alive = false;
      motion.remove();
      reader.remove();
    };
  }, []);

  useEffect(() => {
    if (count < 2 || reduceMotion || screenReader || width <= 0) return undefined;
    const id = setInterval(() => {
      if (nowMs() < pauseUntil.current) return;
      setIndex((current) => {
        const next = (current + 1) % count;
        scrollRef.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [count, reduceMotion, screenReader, width]);

  useEffect(() => {
    if (slides[index]) onImpression?.(index);
  }, [index, slides, onImpression]);

  if (count === 0) return null;

  const pause = () => {
    pauseUntil.current = nowMs() + 8000;
  };

  const goTo = (next: number) => {
    pause();
    const clamped = Math.min(count - 1, Math.max(0, next));
    setIndex(clamped);
    scrollRef.current?.scrollTo({ x: clamped * width, animated: !reduceMotion });
  };

  const onEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) return;
    pause();
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    setIndex(Math.min(count - 1, Math.max(0, next)));
  };

  return (
    <View testID="hero" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={pause}
        onMomentumScrollEnd={onEnd}
        onScrollEndDrag={onEnd}
      >
        {slides.map((slide) => {
          const image = (
            <Illustration imageKey={slide.imageKey} ratio={4 / 5} forceBroken={forceBroken} />
          );
          return (
            <View key={slide.id} style={{ width }}>
              {slide.onPress ? (
                <Hit label={slide.alt} onPress={() => { pause(); slide.onPress?.(); }} style={styles.slide}>
                  {image}
                </Hit>
              ) : (
                <View accessible accessibilityLabel={slide.alt}>
                  {image}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
      {count > 1 ? (
        <View style={styles.dots}>
          {slides.map((slide, dotIndex) => {
            const active = dotIndex === index;
            const label = active
              ? `Slide ${dotIndex + 1} de ${count}, atual`
              : `Slide ${dotIndex + 1} de ${count}`;
            return (
              <Hit key={slide.id} label={label} onPress={() => goTo(dotIndex)} selected={active}>
                <View style={[styles.dot, active ? styles.dotActive : styles.dotIdle]} />
              </Hit>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

export function HeroSkeleton() {
  return <View style={styles.skeleton} accessibilityLabel={copy.loading} />;
}

const styles = StyleSheet.create({
  slide: { alignItems: 'stretch' },
  dots: { flexDirection: 'row', justifyContent: 'center' },
  dot: { backgroundColor: colors.text },
  dotIdle: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 22, height: 8, borderRadius: 4 },
  skeleton: { marginHorizontal: space.page, aspectRatio: 4 / 5, backgroundColor: colors.skeleton },
});
