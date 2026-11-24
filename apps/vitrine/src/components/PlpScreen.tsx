import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useVitrine } from '../shell/context';
import { sellable } from '../catalog/sample';
import type { CatalogProduct } from '../catalog/types';
import { copy } from '../copy';
import { gridCardWidth } from '../domain/geometry';
import { colors, space } from '../theme';
import { Hit } from './Hit';
import { ProductCard } from './ProductCard';

type Props = {
  kind: 'category' | 'collection';
  id: string;
};

export function PlpScreen({ kind, id }: Props) {
  const app = useVitrine();
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading');
  const [products, setProducts] = useState<(CatalogProduct & { priceCents: number })[]>([]);
  const [width, setWidth] = useState(320);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setStatus('loading');
      try {
        const named =
          kind === 'category' ? await app.catalog.getCategory(id) : await app.catalog.getCollection(id);
        const list =
          kind === 'category' ? await app.catalog.listByCategory(id) : await app.catalog.listByCollection(id);
        if (!alive) return;
        setTitle(named?.name ?? '');
        const sellableList = list.filter(sellable);
        setProducts(sellableList);
        setStatus(sellableList.length === 0 ? 'empty' : 'ready');
      } catch {
        if (alive) setStatus('error');
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [app.catalog, attempt, id, kind]);

  return (
    <View style={styles.fill} testID="plp-screen">
      <View style={styles.top}>
        <Hit label={copy.back} onPress={app.pop} testID="plp-back">
          <Text style={styles.back}>{copy.back}</Text>
        </Hit>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {status === 'loading' ? (
        <Text style={styles.message}>{copy.plpLoading}</Text>
      ) : status === 'error' ? (
        <View style={styles.messageBlock}>
          <Text style={styles.message}>{copy.plpError}</Text>
          <Hit label={copy.retry} onPress={() => setAttempt((value) => value + 1)}>
            <Text style={styles.retry}>{copy.retry}</Text>
          </Hit>
        </View>
      ) : status === 'empty' ? (
        <Text style={styles.message} testID="plp-empty">
          {copy.plpEmpty}
        </Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <View style={styles.grid}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                width={gridCardWidth(width - space.page * 2)}
                favorited={app.favorites.has(product.id)}
                onToggleFavorite={() => app.toggleFavorite(product.id)}
                onPress={() => app.push({ name: 'pdp', productId: product.id })}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: colors.line, paddingRight: space.page },
  back: { color: colors.text, fontSize: 16 },
  title: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '700' },
  content: { padding: space.page },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.gap },
  message: { color: colors.text, fontSize: 16, textAlign: 'center', marginTop: 32, paddingHorizontal: space.page },
  messageBlock: { alignItems: 'center' },
  retry: { color: colors.text, fontWeight: '700', textDecorationLine: 'underline' },
});
