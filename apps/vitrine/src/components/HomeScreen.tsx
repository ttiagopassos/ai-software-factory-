import { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { useVitrine } from '../shell/context';
import { configInstantMs } from '../domain/clock';
import { nowMs } from '../domain/now';
import { compensateScroll, initialHeaderMotion, stepHeaderVisibility } from '../domain/header';
import { selectVisibleModules } from '../layout/select';
import type { HomeLayout } from '../layout/types';
import { copy } from '../copy';
import { colors, space } from '../theme';
import { BannerModule, ModuleSkeleton, ProductModule, ShortcutModule } from './Modules';
import { HeaderBar } from './HeaderBar';
import { Hero, HeroSkeleton } from './Hero';
import { Hit } from './Hit';
import { PromoSkeleton, PromoStrip } from './PromoStrip';

type Props = {
  layout: HomeLayout | null;
  readAtMs: number;
  phase: 'loading' | 'ready' | 'offline-error';
  offline: boolean;
  refreshing: boolean;
  refreshNote: string | null;
  onRefresh: () => void;
  onRetry: () => void;
  holdLoading: boolean;
  forceBroken: boolean;
  initialScrollY: number;
  scrollToken: number;
};

export function HomeScreen(props: Props) {
  const app = useVitrine();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollY = useRef(0);
  const headerMotion = useRef(initialHeaderMotion());
  const promoHeight = useRef(0);
  const [headerMode, setHeaderMode] = useState<'flow' | 'fixed' | 'hidden'>('flow');
  const [promoGone, setPromoGone] = useState(false);

  useEffect(() => {
    if (props.scrollToken > 0) scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [props.scrollToken]);

  useEffect(() => {
    if (props.initialScrollY > 0 && props.phase === 'ready') {
      scrollRef.current?.scrollTo({ y: props.initialScrollY, animated: false });
      scrollY.current = props.initialScrollY;
    }
  }, [props.initialScrollY, props.phase]);

  useEffect(() => {
    if (!props.layout) return undefined;
    props.layout &&
      app.tracker.track(
        { name: 'home_search_impression', area: 'search' },
        'search',
        Date.now(),
      );
    const id = setTimeout(() => {
      app.tracker.track({ name: 'home_search_impression', area: 'search' }, 'search');
    }, 1000);
    return () => clearTimeout(id);
  }, [app.tracker, props.layout]);

  const visible = useMemo(() => {
    if (!props.layout) return [];
    const instant = configInstantMs(props.layout.clockNow, props.readAtMs, nowMs());
    return selectVisibleModules(props.layout, instant, app.appVersion);
  }, [app.appVersion, props.layout, props.readAtMs]);

  useEffect(() => {
    if (!app.omissions.length) return;
    for (const omission of app.omissions) {
      app.tracker.track(
        {
          name: 'home_module_omitted',
          module_id: omission.moduleId,
          type: omission.type,
          reason: 'unknown_type',
        },
        `omit:${omission.moduleId}`,
      );
    }
  }, [app.omissions, app.tracker]);

  if (props.phase === 'offline-error') {
    return (
      <View style={styles.errorScreen} testID="offline-error">
        <HeaderBar onSearch={() => app.push({ name: 'busca' })} />
        <View style={styles.errorBody}>
          <Text style={styles.errorTitle}>{copy.offlineTitle}</Text>
          <Text style={styles.errorText}>{copy.offlineBody}</Text>
          <Hit label={copy.retry} onPress={props.onRetry} testID="retry-home">
            <Text style={styles.retry}>{copy.retry}</Text>
          </Hit>
        </View>
      </View>
    );
  }

  const promo = props.layout?.promo && !promoGone ? props.layout.promo : null;
  const showFlowHeader = headerMode === 'flow';
  const showFixedHeader = headerMode === 'fixed';

  return (
    <View style={styles.fill} testID="home-screen">
        <Text accessibilityLiveRegion="polite" style={styles.srOnly}>
          {props.phase === 'loading' || props.holdLoading ? copy.loadingHome : ''}
          {props.refreshing ? copy.refreshing : ''}
          {props.refreshNote ?? ''}
        </Text>
        <ScrollView
          ref={scrollRef}
          testID="home-scroll"
          scrollEventThrottle={16}
          refreshControl={<RefreshControl refreshing={props.refreshing} onRefresh={props.onRefresh} />}
          onScroll={(event) => {
            const y = event.nativeEvent.contentOffset.y;
            scrollY.current = y;
            app.tracker.markInteraction(Date.now());
            const next = stepHeaderVisibility(headerMotion.current, y, promoHeight.current);
            headerMotion.current = next;
            const mode = y <= promoHeight.current || !next.visible ? (next.visible ? 'flow' : 'hidden') : 'fixed';
            const resolved = y <= promoHeight.current ? 'flow' : next.visible ? 'fixed' : 'hidden';
            setHeaderMode(resolved);
            void mode;
          }}
          contentContainerStyle={styles.content}
        >
          {props.offline ? (
            <Text style={styles.offline} testID="offline-banner" accessibilityRole="alert">
              {copy.offline}
            </Text>
          ) : null}
          {props.refreshNote ? <Text style={styles.refreshNote}>{props.refreshNote}</Text> : null}
          {props.phase === 'loading' && !props.layout ? (
            <>
              <PromoSkeleton />
              <HeaderBar onSearch={() => app.push({ name: 'busca' })} />
              <HeroSkeleton />
              <ModuleSkeleton kind="shortcuts" />
              <ModuleSkeleton kind="grid" />
            </>
          ) : (
            <>
              {promo ? (
                <View onLayout={(event) => { promoHeight.current = event.nativeEvent.layout.height; }}>
                  <PromoStrip
                    text={promo.text}
                    endsAt={promo.endsAt}
                    clockNow={props.layout?.clockNow ?? promo.endsAt}
                    readAtMs={props.readAtMs}
                    onPress={
                      promo.destination.status === 'present' && promo.destination.destination.kind !== 'product'
                        ? () => {
                            app.tracker.markInteraction(Date.now());
                            app.tracker.track({ name: 'home_promo_click', area: 'promo_strip' });
                            const destination = promo.destination.status === 'present' ? promo.destination.destination : null;
                            if (destination && destination.kind !== 'product') {
                              app.push({ name: 'plp', kind: destination.kind, id: destination.id });
                            }
                          }
                        : undefined
                    }
                    onExpire={(height) => {
                      setPromoGone(true);
                      const nextY = compensateScroll(scrollY.current, height);
                      scrollY.current = nextY;
                      scrollRef.current?.scrollTo({ y: nextY, animated: false });
                    }}
                  />
                </View>
              ) : null}
              <View
                accessibilityElementsHidden={!showFlowHeader}
                importantForAccessibility={showFlowHeader ? 'auto' : 'no-hide-descendants'}
                style={{ opacity: showFlowHeader ? 1 : 0 }}
              >
                <HeaderBar onSearch={() => app.push({ name: 'busca' })} />
              </View>
              {props.holdLoading || !props.layout ? (
                <>
                  <HeroSkeleton />
                  {visible.map((module) => (
                    <ModuleSkeleton
                      key={module.moduleId}
                      kind={
                        module.type === 'editorial_banner'
                          ? 'banner'
                          : module.type === 'category_shortcuts'
                            ? 'shortcuts'
                            : module.type === 'product_grid' && module.layoutInput === 'carousel'
                              ? 'carousel'
                              : 'grid'
                      }
                    />
                  ))}
                </>
              ) : (
                <>
                  <Hero
                    forceBroken={props.forceBroken}
                    slides={props.layout.hero.map((slide, index) => {
                      const destination =
                        slide.destination.status === 'present' ? slide.destination.destination : null;
                      const plpTarget =
                        destination && destination.kind !== 'product'
                          ? { kind: destination.kind, id: destination.id }
                          : null;
                      return {
                        id: slide.id,
                        imageKey: slide.imageKey,
                        alt: slide.alt,
                        onPress: plpTarget
                          ? () => {
                              app.tracker.markInteraction(Date.now());
                              app.tracker.track({
                                name: 'home_hero_click',
                                area: 'hero',
                                slide_id: slide.id,
                                slide_position: index + 1,
                              });
                              app.push({ name: 'plp', kind: plpTarget.kind, id: plpTarget.id });
                            }
                          : undefined,
                      };
                    })}
                    onImpression={(index) => {
                      const slide = props.layout?.hero[index];
                      if (!slide) return;
                      app.tracker.track(
                        {
                          name: 'home_hero_impression',
                          area: 'hero',
                          slide_id: slide.id,
                          slide_position: index + 1,
                        },
                        `hero:${slide.id}`,
                      );
                    }}
                  />
                  {visible.map((module) => {
                    const position = visible.findIndex((item) => item.moduleId === module.moduleId) + 1;
                    const shared = {
                      catalog: app.catalog,
                      tracker: app.tracker,
                      position,
                      forceBroken: props.forceBroken,
                      favorites: app.favorites,
                      onToggleFavorite: app.toggleFavorite,
                      holdLoading: false,
                      open: (kind: 'category' | 'collection' | 'product', id: string) => {
                        if (kind === 'product') app.push({ name: 'pdp', productId: id });
                        else app.push({ name: 'plp', kind, id });
                      },
                    };
                    if (module.type === 'product_grid') return <ProductModule key={module.moduleId} module={module} {...shared} />;
                    if (module.type === 'category_shortcuts') {
                      return <ShortcutModule key={module.moduleId} module={module} {...shared} />;
                    }
                    return <BannerModule key={module.moduleId} module={module} {...shared} />;
                  })}
                </>
              )}
            </>
          )}
        </ScrollView>
        {showFixedHeader ? (
          <HeaderBar overlay onSearch={() => app.push({ name: 'busca' })} />
        ) : null}
      </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space.page, paddingBottom: 24 },
  offline: {
    backgroundColor: colors.notice,
    color: colors.text,
    borderWidth: 1,
    borderColor: '#C8BBA4',
    padding: 12,
    marginHorizontal: -space.page,
  },
  refreshNote: { color: colors.text, paddingVertical: 8 },
  errorScreen: { flex: 1, backgroundColor: colors.background },
  errorBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.page },
  errorTitle: { color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  errorText: { color: colors.text, fontSize: 16, textAlign: 'center', marginTop: 8 },
  retry: { color: colors.text, fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
