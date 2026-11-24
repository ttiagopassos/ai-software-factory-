import { parseLayoutDocument } from './parse';
import type { HomeLayout, Omission } from './types';

export type CacheEntry = {
  document: unknown;
  readAtMs: number;
};

export type LoadReason = 'open' | 'refresh' | 'retry';

export type LoadInput = {
  online: boolean;
  reason: LoadReason;
  nowMs: number;
  cache: CacheEntry | null;
  seed: unknown | null;
  remoteDocument: unknown | null;
  remoteError: boolean;
  screenHasLayout: boolean;
};

export type LoadOutcome =
  | { status: 'offline-error' }
  | { status: 'keep'; refreshFailed: true }
  | {
      status: 'ready';
      layout: HomeLayout;
      omissions: Omission[];
      document: unknown;
      source: 'remote' | 'cache' | 'seed' | 'embedded';
      persist: boolean;
      offline: boolean;
      readAtMs: number;
    };

function readyFrom(
  document: unknown,
  source: 'remote' | 'cache' | 'seed' | 'embedded',
  persist: boolean,
  offline: boolean,
  readAtMs: number,
): LoadOutcome | null {
  const parsed = parseLayoutDocument(document);
  if (!parsed.ok) return null;
  return {
    status: 'ready',
    layout: parsed.layout,
    omissions: parsed.omissions,
    document,
    source,
    persist,
    offline,
    readAtMs,
  };
}

export function resolveHomeLoad(input: LoadInput, embeddedDocument: unknown): LoadOutcome {
  const remoteParsed = !input.remoteError && input.remoteDocument != null
    ? parseLayoutDocument(input.remoteDocument)
    : null;
  const remoteOk = remoteParsed?.ok === true;

  if (input.reason === 'refresh' && input.screenHasLayout && !remoteOk) {
    return { status: 'keep', refreshFailed: true };
  }

  if (!input.online) {
    const cached = input.cache ? readyFrom(input.cache.document, 'cache', false, true, input.cache.readAtMs) : null;
    if (cached && cached.status === 'ready') return cached;
    const seeded = input.seed ? readyFrom(input.seed, 'seed', true, true, input.nowMs) : null;
    if (seeded && seeded.status === 'ready') return seeded;
    return { status: 'offline-error' };
  }

  if (remoteOk && remoteParsed?.ok) {
    return {
      status: 'ready',
      layout: remoteParsed.layout,
      omissions: remoteParsed.omissions,
      document: input.remoteDocument,
      source: 'remote',
      persist: true,
      offline: false,
      readAtMs: input.nowMs,
    };
  }

  const cached = input.cache ? readyFrom(input.cache.document, 'cache', false, false, input.cache.readAtMs) : null;
  if (cached) return cached;
  const seeded = input.seed ? readyFrom(input.seed, 'seed', true, false, input.nowMs) : null;
  if (seeded) return seeded;
  const embedded = readyFrom(embeddedDocument, 'embedded', false, false, input.nowMs);
  if (embedded) return embedded;
  return { status: 'offline-error' };
}
