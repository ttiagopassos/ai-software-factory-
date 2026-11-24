import { anchorFromRead, type ClockAnchor } from '../domain/clock';
import { parseLayoutDocument } from './parse';
import type { LayoutDocument, StoredLayout } from './types';

export type LayoutTrigger = 'open' | 'refresh' | 'ttl';

export type FetchBody = { ok: true; body: unknown } | { ok: false };

export type LoadOutcome =
  | { status: 'offline-error' }
  | {
      status: 'ready';
      document: LayoutDocument;
      source: 'network' | 'cache' | 'embedded';
      offline: boolean;
      notice: 'refresh-failed' | null;
      resetScroll: boolean;
      anchor: ClockAnchor;
      save: StoredLayout | null;
    };

export type LayoutIO = {
  isOnline: () => Promise<boolean>;
  fetchDocument: () => Promise<FetchBody>;
  readCache: () => Promise<StoredLayout | null>;
  now: () => number;
  mono: () => number;
  embedded: LayoutDocument;
};

function readyFrom(
  document: LayoutDocument,
  source: 'network' | 'cache' | 'embedded',
  offline: boolean,
  notice: 'refresh-failed' | null,
  resetScroll: boolean,
  anchor: ClockAnchor,
  save: StoredLayout | null,
): LoadOutcome {
  return { status: 'ready', document, source, offline, notice, resetScroll, anchor, save };
}

export async function loadLayout(
  io: LayoutIO,
  trigger: LayoutTrigger,
  current: LayoutDocument | null,
): Promise<LoadOutcome> {
  const now = io.now();
  const online = await io.isOnline();
  const cache = await io.readCache();
  const kept = current ?? cache?.document ?? null;

  if (!online) {
    if (kept) {
      const base = cache ?? {
        document: kept,
        savedAtMs: now,
        serverNowMs: Date.parse(kept.clock),
        deviceNowMs: now,
      };
      return readyFrom(
        kept,
        'cache',
        true,
        trigger === 'refresh' ? 'refresh-failed' : null,
        false,
        anchorFromRead(base.serverNowMs, base.deviceNowMs, now, io.mono()),
        null,
      );
    }
    return { status: 'offline-error' };
  }

  const fetched = await io.fetchDocument();
  if (fetched.ok) {
    const parsed = parseLayoutDocument(fetched.body);
    if (parsed.ok) {
      const save: StoredLayout = {
        document: parsed.document,
        savedAtMs: now,
        serverNowMs: Date.parse(parsed.document.clock),
        deviceNowMs: now,
      };
      return readyFrom(
        parsed.document,
        'network',
        false,
        null,
        trigger !== 'open',
        anchorFromRead(save.serverNowMs, save.deviceNowMs, now, io.mono()),
        save,
      );
    }
  }

  if ((trigger === 'refresh' || trigger === 'ttl') && kept) {
    const base = cache;
    const anchor = base
      ? anchorFromRead(base.serverNowMs, base.deviceNowMs, now, io.mono())
      : anchorFromRead(Date.parse(kept.clock), now, now, io.mono());
    return readyFrom(kept, 'cache', false, trigger === 'refresh' ? 'refresh-failed' : null, false, anchor, null);
  }

  if (cache) {
    return readyFrom(
      cache.document,
      'cache',
      false,
      null,
      false,
      anchorFromRead(cache.serverNowMs, cache.deviceNowMs, now, io.mono()),
      null,
    );
  }

  return readyFrom(
    io.embedded,
    'embedded',
    false,
    null,
    true,
    anchorFromRead(Date.parse(io.embedded.clock), now, now, io.mono()),
    null,
  );
}
