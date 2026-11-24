import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { touchVisit, type VisitState } from '../domain/visit';
import { AnalyticsLog } from '../tracking/events';

const FAVORITES_KEY = 'vitrine.favorites';
const BAG_KEY = 'vitrine.bag-count';

type Place = {
  scrollY: number;
  carousels: Record<string, number>;
  listings: Record<string, number>;
};

type AppState = {
  ready: boolean;
  favorites: ReadonlySet<string>;
  toggleFavorite: (productId: string) => void;
  bagCount: number;
  addToBag: () => void;
  log: AnalyticsLog;
  visitId: string;
  noteInteraction: () => void;
  place: Place;
  setPlace: (patch: Partial<Place>) => void;
  toast: string | null;
  showToast: (text: string, ttlMs?: number) => void;
};

const Ctx = createContext<AppState | null>(null);

const emptyPlace: Place = { scrollY: 0, carousels: {}, listings: {} };

export function AppProviders({ children }: { children: ReactNode }) {
  const [log] = useState(() => new AnalyticsLog());
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [bagCount, setBagCount] = useState(0);
  const [ready, setReady] = useState(false);
  const [visit, setVisit] = useState<VisitState>(() => ({ id: 'visita-1', lastInteractionMs: Date.now() }));
  const [place, setPlaceState] = useState<Place>(emptyPlace);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visitSeq = useRef(1);

  useEffect(() => {
    let alive = true;
    async function load() {
      const [favoriteRaw, bagRaw] = await Promise.all([
        AsyncStorage.getItem(FAVORITES_KEY),
        AsyncStorage.getItem(BAG_KEY),
      ]);
      if (!alive) return;
      if (favoriteRaw) {
        try {
          const ids = JSON.parse(favoriteRaw) as unknown;
          if (Array.isArray(ids)) setFavorites(new Set(ids.filter((item) => typeof item === 'string')));
        } catch {
          setFavorites(new Set());
        }
      }
      if (bagRaw) {
        const count = Number.parseInt(bagRaw, 10);
        if (!Number.isNaN(count) && count > 0) setBagCount(count);
      }
      setReady(true);
    }
    void load();
    return () => {
      alive = false;
    };
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      void AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const addToBag = useCallback(() => {
    setBagCount((current) => {
      const next = current + 1;
      void AsyncStorage.setItem(BAG_KEY, String(next));
      return next;
    });
  }, []);

  const noteInteraction = useCallback(() => {
    setVisit((current) => {
      const touched = touchVisit(current, Date.now(), () => {
        visitSeq.current += 1;
        return `visita-${visitSeq.current}`;
      });
      return touched.state;
    });
  }, []);

  const setPlace = useCallback((patch: Partial<Place>) => {
    setPlaceState((current) => ({ ...current, ...patch }));
  }, []);

  const showToast = useCallback((text: string, ttlMs = 4000) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ttlMs);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      ready,
      favorites,
      toggleFavorite,
      bagCount,
      addToBag,
      log,
      visitId: visit.id,
      noteInteraction,
      place,
      setPlace,
      toast,
      showToast,
    }),
    [addToBag, bagCount, favorites, log, noteInteraction, place, ready, setPlace, showToast, toast, toggleFavorite, visit.id],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(Ctx);
  if (!value) throw new Error('AppProviders ausente');
  return value;
}
