import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useScrollerRef } from './scroller';
import type { HeroSlide } from '../layout/types';
import { RemoteImage } from './RemoteImage';
import { colors, focusRing, hit } from './theme';
import { useMotionPrefs } from './motion';

type Props = {
  slides: HeroSlide[];
  forceBroken?: boolean;
  onOpen?: (slide: HeroSlide, index: number) => void;
  canOpen: (slide: HeroSlide) => boolean;
};

export function HeroCarousel({ slides, forceBroken, onOpen, canOpen }: Props) {
  const { width } = useWindowDimensions();
  const frame = Math.min(width, 480);
  const { reduceMotion, screenReader } = useMotionPrefs();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const scrollerRef = useScrollerRef();
  const count = slides.length;
  const autoplay = count > 1 && !reduceMotion && !screenReader && !paused;

  useEffect(() => {
    if (count < 2) return undefined;
    if (!autoplay) {
      if (!paused) return undefined;
      const resume = setTimeout(() => setPaused(false), 8000);
      return () => clearTimeout(resume);
    }
    const tick = setTimeout(() => {
      const next = (index + 1) % count;
      scrollerRef.current?.scrollTo({ x: next * frame, animated: !reduceMotion });
      setIndex(next);
    }, 5000);
    return () => clearTimeout(tick);
  }, [autoplay, count, frame, index, paused, reduceMotion, scrollerRef]);

  if (count === 0) return null;

  function pause() {
    if (count > 1) setPaused(true);
  }

  return (
    <View accessibilityLabel="Campanhas" onTouchStart={pause}>
      <ScrollView
        ref={(node) => {
          scrollerRef.current = node;
        }}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={pause}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / frame);
          setIndex(Math.min(count - 1, Math.max(0, next)));
        }}
        scrollEventThrottle={16}
      >
        {slides.map((slide, slideIndex) => {
          const open = canOpen(slide) ? () => onOpen?.(slide, slideIndex) : undefined;
          return (
            <Pressable
              key={slide.slideId}
              accessibilityRole={open ? 'button' : 'image'}
              accessibilityLabel={slide.alt}
              disabled={!open}
              onPress={open}
              onFocus={pause}
              style={{ width: frame }}
            >
              <RemoteImage imageKey={slide.image} aspectRatio={4 / 5} forceBroken={forceBroken} />
            </Pressable>
          );
        })}
      </ScrollView>
      {count > 1 ? (
        <View style={styles.dots}>
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index;
            return (
              <Pressable
                key={slide.slideId}
                accessibilityRole="button"
                accessibilityLabel={active ? `Slide ${slideIndex + 1} de ${count}, atual` : `Slide ${slideIndex + 1} de ${count}`}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  pause();
                  scrollerRef.current?.scrollTo({ x: slideIndex * frame, animated: !reduceMotion });
                  setIndex(slideIndex);
                }}
                style={({ focused }) => [hit, focusRing(focused)]}
              >
                <View style={active ? styles.pill : styles.dot} />
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.secondary },
  pill: { width: 22, height: 8, borderRadius: 4, backgroundColor: colors.ink },
});
