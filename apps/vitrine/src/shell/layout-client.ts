import Constants from 'expo-constants';

import { isCacheStale } from '../domain/clock';
import { resolveHomeLoad, type CacheEntry, type LoadReason } from '../layout/load';
import embeddedDocument from '../layout/embedded-default.json';
import publishedSeed from '../../../../config/home-layout/home-layout.json';
import type { Scene } from '../preview/scene';

export const APP_VERSION =
  (Constants.expoConfig?.extra as { appVersion?: string } | undefined)?.appVersion ?? '1.0.0';

export const HOME_LAYOUT_URL =
  (Constants.expoConfig?.extra as { homeLayoutUrl?: string } | undefined)?.homeLayoutUrl ??
  'https://raw.githubusercontent.com/ttiagopassos/ai-software-factory-/main/config/home-layout/home-layout.json';

export async function fetchLayoutDocument(url: string): Promise<unknown> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`http_${response.status}`);
  return response.json();
}

export async function loadSceneLayout(input: {
  scene: Scene;
  reason: LoadReason;
  nowMs: number;
  cache: CacheEntry | null;
  online: boolean;
  screenHasLayout: boolean;
}) {
  const blockedSeed = input.scene === 'erro' || input.scene === 'padrao';
  const forcedOffline = input.scene === 'erro' || input.scene === 'offline';
  const online = forcedOffline ? false : input.online;
  let remoteDocument: unknown | null = null;
  let remoteError = true;
  if (online && input.scene !== 'padrao') {
    try {
      remoteDocument = await fetchLayoutDocument(HOME_LAYOUT_URL);
      remoteError = false;
    } catch {
      remoteError = true;
    }
  }
  const outcome = resolveHomeLoad(
    {
      online,
      reason: input.reason,
      nowMs: input.nowMs,
      cache: blockedSeed ? null : input.cache,
      seed: blockedSeed ? null : publishedSeed,
      remoteDocument,
      remoteError,
      screenHasLayout: input.screenHasLayout,
    },
    embeddedDocument,
  );
  if (outcome.status === 'ready' && input.scene === 'expirada' && outcome.layout.promo) {
    return {
      ...outcome,
      layout: {
        ...outcome.layout,
        promo: { ...outcome.layout.promo, endsAt: outcome.layout.clockNow },
      },
    };
  }
  return outcome;
}

export function foregroundShouldFetch(cache: CacheEntry | null, nowMs: number): boolean {
  if (!cache) return true;
  return isCacheStale(cache.readAtMs, nowMs);
}
