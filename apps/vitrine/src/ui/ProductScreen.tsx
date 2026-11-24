import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { discountText, favoriteLabel } from '../catalog/labels';
import type { Product } from '../catalog/types';
import { copy } from '../domain/copy';
import { formatBrl } from '../domain/money';
import { RemoteImage } from './RemoteImage';
import { ScreenFrame } from './ScreenFrame';
import { SkeletonBlock } from './SkeletonBlock';
import { colors, focusRing, hit, space } from './theme';

type Props = {
  load: () => Promise<Product | null>;
  favorited: boolean;
  onToggleFavorite: (product: Product) => void;
  onAdd: () => void;
  onBack: () => void;
  bagCount: number;
  onHome: () => void;
  onSoon: () => void;
  toast?: string | null;
  forceBroken?: boolean;
};

export function ProductScreen(props: Props) {
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [product, setProduct] = useState<Product | null>(null);
  const loadRef = useRef(props.load);

  function apply(next: Product | null) {
    if (!next) setStatus('error');
    else {
      setProduct(next);
      setStatus('ready');
    }
  }

  useEffect(() => {
    loadRef.current = props.load;
  }, [props.load]);

  useEffect(() => {
    let alive = true;
    void loadRef.current().then((next) => {
      if (alive) apply(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <ScreenFrame bagCount={props.bagCount} onHome={props.onHome} onSoon={props.onSoon} toast={props.toast}>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={props.onBack} style={({ focused }) => [hit, styles.back, focusRing(focused)]}>
        <Text style={styles.backText}>{copy.back}</Text>
      </Pressable>
      <ScrollView contentContainerStyle={styles.content}>
        {status === 'loading' ? (
          <View accessibilityLabel={copy.pdpLoading} style={styles.block}>
            <SkeletonBlock aspectRatio={3 / 4} />
            <SkeletonBlock height={24} />
            <SkeletonBlock height={20} />
          </View>
        ) : null}
        {status === 'error' ? (
          <View style={styles.block}>
            <Text style={styles.body}>{copy.pdpError}</Text>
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
        {status === 'ready' && product ? (
          <View style={styles.block}>
            <View>
              <RemoteImage imageKey={product.imageKey} aspectRatio={3 / 4} forceBroken={props.forceBroken} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={favoriteLabel(product.name, props.favorited)}
                accessibilityState={{ selected: props.favorited }}
                onPress={() => props.onToggleFavorite(product)}
                style={({ focused }) => [hit, styles.heart, focusRing(focused)]}
              >
                <Text importantForAccessibility="no">{props.favorited ? '♥' : '♡'}</Text>
              </Pressable>
            </View>
            <Text style={styles.name} accessibilityRole="header">
              {product.name}
            </Text>
            <Text style={styles.price}>{formatBrl(product.priceCents)}</Text>
            {product.compareAtCents != null && discountText(product) ? (
              <View style={styles.priceRow}>
                <Text style={styles.compare}>{formatBrl(product.compareAtCents)}</Text>
                <Text style={styles.percent}>{discountText(product)}</Text>
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.addToBag}
              onPress={props.onAdd}
              style={({ pressed, focused }) => [styles.add, hit, pressed ? styles.pressed : null, focusRing(focused)]}
            >
              <Text style={styles.addText}>{copy.addToBag}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
  backText: { color: colors.ink, fontSize: 16 },
  content: { paddingBottom: 24 },
  block: { paddingHorizontal: space.page, gap: 10 },
  name: { color: colors.ink, fontSize: 22, fontWeight: '700' },
  price: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  priceRow: { flexDirection: 'row', gap: 8, alignItems: 'baseline' },
  compare: { color: colors.secondary, textDecorationLine: 'line-through' },
  percent: { color: colors.discount, fontWeight: '700' },
  add: { backgroundColor: colors.ink, paddingHorizontal: 16 },
  addText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  heart: { position: 'absolute', top: 8, right: 8, backgroundColor: colors.background },
  body: { color: colors.ink, fontSize: 16 },
  link: { color: colors.ink, textDecorationLine: 'underline' },
});
