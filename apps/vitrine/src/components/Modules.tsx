import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { destinationTitle } from '../catalog/destination';
import type { CatalogPort, CatalogProduct } from '../catalog/types';
import { sellable } from '../catalog/sample';
import { copy } from '../copy';
import { gridCardWidth, productCardWidth, shortcutWidth } from '../domain/geometry';
import { resolveProductLayout, CAROUSEL_LIMIT, GRID_LIMIT, type CategoryShortcutsModule, type EditorialBannerModule, type ProductGridModule, type ResolvedLayout } from '../layout/types';
import { resolveIllustration } from '../illustrations/palettes';
import type { Tracker } from '../tracking/tracker';
import { colors, ratios, space } from '../theme';
import { Hit } from './Hit';
import { Illustration } from './Illustration';
import { PeekCarousel, type CarouselHandle } from './PeekCarousel';
import { ProductCard } from './ProductCard';

type Open = (kind: 'category' | 'collection' | 'product', id: string) => void;

type Shared = {
  catalog: CatalogPort;
  tracker: Tracker;
  position: number;
  forceBroken: boolean;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  open: Open;
  holdLoading: boolean;
};

export function ModuleSkeleton({ kind }: { kind: 'grid' | 'carousel' | 'shortcuts' | 'banner' }) {
  if (kind === 'banner') return <View style={styles.bannerSkeleton} accessibilityLabel={copy.loading} />;
  if (kind === 'shortcuts') {
    return (
      <View style={styles.row} accessibilityLabel={copy.loading}>
        {[0, 1, 2].map((item) => (
          <View key={item} style={styles.shortcutSkeleton} />
        ))}
      </View>
    );
  }
  return (
    <View style={styles.row} accessibilityLabel={copy.loading}>
      {[0, 1].map((item) => (
        <View key={item} style={styles.cardSkeleton} />
      ))}
    </View>
  );
}

export function ProductModule(props: Shared & { module: ProductGridModule }) {
  const { module, catalog, tracker, position, forceBroken, favorites, onToggleFavorite, open, holdLoading } = props;
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading');
  const [products, setProducts] = useState<(CatalogProduct & { priceCents: number })[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [width, setWidth] = useState(0);
  const [overflow, setOverflow] = useState(false);
  const [edges, setEdges] = useState({ previous: false, next: true });
  const carouselRef = useRef<CarouselHandle>(null);
  const resolved = resolveProductLayout(module.layoutInput);

  useEffect(() => {
    if (!resolved.warning) return;
    tracker.track(
      {
        name: 'home_config_warning',
        module_id: module.moduleId,
        field: 'layout',
        received: resolved.warning,
        used: 'grid',
      },
      `warn:${module.moduleId}`,
    );
  }, [module.moduleId, resolved.warning, tracker]);

  useEffect(() => {
    if (holdLoading) return undefined;
    let alive = true;
    const run = async () => {
      if (!module.source) {
        if (alive) setStatus('empty');
        return;
      }
      try {
        const list =
          module.source.kind === 'collection'
            ? await catalog.listByCollection(module.source.id)
            : await catalog.listByCategory(module.source.id);
        if (!alive) return;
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
  }, [attempt, catalog, holdLoading, module.source]);

  if (holdLoading || status === 'loading') {
    return <ModuleSkeleton kind={resolved.layout === 'carousel' ? 'carousel' : 'grid'} />;
  }
  if (status === 'empty') return null;
  if (status === 'error') {
    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>{copy.moduleError}</Text>
        <Hit label={copy.retry} onPress={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>
          <Text style={styles.retry}>{copy.retry}</Text>
        </Hit>
      </View>
    );
  }

  const limit = resolved.layout === 'carousel' ? CAROUSEL_LIMIT : GRID_LIMIT;
  const visible = products.slice(0, limit);
  const presentation: 'grid' | 'carousel' | 'single' =
    resolved.layout === 'carousel' && visible.length > 1
      ? 'carousel'
      : resolved.layout === 'carousel'
        ? 'single'
        : 'grid';
  const seeAll = module.seeAll.status === 'present' ? module.seeAll.destination : null;

  const trackClick = (itemPosition?: number, productId?: string) => {
    tracker.markInteraction(Date.now());
    tracker.track({
      name: 'home_module_click',
      module_id: module.moduleId,
      type: module.type,
      position,
      layout: resolved.layout,
      item_position: itemPosition,
      product_id: productId,
    });
  };

  return (
    <View testID={`module-${module.moduleId}`} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <TitleRow
        title={module.title}
        seeAll={seeAll}
        onSeeAll={
          seeAll
            ? () => {
                trackClick();
                open(seeAll.kind === 'category' ? 'category' : 'collection', seeAll.id);
              }
            : undefined
        }
        showArrows={presentation === 'carousel' && overflow}
        canPrevious={edges.previous}
        canNext={edges.next}
        onPrevious={() => carouselRef.current?.scrollBy(-1)}
        onNext={() => carouselRef.current?.scrollBy(1)}
      />
      {presentation === 'carousel' && width > 0 ? (
        <PeekCarousel
          ref={carouselRef}
          testID={`carousel-${module.moduleId}`}
          items={carouselItems(visible, module.showSeeAllCard && seeAll != null)}
          itemWidth={productCardWidth(width)}
          onOverflow={(nextOverflow, nextEdges) => {
            setOverflow(nextOverflow);
            setEdges(nextEdges);
          }}
          renderItem={(item, index) =>
            item.kind === 'see-all' && seeAll ? (
              <Hit
                label={copy.seeAll}
                onPress={() => {
                  trackClick();
                  open(seeAll.kind === 'category' ? 'category' : 'collection', seeAll.id);
                }}
                style={[styles.seeAllCard, { height: productCardWidth(width) / ratios.card }]}
              >
                <Text style={styles.retry}>{copy.seeAll}</Text>
              </Hit>
            ) : item.kind === 'product' ? (
              <ProductCard
                product={item.product}
                width={productCardWidth(width)}
                favorited={favorites.has(item.product.id)}
                forceBroken={forceBroken}
                position={index + 1}
                total={visible.length}
                onToggleFavorite={() => onToggleFavorite(item.product.id)}
                onPress={() => {
                  trackClick(index + 1, item.product.id);
                  open('product', item.product.id);
                }}
              />
            ) : null
          }
        />
      ) : (
        <View style={styles.grid}>
          {(presentation === 'single' ? visible.slice(0, 1) : visible).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              width={presentation === 'single' ? gridCardWidth(width) : gridCardWidth(width)}
              favorited={favorites.has(product.id)}
              forceBroken={forceBroken}
              onToggleFavorite={() => onToggleFavorite(product.id)}
              onPress={() => {
                trackClick(undefined, product.id);
                open('product', product.id);
              }}
            />
          ))}
        </View>
      )}
      <Impression
        tracker={tracker}
        layout={resolved.layout}
        moduleId={module.moduleId}
        position={position}
        products={presentation === 'carousel' ? visible : []}
      />
    </View>
  );
}

function carouselItems(
  products: (CatalogProduct & { priceCents: number })[],
  withSeeAll: boolean,
): ({ kind: 'product'; product: CatalogProduct & { priceCents: number } } | { kind: 'see-all' })[] {
  const items: ({ kind: 'product'; product: CatalogProduct & { priceCents: number } } | { kind: 'see-all' })[] =
    products.map((product) => ({ kind: 'product', product }));
  if (withSeeAll) items.push({ kind: 'see-all' });
  return items;
}

function Impression({
  tracker,
  layout,
  moduleId,
  position,
  products,
}: {
  tracker: Tracker;
  layout: ResolvedLayout;
  moduleId: string;
  position: number;
  products: (CatalogProduct & { priceCents: number })[];
}) {
  useEffect(() => {
    const id = setTimeout(() => {
      tracker.track(
        { name: 'home_module_impression', module_id: moduleId, type: 'product_grid', position, layout },
        `module:${moduleId}`,
      );
      if (layout === 'carousel') {
        products.forEach((product, index) => {
          tracker.track(
            {
              name: 'home_item_impression',
              module_id: moduleId,
              layout,
              item_position: index + 1,
              product_id: product.id,
            },
            `item:${moduleId}:${product.id}`,
          );
        });
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [layout, moduleId, position, products, tracker]);
  return null;
}

export function ShortcutModule(props: Shared & { module: CategoryShortcutsModule }) {
  const { module, catalog, tracker, position, forceBroken, open } = props;
  const [width, setWidth] = useState(0);
  const [edges, setEdges] = useState({ previous: false, next: true });
  const [overflow, setOverflow] = useState(false);
  const carouselRef = useRef<CarouselHandle>(null);
  const [hidden, setHidden] = useState(module.items.length === 0);
  useEffect(() => {
    const id = setTimeout(() => {
      if (module.items.length === 0) return;
      tracker.track(
        { name: 'home_module_impression', module_id: module.moduleId, type: module.type, position },
        `module:${module.moduleId}`,
      );
    }, 1000);
    return () => clearTimeout(id);
  }, [module, position, tracker]);
  if (hidden || module.items.length === 0) return null;
  return (
    <View testID={`module-${module.moduleId}`} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <TitleRow
        title={module.title}
        showArrows={overflow}
        canPrevious={edges.previous}
        canNext={edges.next}
        onPrevious={() => carouselRef.current?.scrollBy(-1)}
        onNext={() => carouselRef.current?.scrollBy(1)}
      />
      {width > 0 ? (
        <PeekCarousel
          ref={carouselRef}
          items={module.items}
          itemWidth={shortcutWidth(width)}
          onOverflow={(nextOverflow, nextEdges) => {
            setOverflow(nextOverflow);
            setEdges(nextEdges);
          }}
          renderItem={(item, index) => (
            <ShortcutItemView
              item={item}
              width={shortcutWidth(width)}
              forceBroken={forceBroken}
              catalog={catalog}
              onInvalid={() =>
                tracker.track(
                  {
                    name: 'home_destination_error',
                    module_id: module.moduleId,
                    reference: item.destination.status === 'invalid' ? item.destination.reference : 'missing',
                    reason: 'invalid_destination',
                  },
                  `dest:${module.moduleId}:${item.itemId}`,
                )
              }
              onEmpty={() => setHidden(true)}
              onPress={
                item.destination.status === 'present'
                  ? () => {
                      tracker.markInteraction(Date.now());
                      tracker.track({
                        name: 'home_module_click',
                        module_id: module.moduleId,
                        type: module.type,
                        position,
                        item_position: index + 1,
                      });
                      const destination = item.destination.status === 'present' ? item.destination.destination : null;
                      if (destination && destination.kind !== 'product') open(destination.kind, destination.id);
                    }
                  : undefined
              }
            />
          )}
        />
      ) : null}
    </View>
  );
}

function ShortcutItemView({
  item,
  width,
  forceBroken,
  onPress,
  catalog,
  onInvalid,
  onEmpty,
}: {
  item: CategoryShortcutsModule['items'][number];
  width: number;
  forceBroken?: boolean;
  onPress?: () => void;
  catalog: CatalogPort;
  onInvalid: () => void;
  onEmpty: () => void;
}) {
  const [enabled, setEnabled] = useState(item.destination.status === 'present');
  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (item.destination.status === 'invalid') {
        onInvalid();
        if (alive) setEnabled(false);
        return;
      }
      if (item.destination.status !== 'present') {
        if (alive) setEnabled(false);
        return;
      }
      const title = await destinationTitle(item.destination.destination, catalog);
      if (!alive) return;
      if (!title) {
        onInvalid();
        setEnabled(false);
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [catalog, item.destination, onInvalid]);
  useEffect(() => {
    if (!item.label) onEmpty();
  }, [item.label, onEmpty]);
  const image = (
    <Illustration imageKey={item.imageKey} ratio={1} forceBroken={forceBroken} />
  );
  return (
    <View style={{ width }}>
      {enabled && onPress ? (
        <Hit label={item.label} onPress={onPress} style={styles.shortcut}>
          {image}
          <Text numberOfLines={1} style={styles.shortcutLabel}>
            {item.label}
          </Text>
        </Hit>
      ) : (
        <View accessible accessibilityLabel={item.label} style={styles.shortcut}>
          {image}
          <Text numberOfLines={1} style={styles.shortcutLabel}>
            {item.label}
          </Text>
        </View>
      )}
    </View>
  );
}

export function BannerModule(props: Shared & { module: EditorialBannerModule }) {
  const { module, catalog, tracker, position, forceBroken, open } = props;
  const imageOk = !forceBroken && resolveIllustration(module.imageKey) != null;
  const [destOk, setDestOk] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (module.destination.status === 'invalid') {
        tracker.track(
          {
            name: 'home_destination_error',
            module_id: module.moduleId,
            reference: module.destination.reference,
            reason: 'invalid_destination',
          },
          `dest:${module.moduleId}`,
        );
        if (alive) setDestOk(false);
        return;
      }
      if (module.destination.status !== 'present') {
        if (alive) setDestOk(false);
        return;
      }
      const title = await destinationTitle(module.destination.destination, catalog);
      if (alive) setDestOk(Boolean(title));
      if (!title) {
        tracker.track(
          {
            name: 'home_destination_error',
            module_id: module.moduleId,
            reference: `${module.destination.destination.kind}:${module.destination.destination.id}`,
            reason: 'invalid_destination',
          },
          `dest:${module.moduleId}`,
        );
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [catalog, module.destination, module.moduleId, tracker]);

  useEffect(() => {
    if (!imageOk && destOk !== true) return undefined;
    const id = setTimeout(() => {
      tracker.track(
        { name: 'home_module_impression', module_id: module.moduleId, type: module.type, position },
        `module:${module.moduleId}`,
      );
    }, 1000);
    return () => clearTimeout(id);
  }, [destOk, imageOk, module.moduleId, module.type, position, tracker]);

  if (!imageOk && destOk !== true) return null;
  const openDestination = () => {
    if (module.destination.status !== 'present' || !destOk) return;
    tracker.markInteraction(Date.now());
    tracker.track({
      name: 'home_module_click',
      module_id: module.moduleId,
      type: module.type,
      position,
    });
    const destination = module.destination.destination;
    if (destination.kind !== 'product') open(destination.kind, destination.id);
  };
  const image = <Illustration imageKey={module.imageKey} ratio={16 / 9} forceBroken={forceBroken || !imageOk} />;
  return (
    <View testID={`module-${module.moduleId}`}>
      {module.title ? <Text style={styles.title}>{module.title}</Text> : null}
      {destOk ? (
        <Hit label={module.alt || module.title || copy.seeAll} onPress={openDestination} style={styles.banner}>
          {image}
        </Hit>
      ) : (
        <View accessible accessibilityLabel={module.alt}>
          {image}
        </View>
      )}
    </View>
  );
}

function TitleRow({
  title,
  seeAll,
  onSeeAll,
  showArrows,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
}: {
  title?: string;
  seeAll?: { kind: string; id: string } | null;
  onSeeAll?: () => void;
  showArrows?: boolean;
  canPrevious?: boolean;
  canNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  if (!title && !onSeeAll && !showArrows) return null;
  return (
    <View style={styles.titleRow}>
      {title ? <Text style={styles.title}>{title}</Text> : <View style={styles.flex} />}
      {showArrows ? (
        <Hit label={copy.previous} onPress={canPrevious ? onPrevious : undefined} disabled={!canPrevious}>
          <Text style={[styles.link, !canPrevious && styles.disabled]}>{copy.previous}</Text>
        </Hit>
      ) : null}
      {showArrows ? (
        <Hit label={copy.next} onPress={canNext ? onNext : undefined} disabled={!canNext}>
          <Text style={[styles.link, !canNext && styles.disabled]}>{copy.next}</Text>
        </Hit>
      ) : null}
      {seeAll && onSeeAll ? (
        <Hit label={copy.seeAll} onPress={onSeeAll}>
          <Text style={styles.link}>{copy.seeAll}</Text>
        </Hit>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: space.section, gap: 8 },
  title: { flexGrow: 1, color: colors.text, fontSize: 18, fontWeight: '700', paddingVertical: 8 },
  link: { color: colors.text, fontSize: 14, textDecorationLine: 'underline' },
  disabled: { color: colors.textSecondary },
  flex: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.gap },
  row: { flexDirection: 'row', gap: space.gap },
  cardSkeleton: { flex: 1, aspectRatio: 3 / 4, backgroundColor: colors.skeleton },
  shortcutSkeleton: { width: 88, height: 88, backgroundColor: colors.skeleton },
  bannerSkeleton: { aspectRatio: 16 / 9, backgroundColor: colors.skeleton, marginTop: space.section },
  errorBox: { marginTop: space.section, padding: space.page, backgroundColor: colors.notice },
  errorText: { color: colors.text, fontSize: 15 },
  retry: { color: colors.text, fontSize: 15, fontWeight: '700', textDecorationLine: 'underline' },
  shortcut: { alignItems: 'stretch' },
  shortcutLabel: { color: colors.text, fontSize: 13, marginTop: 6, textAlign: 'center' },
  banner: { alignItems: 'stretch' },
  seeAllCard: { backgroundColor: colors.notice, alignItems: 'center', justifyContent: 'center' },
});
