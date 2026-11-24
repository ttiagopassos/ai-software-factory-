import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { Product, SourceResult } from '../catalog/types';
import { copy } from '../domain/copy';
import { ProductCard } from './ProductCard';
import { ScreenFrame } from './ScreenFrame';
import { SkeletonBlock } from './SkeletonBlock';
import { colors, focusRing, hit, space } from './theme';

type Props = {
  title: string | null;
  load: () => Promise<SourceResult>;
  favorited: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onBack: () => void;
  bagCount: number;
  onHome: () => void;
  onSoon: () => void;
  toast?: string | null;
  initialScrollY: number;
  onScrollY: (value: number) => void;
  forceBroken?: boolean;
};

export function ListingScreen(props: Props) {
  const [status, setStatus] = useState<'loading' | 'error' | 'empty' | 'ready'>('loading');
  const [products, setProducts] = useState<Product[]>([]);
  const loadRef = useRef(props.load);
  const { width } = useWindowDimensions();
  const frame = Math.min(width, 480);
  const cardWidth = Math.floor((frame - space.page * 2 - space.gap) / 2);

  function apply(result: SourceResult) {
    if (result.status === 'error') setStatus('error');
    else if (result.status === 'empty') setStatus('empty');
    else {
      setProducts(result.products);
      setStatus('ready');
    }
  }

  useEffect(() => {
    loadRef.current = props.load;
  }, [props.load]);

  useEffect(() => {
    let alive = true;
    void loadRef.current().then((result) => {
      if (alive) apply(result);
    });
    return () => {
      alive = false;
    };
  }, [props.title]);

  return (
    <ScreenFrame bagCount={props.bagCount} onHome={props.onHome} onSoon={props.onSoon} toast={props.toast}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={props.onBack} style={({ focused }) => [hit, styles.backHit, focusRing(focused)]}>
          <Text style={styles.back}>{copy.back}</Text>
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          {props.title ?? ''}
        </Text>
      </View>
      <ScrollView
        contentOffset={{ x: 0, y: props.initialScrollY }}
        onScroll={(event) => props.onScrollY(event.nativeEvent.contentOffset.y)}
        scrollEventThrottle={32}
        contentContainerStyle={styles.content}
      >
        {status === 'loading' ? (
          <View accessibilityLabel={copy.plpLoading}>
            <View style={styles.grid}>
              <View style={{ width: cardWidth }}><SkeletonBlock aspectRatio={3 / 4} /></View>
              <View style={{ width: cardWidth }}><SkeletonBlock aspectRatio={3 / 4} /></View>
            </View>
          </View>
        ) : null}
        {status === 'error' ? (
          <View style={styles.message}>
            <Text style={styles.body}>{copy.plpError}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.retry}
              onPress={() => {
                setStatus('loading');
                void props.load().then(apply);
              }}
              style={({ focused }) => [hit, focusRing(focused)]}
            >
              <Text style={styles.link}>{copy.retry}</Text>
            </Pressable>
          </View>
        ) : null}
        {status === 'empty' ? <Text style={styles.body}>{copy.plpEmpty}</Text> : null}
        {status === 'ready' ? (
          <View style={styles.grid}>
            {products.map((product) => (
              <View key={product.productId} style={{ width: cardWidth }}>
                <ProductCard
                  product={product}
                  favorited={props.favorited(product.productId)}
                  forceBroken={props.forceBroken}
                  onOpen={() => props.onOpenProduct(product.productId)}
                  onToggleFavorite={() => props.onToggleFavorite(product.productId)}
                />
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingRight: 16, gap: 8 },
  backHit: { flexShrink: 0, paddingHorizontal: 12 },
  back: { color: colors.ink, fontSize: 16 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '700', flex: 1 },
  content: { paddingBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap, paddingHorizontal: space.page },
  message: { padding: space.page, alignItems: 'flex-start' },
  body: { color: colors.ink, fontSize: 16, padding: space.page },
  link: { color: colors.ink, fontSize: 16, textDecorationLine: 'underline' },
});
