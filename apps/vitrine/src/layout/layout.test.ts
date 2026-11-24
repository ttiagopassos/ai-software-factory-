import { createSampleCatalog } from '../catalog/sample';
import { configInstantMs } from '../domain/clock';
import embedded from './embedded-default.json';
import { resolveHomeLoad } from './load';
import { parseLayoutDocument } from './parse';
import { selectVisibleModules } from './select';
import { resolveProductLayout } from './types';
import published from '../../../../config/home-layout/home-layout.json';

test('ordena módulos e omite tipo que esta versão não desenha', () => {
  const parsed = parseLayoutDocument({
    ...published,
    modules: [
      { module_id: 'z', type: 'editorial_banner', order: 30, visible: true, image_key: 'banner-linho', alt: 'Editorial' },
      { module_id: 'a', type: 'category_shortcuts', order: 10, visible: true, items: [] },
      { module_id: 'b', type: 'product_grid', order: 10, visible: true, source: { kind: 'collection', id: 'linho-verao' } },
      { module_id: 'social', type: 'social_gallery', order: 15, visible: true },
      { module_id: 'faixa', type: 'info_strip', order: 5, visible: true, text: 'Aviso' },
      { type: 'product_grid', order: 1, visible: true },
    ],
  });
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) return;
  expect(parsed.layout.modules.map((module) => module.moduleId)).toEqual(['a', 'b', 'z']);
  expect(parsed.omissions.map((item) => item.moduleId)).toEqual(['social', 'faixa']);
  expect(parsed.omissions.every((item) => item.reason === 'unknown_type')).toBe(true);
});

test('filtros de visibilidade, versão e vigência', () => {
  const parsed = parseLayoutDocument({
    ...published,
    modules: [
      { module_id: 'off', type: 'editorial_banner', order: 1, visible: false, image_key: 'banner-linho', alt: 'A' },
      {
        module_id: 'futuro',
        type: 'editorial_banner',
        order: 2,
        visible: true,
        image_key: 'banner-linho',
        alt: 'A',
        starts_at: '2026-12-01T00:00:00.000Z',
      },
      {
        module_id: 'nova',
        type: 'editorial_banner',
        order: 3,
        visible: true,
        image_key: 'banner-linho',
        alt: 'A',
        min_app_version: '2.0.0',
      },
      { module_id: 'ok', type: 'editorial_banner', order: 4, visible: true, image_key: 'banner-linho', alt: 'A' },
    ],
  });
  if (!parsed.ok) throw new Error('parse');
  const instant = configInstantMs(parsed.layout.clockNow, 0, 0);
  const visible = selectVisibleModules(parsed.layout, instant, '1.0.0');
  expect(visible.map((module) => module.moduleId)).toEqual(['ok']);
});

test('layout ilegível da vitrine cai para grade', () => {
  expect(resolveProductLayout(undefined).layout).toBe('grid');
  expect(resolveProductLayout('mosaic')).toEqual({ layout: 'grid', warning: 'mosaic' });
  expect(resolveProductLayout('carousel').layout).toBe('carousel');
});

test('documento ruim usa o último válido e, sem ele, o padrão embutido', () => {
  const cache = { document: published, readAtMs: 10 };
  const kept = resolveHomeLoad(
    {
      online: true,
      reason: 'open',
      nowMs: 20,
      cache,
      seed: null,
      remoteDocument: { no: true },
      remoteError: false,
      screenHasLayout: false,
    },
    embedded,
  );
  expect(kept.status).toBe('ready');
  if (kept.status === 'ready') expect(kept.source).toBe('cache');

  const fallback = resolveHomeLoad(
    {
      online: true,
      reason: 'open',
      nowMs: 20,
      cache: null,
      seed: null,
      remoteDocument: null,
      remoteError: true,
      screenHasLayout: false,
    },
    embedded,
  );
  expect(fallback.status).toBe('ready');
  if (fallback.status === 'ready') {
    expect(fallback.source).toBe('embedded');
    expect(fallback.layout.promo).toBeNull();
    expect(fallback.layout.hero).toHaveLength(3);
    expect(fallback.layout.modules.map((module) => module.type)).toEqual(['category_shortcuts', 'product_grid']);
  }
});

test('offline sem cache é erro e com cache mostra o salvo', () => {
  const empty = resolveHomeLoad(
    {
      online: false,
      reason: 'open',
      nowMs: 1,
      cache: null,
      seed: null,
      remoteDocument: null,
      remoteError: true,
      screenHasLayout: false,
    },
    embedded,
  );
  expect(empty.status).toBe('offline-error');

  const saved = resolveHomeLoad(
    {
      online: false,
      reason: 'open',
      nowMs: 1,
      cache: { document: published, readAtMs: 1 },
      seed: null,
      remoteDocument: null,
      remoteError: true,
      screenHasLayout: false,
    },
    embedded,
  );
  expect(saved.status).toBe('ready');
  if (saved.status === 'ready') expect(saved.offline).toBe(true);
});

test('atualizar sem rede não troca a home que já está na tela', () => {
  const kept = resolveHomeLoad(
    {
      online: true,
      reason: 'refresh',
      nowMs: 5,
      cache: { document: published, readAtMs: 1 },
      seed: published,
      remoteDocument: null,
      remoteError: true,
      screenHasLayout: true,
    },
    embedded,
  );
  expect(kept).toEqual({ status: 'keep', refreshFailed: true });
});

test('catálogo de exemplo esconde peça sem preço', async () => {
  const catalog = createSampleCatalog();
  const list = await catalog.listByCollection('linho-verao');
  expect(list.some((item) => item.id === 'sem-preco')).toBe(false);
  expect(list.length).toBeGreaterThan(6);
  expect(await catalog.getCollection('sem-pecas')).toEqual({ id: 'sem-pecas', name: 'Sem peças' });
  expect(await catalog.listByCollection('sem-pecas')).toEqual([]);
});
