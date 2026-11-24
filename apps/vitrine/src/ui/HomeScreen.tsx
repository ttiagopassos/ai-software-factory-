import { useEffect, useRef, useState } from 'react';
import { useScrollerRef } from './scroller';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { resolveDestination } from '../catalog/resolve-destination';
import type { CatalogAdapter } from '../catalog/types';
import type { ClockAnchor } from '../domain/clock';
import { copy } from '../domain/copy';
import { reduceHeader, type HeaderMode } from '../domain/header-mode';
import { visibleFraction } from '../domain/visibility';
import { selectModules } from '../layout/select';
import type { HeroSlide, LayoutDocument } from '../layout/types';
import type { AnalyticsLog } from '../tracking/events';
import { AppHeader } from './AppHeader';
import { CategoryShortcuts } from './CategoryShortcuts';
import { EditorialBanner } from './EditorialBanner';
import { HeroCarousel } from './HeroCarousel';
import { ProductModule } from './ProductModule';
import { PromoStrip } from './PromoStrip';
import { ScreenFrame } from './ScreenFrame';
import { SkeletonBlock } from './SkeletonBlock';
import { StatusNote } from './StatusNote';
import { colors, focusRing, hit, space } from './theme';
import { useImpression } from './use-impression';

export type HomeModel =
  | { status: 'loading' }
  | { status: 'offline-error'; onRetry: () => void }
  | {
      status: 'ready';
      document: LayoutDocument;
      anchor: ClockAnchor;
      offline: boolean;
      refreshing: boolean;
      refreshNotice: boolean;
      onRefresh: () => void;
    };

type Props = {
  model: HomeModel;
  adapter: CatalogAdapter;
  appVersion: string;
  visitId: string;
  log: AnalyticsLog;
  favorited: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  bagCount: number;
  forceBroken?: boolean;
  forceModuleError?: boolean;
  onOpenProduct: (id: string) => void;
  onOpenListing: (kind: 'category' | 'collection', id: string) => void;
  onOpenSearch: () => void;
  onHome: () => void;
  onSoon: () => void;
  initialScrollY: number;
  carouselOffsets: Record<string, number>;
  onPlace: (scrollY: number, carousels: Record<string, number>) => void;
  toast?: string | null;
};

export function HomeScreen(props: Props) {
  const { height } = useWindowDimensions();
  const [headerMode, setHeaderMode] = useState<HeaderMode>('flow');
  const [promoGone, setPromoGone] = useState(false);
  const [scrollY, setScrollY] = useState(props.initialScrollY);
  const scrollRef = useScrollerRef();
  const lastY = useRef(props.initialScrollY);
  const carousels = useRef(props.carouselOffsets);
  const headerHeight = useRef(56);
  const promoHeight = useRef(0);
  const loggedKey = useRef('');

  useEffect(() => {
    if (props.initialScrollY > 0) scrollRef.current?.scrollTo({ y: props.initialScrollY, animated: false });
  }, [props.initialScrollY, scrollRef]);

  const ready = props.model.status === 'ready' ? props.model : null;
  const shown = ready
    ? selectModules(ready.document.modules, {
        nowMs: ready.anchor.serverNowMs,
        appVersion: props.appVersion,
      })
    : null;

  useEffect(() => {
    if (!ready || !shown) return;
    const key = `${props.visitId}:${ready.document.layoutVersion}`;
    if (loggedKey.current === key) return;
    loggedKey.current = key;
    for (const item of shown.omitted) {
      if (item.reason !== 'unknown_type') continue;
      props.log.track('home_module_omitted', {
        module_id: item.module.moduleId,
        type: item.module.type,
        reason: 'unknown_type',
      });
    }
  }, [props.log, props.visitId, ready, shown]);

  const promo = ready && ready.document.promo && !promoGone ? ready.document.promo : null;
  const searchVisible = headerMode !== 'hidden';

  return (
    <ScreenFrame bagCount={props.bagCount} onHome={props.onHome} onSoon={props.onSoon} toast={props.toast}>
      {ready?.offline ? <StatusNote text={copy.offline} live /> : null}
      {ready?.refreshing ? (
        <Text accessibilityLiveRegion="polite" style={styles.live}>
          {copy.updating}
        </Text>
      ) : null}
      {ready?.refreshNotice ? <StatusNote text={copy.updateFailed} live /> : null}
      {headerMode === 'overlay' ? (
        <View style={styles.overlay}>
          <AppHeader onSearch={() => openSearch(props)} />
        </View>
      ) : null}
      <ScrollView
        ref={(node) => {
          scrollRef.current = node;
        }}
        testID="home-scroll"
        refreshControl={
          ready ? (
            <RefreshControl refreshing={ready.refreshing} onRefresh={ready.onRefresh} tintColor={colors.ink} />
          ) : undefined
        }
        onScroll={(event) => {
          const y = event.nativeEvent.contentOffset.y;
          const dy = y - lastY.current;
          lastY.current = y;
          setScrollY(y);
          setHeaderMode((mode) => reduceHeader(mode, y, dy));
          props.onPlace(y, carousels.current);
        }}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
      >
        {props.model.status === 'loading' ? <LoadingHome onSearch={() => openSearch(props)} /> : null}
        {props.model.status === 'offline-error' ? (
          <OfflineError onSearch={() => openSearch(props)} onRetry={props.model.onRetry} />
        ) : null}
        {ready && shown ? (
          <ReadyHome
            {...props}
            ready={ready}
            shown={shown.shown}
            promo={promo}
            headerMode={headerMode}
            searchVisible={searchVisible}
            viewportHeight={height}
            scrollY={scrollY}
            onPromoExpire={() => {
              setPromoGone(true);
              if (lastY.current > 0) {
                const next = Math.max(0, lastY.current - promoHeight.current);
                scrollRef.current?.scrollTo({ y: next, animated: false });
              }
            }}
            onPromoLayout={(value) => {
              promoHeight.current = value;
            }}
            onHeaderLayout={(value) => {
              headerHeight.current = value;
            }}
            onCarousel={(id, value) => {
              carousels.current = { ...carousels.current, [id]: value };
              props.onPlace(lastY.current, carousels.current);
            }}
          />
        ) : null}
      </ScrollView>
      <SearchImpression visitId={props.visitId} visible={searchVisible && props.model.status === 'ready'} log={props.log} />
    </ScreenFrame>
  );
}

function openSearch(props: Props) {
  props.log.track('home_search_click', { area: 'search' });
  props.onOpenSearch();
}

function SearchImpression({ visitId, visible, log }: { visitId: string; visible: boolean; log: AnalyticsLog }) {
  useImpression(`${visitId}:search`, visible, () => log.track('home_search_impression', { area: 'search' }));
  return null;
}

function LoadingHome({ onSearch }: { onSearch: () => void }) {
  return (
    <View accessibilityLabel={copy.loadingHome}>
      <SkeletonBlock height={44} label={copy.loadingBlock} />
      <AppHeader onSearch={onSearch} />
      <SkeletonBlock aspectRatio={4 / 5} />
      <View style={styles.skelRow}>
        <View style={styles.skelShortcut}><SkeletonBlock aspectRatio={1} /></View>
        <View style={styles.skelShortcut}><SkeletonBlock aspectRatio={1} /></View>
        <View style={styles.skelShortcut}><SkeletonBlock aspectRatio={1} /></View>
      </View>
    </View>
  );
}

function OfflineError({ onSearch, onRetry }: { onSearch: () => void; onRetry: () => void }) {
  return (
    <View>
      <AppHeader onSearch={onSearch} />
      <View style={styles.error}>
        <Text style={styles.errorTitle}>{copy.offlineTitle}</Text>
        <Text style={styles.errorBody}>{copy.offlineBody}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.retry} onPress={onRetry} style={({ focused }) => [hit, focusRing(focused)]}>
          <Text style={styles.retry}>{copy.retry}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ReadyHome(
  props: Props & {
    ready: Extract<HomeModel, { status: 'ready' }>;
    shown: ReturnType<typeof selectModules>['shown'];
    promo: LayoutDocument['promo'];
    headerMode: HeaderMode;
    searchVisible: boolean;
    viewportHeight: number;
    scrollY: number;
    onPromoExpire: () => void;
    onPromoLayout: (height: number) => void;
    onHeaderLayout: (height: number) => void;
    onCarousel: (id: string, value: number) => void;
  },
) {
  const topInset = props.headerMode === 'overlay' ? 56 : 0;
  const bottomInset = 64;
  const [heroBox, setHeroBox] = useState({ y: 0, height: 0 });
  const [heroIndex, setHeroIndex] = useState(0);
  const heroFraction = visibleFraction({
    itemStart: heroBox.y - props.scrollY,
    itemSize: heroBox.height,
    viewStart: topInset,
    viewEnd: props.viewportHeight - bottomInset,
  });
  const slide = props.ready.document.slides[heroIndex];
  useImpression(
    `${props.visitId}:hero:${slide?.slideId ?? 'none'}`,
    Boolean(slide) && heroFraction >= 0.5,
    () => {
      if (!slide) return;
      props.log.track('home_hero_impression', { area: 'hero', slide_id: slide.slideId, slide_position: heroIndex + 1 });
    },
  );

  function openSlide(item: HeroSlide, index: number) {
    const resolved = resolveDestination(item.destination, props.adapter);
    if (resolved.kind !== 'listing') return;
    props.log.track('home_hero_click', { area: 'hero', slide_id: item.slideId, slide_position: index + 1 });
    props.onOpenListing(resolved.listing, resolved.id);
  }

  return (
    <View testID="home-ready">
      {props.promo ? (
        <View onLayout={(event) => props.onPromoLayout(event.nativeEvent.layout.height)}>
          <PromoBlock {...props} promo={props.promo} />
        </View>
      ) : null}
      {props.headerMode === 'flow' ? (
        <View onLayout={(event) => props.onHeaderLayout(event.nativeEvent.layout.height)}>
          <AppHeader onSearch={() => openSearch(props)} />
        </View>
      ) : null}
      <View onLayout={(event) => setHeroBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
        <HeroCarousel
          slides={props.ready.document.slides}
          forceBroken={props.forceBroken}
          canOpen={(item) => resolveDestination(item.destination, props.adapter).kind === 'listing'}
          onOpen={(item, index) => {
            setHeroIndex(index);
            openSlide(item, index);
          }}
        />
      </View>
      {props.shown.map((entry) => {
        const module = entry.module;
        if (module.type === 'category_shortcuts') {
          return (
            <CategoryShortcuts
              key={module.moduleId}
              module={module}
              adapter={props.adapter}
              visitId={props.visitId}
              forceBroken={props.forceBroken}
              viewportHeight={props.viewportHeight}
              scrollY={props.scrollY}
              topInset={topInset}
              bottomInset={bottomInset}
              initialOffset={props.carouselOffsets[module.moduleId] ?? 0}
              onOffset={(value) => props.onCarousel(module.moduleId, value)}
              onImpression={() =>
                props.log.track('home_module_impression', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                })
              }
              onOpen={(item, index) => {
                const resolved = resolveDestination(item.destination, props.adapter);
                if (resolved.kind !== 'listing') return;
                props.log.track('home_module_click', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                  item_position: index + 1,
                });
                props.onOpenListing(resolved.listing, resolved.id);
              }}
              onInvalid={(raw) =>
                props.log.track('home_destination_error', {
                  module_id: module.moduleId,
                  destination: raw,
                  reason: 'invalid_destination',
                })
              }
            />
          );
        }
        if (module.type === 'product_grid') {
          return (
            <ProductModule
              key={module.moduleId}
              module={module}
              position={entry.position}
              adapter={props.adapter}
              visitId={props.visitId}
              favorited={props.favorited}
              onToggleFavorite={props.onToggleFavorite}
              forceBroken={props.forceBroken}
              forceError={
                props.forceModuleError === true &&
                module.moduleId === props.shown.find((item) => item.module.type === 'product_grid')?.module.moduleId
              }
              viewportHeight={props.viewportHeight}
              scrollY={props.scrollY}
              topInset={topInset}
              bottomInset={bottomInset}
              initialOffset={props.carouselOffsets[module.moduleId] ?? 0}
              onOffset={(value) => props.onCarousel(module.moduleId, value)}
              onOpenProduct={(id, itemPosition) => {
                props.log.track('home_module_click', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                  item_position: itemPosition,
                  product_id: id,
                  layout: module.layout === 'carousel' ? 'carousel' : 'grid',
                });
                props.onOpenProduct(id);
              }}
              onOpenListing={(kind, id) => {
                props.log.track('home_module_click', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                  layout: module.layout === 'carousel' ? 'carousel' : 'grid',
                });
                props.onOpenListing(kind, id);
              }}
              onWarning={(received) =>
                props.log.track('home_config_warning', {
                  module_id: module.moduleId,
                  field: 'layout',
                  received,
                  used: 'grid',
                })
              }
              onInvalid={(raw) =>
                props.log.track('home_destination_error', {
                  module_id: module.moduleId,
                  destination: raw,
                  reason: 'invalid_destination',
                })
              }
              onImpression={(layout) =>
                props.log.track('home_module_impression', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                  layout,
                })
              }
              onItemImpression={(productId, itemPosition, layout) =>
                props.log.track('home_item_impression', {
                  module_id: module.moduleId,
                  layout,
                  item_position: itemPosition,
                  product_id: productId,
                })
              }
            />
          );
        }
        if (module.type === 'editorial_banner') {
          return (
            <EditorialBanner
              key={module.moduleId}
              module={module}
              adapter={props.adapter}
              visitId={props.visitId}
              forceBroken={props.forceBroken}
              viewportHeight={props.viewportHeight}
              scrollY={props.scrollY}
              topInset={topInset}
              bottomInset={bottomInset}
              onImpression={() =>
                props.log.track('home_module_impression', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                })
              }
              onOpen={() => {
                const resolved = resolveDestination(module.destination, props.adapter);
                if (resolved.kind !== 'listing') return;
                props.log.track('home_module_click', {
                  module_id: module.moduleId,
                  type: module.type,
                  position: entry.position,
                });
                props.onOpenListing(resolved.listing, resolved.id);
              }}
              onInvalid={(raw) =>
                props.log.track('home_destination_error', {
                  module_id: module.moduleId,
                  destination: raw,
                  reason: 'invalid_destination',
                })
              }
            />
          );
        }
        return null;
      })}
    </View>
  );
}

function PromoBlock(props: Props & { promo: NonNullable<LayoutDocument['promo']>; onPromoExpire: () => void }) {
  const [box, setBox] = useState({ y: 0, height: 0 });
  const fraction = visibleFraction({
    itemStart: box.y,
    itemSize: box.height,
    viewStart: 0,
    viewEnd: box.height || 1,
  });
  useImpression(`${props.visitId}:promo`, fraction >= 0.5, () => props.log.track('home_promo_impression', { area: 'promo_strip' }));
  const resolved = resolveDestination(props.promo.destination, props.adapter);
  const ready = props.model.status === 'ready' ? props.model : null;
  if (!ready) return null;
  return (
    <View onLayout={(event) => setBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}>
      <PromoStrip
        text={props.promo.text}
        endsAt={props.promo.endsAt}
        anchor={ready.anchor}
        onExpire={props.onPromoExpire}
        onPress={
          resolved.kind === 'listing'
            ? () => {
                props.log.track('home_promo_click', { area: 'promo_strip' });
                props.onOpenListing(resolved.listing, resolved.id);
              }
            : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: colors.background,
  },
  live: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
  error: { padding: space.page, gap: 8, alignItems: 'flex-start' },
  errorTitle: { color: colors.ink, fontSize: 22, fontWeight: '700' },
  errorBody: { color: colors.ink, fontSize: 16 },
  retry: { color: colors.ink, fontSize: 16, textDecorationLine: 'underline' },
  skelRow: { flexDirection: 'row', gap: 12, padding: 16 },
  skelShortcut: { width: 88 },
});
