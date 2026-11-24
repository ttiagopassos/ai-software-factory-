import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CacheEntry } from './layout/load';

const layoutKey = 'vitrine.layout.v1';
const favoritesKey = 'vitrine.favorites.v1';
const bagKey = 'vitrine.bag.v1';

export async function readLayoutCache(): Promise<CacheEntry | null> {
  const raw = await AsyncStorage.getItem(layoutKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CacheEntry;
    if (!parsed || typeof parsed.readAtMs !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function writeLayoutCache(entry: CacheEntry): Promise<void> {
  await AsyncStorage.setItem(layoutKey, JSON.stringify(entry));
}

export async function readFavorites(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(favoritesKey);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export async function writeFavorites(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(favoritesKey, JSON.stringify(ids));
}

export async function readBag(): Promise<number> {
  const raw = await AsyncStorage.getItem(bagKey);
  const value = raw ? Number(raw) : 0;
  return Number.isFinite(value) ? value : 0;
}

export async function writeBag(count: number): Promise<void> {
  await AsyncStorage.setItem(bagKey, String(count));
}
