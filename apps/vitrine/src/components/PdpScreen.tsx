import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useVitrine } from '../shell/context';
import { sellable } from '../catalog/sample';
import type { CatalogProduct } from '../catalog/types';
import { copy } from '../copy';
import { formatBrl, formatDiscount } from '../domain/money';
import { colors, space } from '../theme';
import { Hit } from './Hit';
import { Illustration } from './Illustration';

type Props = { productId: string; forceBroken?: boolean };

export function PdpScreen({ productId, forceBroken }: Props) {
  const app = useVitrine();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [product, setProduct] = useState<(CatalogProduct & { priceCents: number }) | null>(null);
  const [notice, setNotice] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setStatus('loading');
      try {
        const found = await app.catalog.getProduct(productId);
        if (!alive) return;
        if (!found || !sellable(found)) {
          setStatus('error');
          return;
        }
        setProduct(found);
        setStatus('ready');
      } catch {
        if (alive) setStatus('error');
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [app.catalog, attempt, productId]);

  useEffect(() => {
    if (!notice) return undefined;
    const id = setTimeout(() => setNotice(false), 4000);
    return () => clearTimeout(id);
  }, [notice]);

  const favorited = product ? app.favorites.has(product.id) : false;

  return (
    <View style={styles.fill} testID="pdp-screen">
      <Hit label={copy.back} onPress={app.pop} testID="pdp-back" style={styles.backHit}>
        <Text style={styles.back}>{copy.back}</Text>
      </Hit>
      {status === 'loading' ? <Text style={styles.message}>{copy.pdpLoading}</Text> : null}
      {status === 'error' ? (
        <View style={styles.messageBlock}>
          <Text style={styles.message}>{copy.pdpError}</Text>
          <Hit label={copy.retry} onPress={() => setAttempt((value) => value + 1)}>
            <Text style={styles.retry}>{copy.retry}</Text>
          </Hit>
        </View>
      ) : null}
      {status === 'ready' && product ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View>
            <Illustration imageKey={product.imageKey} ratio={3 / 4} forceBroken={forceBroken} />
            <View style={styles.heart}>
              <Hit
                label={`${favorited ? copy.unfavorite : copy.favorite} ${product.name}`}
                onPress={() => app.toggleFavorite(product.id)}
              >
                <Text style={styles.heartGlyph}>{favorited ? '♥' : '♡'}</Text>
              </Hit>
            </View>
          </View>
          <Text style={styles.name} accessibilityRole="header">
            {product.name}
          </Text>
          <Text style={styles.price}>{formatBrl(product.priceCents)}</Text>
          {product.discountPercent != null && product.compareAtCents != null ? (
            <Text>
              <Text style={styles.compare}>{formatBrl(product.compareAtCents)}</Text>
              <Text style={styles.discount}> {formatDiscount(product.discountPercent)}</Text>
            </Text>
          ) : null}
          <Hit
            label={copy.addToBag}
            testID="add-to-bag"
            onPress={() => {
              app.addToBag();
              setNotice(true);
              const next = app.bagCount + 1;
              const bag = next === 1 ? 'Sacola, 1 peça' : `Sacola, ${next} peças`;
              void AccessibilityInfo.announceForAccessibility?.(`${copy.addedToBag}. ${bag}`);
            }}
            style={styles.add}
          >
            <Text style={styles.addText}>{copy.addToBag}</Text>
          </Hit>
        </ScrollView>
      ) : null}
      {notice ? (
        <Text style={styles.notice} accessibilityLiveRegion="polite" testID="bag-notice">
          {copy.addedToBag}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  backHit: { alignSelf: 'flex-start' },
  back: { color: colors.text, fontSize: 16 },
  content: { padding: space.page, paddingBottom: 80 },
  name: { color: colors.text, fontSize: 22, fontWeight: '700', marginTop: 16 },
  price: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 8 },
  compare: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  discount: { color: colors.discount, fontWeight: '700' },
  add: { alignSelf: 'stretch', backgroundColor: colors.text, marginTop: 20 },
  addText: { color: colors.inverse, fontSize: 16, fontWeight: '700' },
  heart: { position: 'absolute', top: 8, right: 8 },
  heartGlyph: { color: colors.text, fontSize: 22 },
  notice: {
    position: 'absolute',
    left: space.page,
    right: space.page,
    bottom: 12,
    backgroundColor: colors.notice,
    color: colors.text,
    borderWidth: 1,
    borderColor: '#C8BBA4',
    padding: 12,
    textAlign: 'center',
  },
  message: { color: colors.text, textAlign: 'center', marginTop: 24, fontSize: 16 },
  messageBlock: { alignItems: 'center' },
  retry: { color: colors.text, fontWeight: '700', textDecorationLine: 'underline' },
});
