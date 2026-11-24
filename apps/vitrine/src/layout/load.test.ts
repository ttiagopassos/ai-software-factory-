import { embeddedDefault } from './embedded-default';
import { loadLayout, type LayoutIO } from './load';
import type { LayoutDocument, StoredLayout } from './types';

const published = {
  schema_version: 1,
  layout_version: 'remoto',
  clock: '2026-11-24T16:00:00-03:00',
  hero: { slides: [] },
  modules: [],
};

function io(partial: Partial<LayoutIO> & Pick<LayoutIO, 'isOnline' | 'fetchDocument'>): LayoutIO {
  return {
    readCache: async () => null,
    now: () => 10_000,
    mono: () => 50,
    embedded: embeddedDefault,
    ...partial,
  };
}

test('sem cache e com documento inválido usa o padrão embutido', async () => {
  const outcome = await loadLayout(
    io({
      isOnline: async () => true,
      fetchDocument: async () => ({ ok: true, body: { schema_version: 9 } }),
    }),
    'open',
    null,
  );
  expect(outcome.status).toBe('ready');
  if (outcome.status !== 'ready') return;
  expect(outcome.source).toBe('embedded');
  expect(outcome.document.layoutVersion).toBe('embutido');
  expect(outcome.document.promo).toBeNull();
  expect(outcome.document.slides).toHaveLength(3);
  expect(outcome.document.modules.map((item) => item.type)).toEqual(['category_shortcuts', 'product_grid']);
});

test('último layout válido vence o padrão quando a config falha', async () => {
  const cache: StoredLayout = {
    document: { ...embeddedDefault, layoutVersion: 'visto', promo: null },
    savedAtMs: 1,
    serverNowMs: 1,
    deviceNowMs: 1,
  };
  const outcome = await loadLayout(
    io({
      isOnline: async () => true,
      fetchDocument: async () => ({ ok: false }),
      readCache: async () => cache,
    }),
    'open',
    null,
  );
  expect(outcome.status).toBe('ready');
  if (outcome.status !== 'ready') return;
  expect(outcome.document.layoutVersion).toBe('visto');
  expect(outcome.source).toBe('cache');
});

test('offline com cache mostra o cache e sem cache dá erro', async () => {
  const cache: StoredLayout = {
    document: embeddedDefault,
    savedAtMs: 1,
    serverNowMs: Date.parse(embeddedDefault.clock),
    deviceNowMs: 1_000,
  };
  const withCache = await loadLayout(
    io({
      isOnline: async () => false,
      fetchDocument: async () => ({ ok: true, body: published }),
      readCache: async () => cache,
    }),
    'open',
    null,
  );
  expect(withCache.status).toBe('ready');
  if (withCache.status === 'ready') expect(withCache.offline).toBe(true);

  const without = await loadLayout(
    io({ isOnline: async () => false, fetchDocument: async () => ({ ok: true, body: published }) }),
    'open',
    null,
  );
  expect(without.status).toBe('offline-error');
});

test('atualização que falha conserva o layout da tela', async () => {
  const current: LayoutDocument = { ...embeddedDefault, layoutVersion: 'na-tela' };
  const outcome = await loadLayout(
    io({ isOnline: async () => true, fetchDocument: async () => ({ ok: false }) }),
    'refresh',
    current,
  );
  expect(outcome.status).toBe('ready');
  if (outcome.status !== 'ready') return;
  expect(outcome.document.layoutVersion).toBe('na-tela');
  expect(outcome.notice).toBe('refresh-failed');
  expect(outcome.resetScroll).toBe(false);
});

test('documento válido na rede substitui e pede gravação', async () => {
  const outcome = await loadLayout(
    io({ isOnline: async () => true, fetchDocument: async () => ({ ok: true, body: published }) }),
    'refresh',
    embeddedDefault,
  );
  expect(outcome.status).toBe('ready');
  if (outcome.status !== 'ready') return;
  expect(outcome.document.layoutVersion).toBe('remoto');
  expect(outcome.resetScroll).toBe(true);
  expect(outcome.save?.document.layoutVersion).toBe('remoto');
});
