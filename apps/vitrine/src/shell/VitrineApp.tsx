import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

import { createSampleCatalog } from '../catalog/sample';
import type { CatalogPort } from '../catalog/types';
import { HomeScreen } from '../components/HomeScreen';
import { PdpScreen } from '../components/PdpScreen';
import { PlpScreen } from '../components/PlpScreen';
import { SoonScreen } from '../components/SoonScreen';
import { TabBar } from '../components/TabBar';
import { copy } from '../copy';
import type { HomeLayout, Omission } from '../layout/types';
import { initialRoute, type Route, type Scene } from '../preview/scene';
import { readBag, readFavorites, readLayoutCache, writeBag, writeFavorites, writeLayoutCache } from '../storage';
import { colors } from '../theme';
import { Tracker } from '../tracking/tracker';
import { APP_VERSION, foregroundShouldFetch, loadSceneLayout } from './layout-client';
import { VitrineContext } from './context';

type Props = { scene: Scene };

function catalogFor(scene: Scene): CatalogPort {
  if (scene === 'carregando') {
    const base = createSampleCatalog();
    return {
      ...base,
      listByCollection: () => new Promise(() => undefined),
      listByCategory: () => new Promise(() => undefined),
    };
  }
  if (scene === 'modulo-erro') return createSampleCatalog({ failIds: ['linho-verao'] });
  return createSampleCatalog();
}

export function VitrineApp({ scene }: Props) {
  const catalog = useMemo(() => catalogFor(scene), [scene]);
  const [tracker] = useState(() => new Tracker(0));
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [bagCount, setBagCount] = useState(0);
  const [stack, setStack] = useState<Route[]>([initialRoute(scene)]);
  const [soon, setSoon] = useState(false);
  const [layout, setLayout] = useState<HomeLayout | null>(null);
  const [omissions, setOmissions] = useState<Omission[]>([]);
  const [readAtMs, setReadAtMs] = useState(() => Date.now());
  const [phase, setPhase] = useState<'loading' | 'ready' | 'offline-error'>('loading');
  const [offline, setOffline] = useState(scene === 'offline');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [scrollToken, setScrollToken] = useState(0);

  useEffect(() => {
    void readFavorites().then((ids) => setFavorites(new Set(ids)));
    void readBag().then(setBagCount);
  }, []);

  const apply = useCallback(async (reason: 'open' | 'refresh' | 'retry') => {
    const nowMs = Date.now();
    const cache = await readLayoutCache();
    const net = await NetInfo.fetch();
    const deviceOnline = net.isConnected !== false && net.isInternetReachable !== false;
    if (reason === 'refresh') setRefreshing(true);
    const outcome = await loadSceneLayout({
      scene,
      reason,
      nowMs,
      cache,
      online: deviceOnline,
      screenHasLayout: layout != null && reason === 'refresh',
    });
    if (outcome.status === 'offline-error') {
      setPhase('offline-error');
      setOffline(true);
      setRefreshing(false);
      return;
    }
    if (outcome.status === 'keep') {
      setRefreshNote(copy.refreshFailed);
      setRefreshing(false);
      return;
    }
    if (outcome.persist) {
      await writeLayoutCache({ document: outcome.document, readAtMs: outcome.readAtMs });
    }
    setLayout(outcome.layout);
    setOmissions(outcome.omissions);
    setReadAtMs(outcome.readAtMs);
    setOffline(outcome.offline);
    setPhase('ready');
    setRefreshing(false);
    if (reason === 'refresh') {
      setRefreshNote(null);
      setScrollToken((value) => value + 1);
    }
  }, [layout, scene]);

  useEffect(() => {
    // A leitura do layout publicado só existe depois da montagem.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void apply('open');
    // A abertura não pode repetir quando o layout preso muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void readLayoutCache().then((cache) => {
        if (foregroundShouldFetch(cache, Date.now()) && stack.length === 1) void apply('open');
      });
    });
    return () => subscription.remove();
  }, [apply, stack.length]);

  useEffect(() => {
    if (!soon) return undefined;
    const id = setTimeout(() => setSoon(false), 4000);
    return () => clearTimeout(id);
  }, [soon]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        setStack((current) => current.slice(0, -1));
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length]);

  const top = stack[stack.length - 1];
  const value = useMemo(
    () => ({
      catalog,
      tracker,
      favorites,
      toggleFavorite: (id: string) => {
        setFavorites((current) => {
          const next = new Set(current);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          void writeFavorites([...next]);
          return next;
        });
      },
      bagCount,
      addToBag: () => {
        setBagCount((current) => {
          const next = current + 1;
          void writeBag(next);
          return next;
        });
      },
      push: (route: Route) => {
        tracker.markInteraction(Date.now());
        setStack((current) => [...current, route]);
      },
      pop: () => {
        tracker.markInteraction(Date.now());
        setStack((current) => (current.length > 1 ? current.slice(0, -1) : current));
      },
      popToHome: () => {
        tracker.markInteraction(Date.now());
        setStack([{ name: 'home' }]);
      },
      showSoon: () => setSoon(true),
      appVersion: APP_VERSION,
      omissions,
    }),
    [bagCount, catalog, favorites, omissions, tracker],
  );

  return (
    <VitrineContext.Provider value={value}>
      <View style={styles.canvas}>
        <View style={styles.phone}>
          <View style={styles.body}>
          <View
            style={[styles.layer, top.name !== 'home' && styles.hidden]}
            pointerEvents={top.name === 'home' ? 'auto' : 'none'}
          >
            <HomeScreen
              layout={layout}
              readAtMs={readAtMs}
              phase={phase}
              offline={offline}
              refreshing={refreshing}
              refreshNote={refreshNote}
              onRefresh={() => void apply('refresh')}
              onRetry={() => void apply('retry')}
              holdLoading={scene === 'carregando'}
              forceBroken={scene === 'imagem'}
              initialScrollY={scene === 'rolada' ? 640 : 0}
              scrollToken={scrollToken}
            />
          </View>
          {top.name !== 'home' ? (
            <View style={styles.layer}>
              {top.name === 'busca' ? <SoonScreen /> : null}
              {top.name === 'plp' ? <PlpScreen kind={top.kind} id={top.id} /> : null}
              {top.name === 'pdp' ? <PdpScreen productId={top.productId} forceBroken={scene === 'imagem'} /> : null}
            </View>
          ) : null}
        </View>
          {soon ? (
            <Text style={styles.soon} accessibilityLiveRegion="polite" testID="soon-banner">
              {copy.soon}
            </Text>
          ) : null}
          <TabBar
            bagCount={bagCount}
            onInicio={() => value.popToHome()}
            onInactive={() => {
              tracker.markInteraction(Date.now());
              setSoon(true);
            }}
          />
        </View>
      </View>
    </VitrineContext.Provider>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? colors.canvas : colors.background,
    alignItems: 'center',
  },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 420 : undefined,
    backgroundColor: colors.background,
  },
  body: { flex: 1 },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  hidden: { display: 'none' },
  soon: {
    backgroundColor: colors.notice,
    color: colors.text,
    textAlign: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#C8BBA4',
  },
});
