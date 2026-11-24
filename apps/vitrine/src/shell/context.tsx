import { createContext, useContext } from 'react';

import type { CatalogPort } from '../catalog/types';
import type { Omission } from '../layout/types';
import type { Route } from '../preview/scene';
import type { Tracker } from '../tracking/tracker';

export type VitrineContextValue = {
  catalog: CatalogPort;
  tracker: Tracker;
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
  bagCount: number;
  addToBag: () => void;
  push: (route: Route) => void;
  pop: () => void;
  popToHome: () => void;
  showSoon: () => void;
  appVersion: string;
  omissions: Omission[];
};

export const VitrineContext = createContext<VitrineContextValue | null>(null);

export function useVitrine(): VitrineContextValue {
  const value = useContext(VitrineContext);
  if (!value) throw new Error('Contexto da vitrine ausente');
  return value;
}
