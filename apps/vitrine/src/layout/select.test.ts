import { parseLayoutDocument } from './parse';
import { orderedModules, productLimit, resolveProductLayout, selectModules } from './select';
import type { HomeModule } from './types';

function module(partial: Partial<HomeModule> & Pick<HomeModule, 'moduleId' | 'type' | 'order' | 'documentIndex'>): HomeModule {
  return { visible: true, ...partial };
}

test('ordena por order e desempata pela posição no documento', () => {
  const modules = [
    module({ moduleId: 'c', type: 'product_grid', order: 30, documentIndex: 0 }),
    module({ moduleId: 'a', type: 'product_grid', order: 10, documentIndex: 1 }),
    module({ moduleId: 'b2', type: 'editorial_banner', order: 20, documentIndex: 3 }),
    module({ moduleId: 'b1', type: 'category_shortcuts', order: 20, documentIndex: 2 }),
  ];
  expect(orderedModules(modules).map((item) => item.moduleId)).toEqual(['a', 'b1', 'b2', 'c']);
});

test('omite tipo desconhecido, visibilidade, versão e vigência', () => {
  const now = Date.parse('2026-11-24T16:00:00-03:00');
  const result = selectModules(
    [
      module({ moduleId: 'ok', type: 'editorial_banner', order: 10, documentIndex: 0 }),
      module({ moduleId: 'social', type: 'social_gallery', order: 20, documentIndex: 1 }),
      module({ moduleId: 'info', type: 'info_strip', order: 30, documentIndex: 2 }),
      module({ moduleId: 'off', type: 'editorial_banner', order: 40, documentIndex: 3, visible: false }),
      module({ moduleId: 'future-app', type: 'editorial_banner', order: 50, documentIndex: 4, minAppVersion: '9.0.0' }),
      module({
        moduleId: 'cedo',
        type: 'editorial_banner',
        order: 60,
        documentIndex: 5,
        startsAt: '2026-12-01T00:00:00-03:00',
      }),
      module({
        moduleId: 'tarde',
        type: 'editorial_banner',
        order: 70,
        documentIndex: 6,
        endsAt: '2026-11-01T00:00:00-03:00',
      }),
    ],
    { nowMs: now, appVersion: '1.0.0' },
  );
  expect(result.shown.map((item) => item.module.moduleId)).toEqual(['ok']);
  expect(result.shown[0]?.position).toBe(1);
  expect(result.omitted.filter((item) => item.reason === 'unknown_type').map((item) => item.module.moduleId)).toEqual([
    'social',
    'info',
  ]);
});

test('layout ilegível cai para grade e o limite segue o layout resolvido', () => {
  expect(resolveProductLayout(undefined)).toEqual({ layout: 'grid', warning: false, received: null });
  expect(resolveProductLayout('mosaico')).toEqual({ layout: 'grid', warning: true, received: 'mosaico' });
  expect(productLimit('grid')).toBe(6);
  expect(productLimit('carousel')).toBe(10);
});

test('documento sem id de módulo perde só esse módulo', () => {
  const parsed = parseLayoutDocument({
    schema_version: 1,
    layout_version: 'teste',
    clock: '2026-11-24T16:00:00-03:00',
    hero: { slides: [] },
    modules: [
      { type: 'editorial_banner', order: 1, image: 'banner-linho', alt: 'Sem id' },
      {
        module_id: 'banner',
        type: 'editorial_banner',
        order: 2,
        image: 'banner-linho',
        alt: 'Com id',
      },
    ],
  });
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) return;
  expect(parsed.document.modules.map((item) => item.moduleId)).toEqual(['banner']);
});

test('documento que não é layout não passa', () => {
  expect(parseLayoutDocument({ schema_version: 2 }).ok).toBe(false);
  expect(parseLayoutDocument('texto').ok).toBe(false);
});
