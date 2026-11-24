import { Pressable, StyleSheet, Text, View } from 'react-native';
import { favoriteLabel, productCardLabel } from '../catalog/labels';
import type { Product } from '../catalog/types';
import { discountLabel, formatBrl } from '../domain/money';
import { RemoteImage } from './RemoteImage';
import { colors, focusRing, hit } from './theme';

/** Contrato do card. Nesta issue só a variante compacta é desenhada. */
export type ProductCardVariant = 'compact' | 'full';

type Props = {
  variant?: 'compact';
  product: Product;
  favorited: boolean;
  position?: { index: number; total: number };
  forceBroken?: boolean;
  onOpen?: () => void;
  onToggleFavorite: () => void;
};

export function ProductCard({
  product,
  favorited,
  position,
  forceBroken,
  onOpen,
  onToggleFavorite,
}: Props) {
  const openable = onOpen != null;
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole={openable ? 'button' : 'text'}
        accessibilityLabel={productCardLabel(product, position)}
        disabled={!openable}
        onPress={onOpen}
        style={({ pressed, focused }) => [styles.main, pressed && openable ? styles.pressed : null, focusRing(focused)]}
      >
        <RemoteImage imageKey={product.imageKey} aspectRatio={3 / 4} forceBroken={forceBroken} />
        <Text style={styles.name} numberOfLines={3} importantForAccessibility="no">
          {product.name}
        </Text>
        <View importantForAccessibility="no">
          {product.compareAtCents != null && product.discountPercent != null ? (
            <View style={styles.priceRow}>
              <Text style={styles.current}>{formatBrl(product.priceCents)}</Text>
              <Text style={styles.compare}>{formatBrl(product.compareAtCents)}</Text>
              <Text style={styles.percent}>{discountLabel(product.discountPercent)}</Text>
            </View>
          ) : (
            <Text style={styles.current}>{formatBrl(product.priceCents)}</Text>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={favoriteLabel(product.name, favorited)}
        accessibilityState={{ selected: favorited }}
        onPress={onToggleFavorite}
        hitSlop={4}
        style={({ pressed, focused }) => [styles.heart, hit, pressed ? styles.pressed : null, focusRing(focused)]}
      >
        <Text style={styles.heartGlyph} importantForAccessibility="no">
          {favorited ? '♥' : '♡'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%' },
  main: { gap: 6 },
  pressed: { opacity: 0.72 },
  name: { color: colors.ink, fontSize: 14, lineHeight: 18 },
  priceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 6 },
  current: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  compare: { color: colors.secondary, fontSize: 13, textDecorationLine: 'line-through' },
  percent: { color: colors.discount, fontSize: 13, fontWeight: '700' },
  heart: { position: 'absolute', top: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.92)' },
  heartGlyph: { color: colors.ink, fontSize: 18 },
});
