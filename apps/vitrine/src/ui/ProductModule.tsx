import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useScrollerRef } from './scroller';
import { resolveDestination } from '../catalog/resolve-destination';
import type { CatalogAdapter, Product } from '../catalog/types';
import { copy } from '../domain/copy';
import { visibleFraction } from '../domain/visibility';
import { productLimit, resolveProductLayout } from '../layout/select';
import type { HomeModule } from '../layout/types';
import { ModuleHeading } from './ModuleHeading';
import { ProductCard } from './ProductCard';
import { SkeletonBlock } from './SkeletonBlock';
import { colors, focusRing, hit, space } from './theme';
import { useImpression } from './use-impression';

type Props = {
  module: HomeModule;
  position: number;
  adapter: CatalogAdapter;
  visitId: string;
  favorited: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  onOpenProduct: (id: string, itemPosition: number) => void;
  onOpenListing: (kind: 'category' | 'collection', id: string, target: 'see-all' | 'card') => void;
  onWarning: (received: string) => void;
  onInvalid: (raw: string) => void;
  onImpression: (layout: 'grid' | 'carousel') => void;
  onItemImpression: (productId: string, itemPosition: number, layout: 'grid' | 'carousel') => void;
  forceBroken?: boolean;
  forceError?: boolean;
  viewportHeight: number;
  scrollY: number;
  topInset: number;
  bottomInset: number;
  initialOffset: number;
  onOffset: (value: number) => void;
};

export function ProductModule(props: Props) {
  const { module, adapter, forceError } = props;
  const [status, setStatus] = useState<'loading' | 'error' | 'empty' | 'ready'>('loading');
  const [products, setProducts] = useState<Product[]>([]);
  const resolved = resolveProductLayout(module.layout);
  const warned = useRef(false);

  useEffect(() => {
    if (resolved.warning && resolved.received && !warned.current) {
      warned.current = true;
      props.onWarning(resolved.received);
    }
  }, [props, resolved.received, resolved.warning]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setStatus('loading');
      if (!module.source) {
        if (alive) setStatus('empty');
        return;
      }
      if (forceError) {
        if (alive) setStatus('error');
        return;
      }
      const result = await adapter.productsFor(module.source.kind, module.source.id);
      if (!alive) return;
      if (result.status === 'error') setStatus('error');
      else if (result.status === 'empty') setStatus('empty');
      else {
        setProducts(result.products);
        setStatus('ready');
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, [adapter, forceError, module.source]);

  if (status === 'empty') return null;
  if (status === 'loading') {
    return (
      <View>
        {module.title ? <ModuleHeading title={module.title} showSteps={false} atStart atEnd onPrevious={() => undefined} onNext={() => undefined} /> : null}
        {resolved.layout === 'grid' ? <GridSkeleton /> : <RowSkeleton />}
      </View>
    );
  }
  if (status === 'error') {
    return (
      <View style={styles.errorBox}>
        {module.title ? <Text style={styles.errorTitle}>{module.title}</Text> : null}
        <Text style={styles.error}>{copy.moduleError}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.retry}
          onPress={() => {
            setStatus('loading');
            void adapter.productsFor(module.source?.kind ?? 'collection', module.source?.id ?? '').then((result) => {
              if (forceError || result.status === 'error') setStatus('error');
              else if (result.status === 'empty') setStatus('empty');
              else {
                setProducts(result.products);
                setStatus('ready');
              }
            });
          }}
          style={({ focused }) => [hit, focusRing(focused)]}
        >
          <Text style={styles.retry}>{copy.retry}</Text>
        </Pressable>
      </View>
    );
  }

  return <ReadyProducts {...props} products={products} layout={resolved.layout} />;
}

function ReadyProducts(props: Props & { products: Product[]; layout: 'grid' | 'carousel' }) {
  const { width } = useWindowDimensions();
  const frame = Math.min(width, 480);
  const limited = props.products.slice(0, productLimit(props.layout));
  const single = props.layout === 'carousel' && limited.length === 1;
  const layout = single ? 'grid' : props.layout;
  const seeAll = resolveDestination(props.module.seeAll, props.adapter);
  const showSeeAll = seeAll.kind === 'listing';
  const [box, setBox] = useState({ y: 0, height: 0 });
  const fraction = visibleFraction({
    itemStart: box.y - props.scrollY,
    itemSize: box.height,
    viewStart: props.topInset,
    viewEnd: props.viewportHeight - props.bottomInset,
  });
  useImpression(`${props.visitId}:${props.module.moduleId}`, fraction >= 0.5 && box.height > 0, () => props.onImpression(layout));

  useEffect(() => {
    if (seeAll.kind === 'invalid') props.onInvalid(seeAll.raw);
  }, [props, seeAll]);

  function openSeeAll() {
    if (seeAll.kind === 'listing') props.onOpenListing(seeAll.listing, seeAll.id, 'see-all');
  }

  if (layout === 'grid') {
    const cardWidth = Math.floor((frame - space.page * 2 - space.gap) / 2);
    return (
      <View onLayout={(event) => setBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
        <ModuleHeading
          title={props.module.title}
          seeAll={showSeeAll}
          onSeeAll={openSeeAll}
          showSteps={false}
          atStart
          atEnd
          onPrevious={() => undefined}
          onNext={() => undefined}
        />
        <View style={styles.grid}>
          {limited.map((product, index) => (
            <View key={product.productId} style={{ width: cardWidth }}>
              <ProductCard
                product={product}
                favorited={props.favorited(product.productId)}
                forceBroken={props.forceBroken}
                onOpen={
                  resolveDestination(`vitrine://product/${product.productId}`, props.adapter).kind === 'product'
                    ? () => props.onOpenProduct(product.productId, index + 1)
                    : undefined
                }
                onToggleFavorite={() => props.onToggleFavorite(product.productId)}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <CarouselProducts
      {...props}
      products={limited}
      frame={frame}
      showSeeAll={showSeeAll}
      showSeeAllCard={props.module.showSeeAllCard === true && showSeeAll}
      onSeeAll={openSeeAll}
      box={box}
      setBox={setBox}
    />
  );
}

function CarouselProducts(
  props: Props & {
    products: Product[];
    frame: number;
    showSeeAll: boolean;
    showSeeAllCard: boolean;
    onSeeAll: () => void;
    box: { y: number; height: number };
    setBox: (value: { y: number; height: number }) => void;
  },
) {
  const cardWidth = Math.max(140, Math.round((props.frame - space.page - space.gap) / 1.2));
  const count = props.products.length + (props.showSeeAllCard ? 1 : 0);
  const step = cardWidth + space.gap;
  const max = Math.max(0, (count - 1) * step);
  const scrollerRef = useScrollerRef();
  const [offset, setOffset] = useState(props.initialOffset);
  const totalWidth = space.page * 2 + count * cardWidth + Math.max(0, count - 1) * space.gap;
  const overflows = totalWidth > props.frame + 1;

  useEffect(() => {
    if (props.initialOffset > 0) scrollerRef.current?.scrollTo({ x: props.initialOffset, animated: false });
  }, [props.initialOffset, scrollerRef]);

  function go(direction: -1 | 1) {
    const next = Math.min(max, Math.max(0, offset + direction * step));
    scrollerRef.current?.scrollTo({ x: next, animated: true });
    setOffset(next);
    props.onOffset(next);
  }

  return (
    <View onLayout={(event) => props.setBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
      <ModuleHeading
        title={props.module.title}
        seeAll={props.showSeeAll}
        onSeeAll={props.onSeeAll}
        showSteps={overflows}
        atStart={offset <= 1}
        atEnd={offset >= max - 1}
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
        contentContainerStyle={styles.rowContent}
        onScroll={(event) => {
          const x = event.nativeEvent.contentOffset.x;
          setOffset(x);
          props.onOffset(x);
        }}
        scrollEventThrottle={32}
      >
        {props.products.map((product, index) => (
          <CarouselCard
            key={product.productId}
            owner={props}
            product={product}
            index={index}
            total={props.products.length}
            cardWidth={cardWidth}
            offset={offset}
          />
        ))}
        {props.showSeeAllCard ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.seeAll}
            onPress={props.onSeeAll}
            style={({ focused }) => [styles.seeCard, { width: cardWidth }, focusRing(focused)]}
          >
            <Text style={styles.seeCardText}>{copy.seeAll}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

function CarouselCard({
  owner,
  product,
  index,
  total,
  cardWidth,
  offset,
}: {
  owner: Props;
  product: Product;
  index: number;
  total: number;
  cardWidth: number;
  offset: number;
}) {
  const frame = Math.min(useWindowDimensions().width, 480);
  const [cardX, setCardX] = useState(0);
  const visible = visibleFraction({
    itemStart: cardX - offset,
    itemSize: cardWidth,
    viewStart: 0,
    viewEnd: frame,
  });
  useImpression(
    `${owner.visitId}:${owner.module.moduleId}:${product.productId}`,
    visible >= 0.5,
    () => owner.onItemImpression(product.productId, index + 1, 'carousel'),
  );
  return (
    <View style={{ width: cardWidth }} onLayout={(event) => setCardX(event.nativeEvent.layout.x)}>
      <ProductCard
        product={product}
        favorited={owner.favorited(product.productId)}
        position={{ index: index + 1, total }}
        forceBroken={owner.forceBroken}
        onOpen={() => owner.onOpenProduct(product.productId, index + 1)}
        onToggleFavorite={() => owner.onToggleFavorite(product.productId)}
      />
    </View>
  );
}

function GridSkeleton() {
  return (
    <View style={styles.grid}>
      <View style={styles.skelCell}><SkeletonBlock aspectRatio={3 / 4} /></View>
      <View style={styles.skelCell}><SkeletonBlock aspectRatio={3 / 4} /></View>
    </View>
  );
}

function RowSkeleton() {
  return (
    <View style={styles.rowContent}>
      <View style={styles.skelCarousel}><SkeletonBlock aspectRatio={3 / 4} /></View>
      <View style={styles.skelCarousel}><SkeletonBlock aspectRatio={3 / 4} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap, paddingHorizontal: space.page },
  rowContent: { paddingHorizontal: space.page, gap: space.gap, alignItems: 'stretch' },
  seeCard: {
    backgroundColor: colors.banner,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
  },
  seeCardText: { color: colors.ink, fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' },
  errorBox: { paddingHorizontal: space.page, paddingVertical: 8, gap: 4 },
  errorTitle: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  error: { color: colors.ink, fontSize: 15 },
  retry: { color: colors.ink, fontSize: 15, textDecorationLine: 'underline' },
  skelCell: { width: '48%' },
  skelCarousel: { width: 180 },
});
