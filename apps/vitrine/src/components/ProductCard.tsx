import { PixelRatio, StyleSheet, Text, View } from 'react-native';

import type { CatalogProduct } from '../catalog/types';
import { productAccessibilityLabel } from '../copy';
import { formatBrl, formatDiscount } from '../domain/money';
import { colors } from '../theme';
import { Hit } from './Hit';
import { Illustration } from './Illustration';

type Props = {
  product: CatalogProduct & { priceCents: number };
  favorited: boolean;
  onToggleFavorite: () => void;
  onPress?: () => void;
  position?: number;
  total?: number;
  forceBroken?: boolean;
  width: number;
};

export function ProductCard({
  product,
  favorited,
  onToggleFavorite,
  onPress,
  position,
  total,
  forceBroken,
  width,
}: Props) {
  const priceLabel = formatBrl(product.priceCents);
  const compareLabel = product.compareAtCents != null ? formatBrl(product.compareAtCents) : undefined;
  const label = productAccessibilityLabel({
    name: product.name,
    priceLabel,
    compareLabel,
    discount: product.discountPercent,
    position,
    total,
  });
  const nameLines = PixelRatio.getFontScale() >= 1.5 ? 3 : 2;
  const favoriteLabel = `${favorited ? 'Desmarcar favorito' : 'Favoritar'} ${product.name}`;
  return (
    <View style={{ width }}>
      <Hit label={label} onPress={onPress} style={styles.card}>
        <Illustration imageKey={product.imageKey} ratio={3 / 4} forceBroken={forceBroken} />
        <Text style={styles.name} numberOfLines={nameLines}>
          {product.name}
        </Text>
        <Text style={styles.price}>{priceLabel}</Text>
        {product.discountPercent != null && compareLabel ? (
          <Text>
            <Text style={styles.compare}>{compareLabel}</Text>
            <Text style={styles.discount}> {formatDiscount(product.discountPercent)}</Text>
          </Text>
        ) : null}
      </Hit>
      <View style={styles.heart}>
        <Hit label={favoriteLabel} onPress={onToggleFavorite} testID={`favorite-${product.id}`}>
          <Text style={styles.heartGlyph}>{favorited ? '♥' : '♡'}</Text>
        </Hit>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'stretch', paddingBottom: 8 },
  name: { color: colors.text, fontSize: 14, marginTop: 8 },
  price: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 4 },
  compare: { color: colors.textSecondary, textDecorationLine: 'line-through', fontSize: 13 },
  discount: { color: colors.discount, fontSize: 13, fontWeight: '700' },
  heart: { position: 'absolute', top: 4, right: 0 },
  heartGlyph: { fontSize: 20, color: colors.text },
});
