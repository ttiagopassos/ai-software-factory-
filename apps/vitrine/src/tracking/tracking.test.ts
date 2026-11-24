import { Tracker } from './tracker';
import { bagAccessibilityLabel, bagBadge, productAccessibilityLabel } from '../copy';

test('impressão é única na visita e o clique leva a peça', () => {
  const tracker = new Tracker(0);
  const impression = {
    name: 'home_module_impression' as const,
    module_id: 'novidades',
    type: 'product_grid',
    position: 1,
    layout: 'grid' as const,
  };
  expect(tracker.track(impression, 'module:novidades', 0)).toBe(true);
  expect(tracker.track(impression, 'module:novidades', 1000)).toBe(false);
  tracker.markInteraction(1000);
  tracker.track(
    {
      name: 'home_module_click',
      module_id: 'novidades',
      type: 'product_grid',
      position: 1,
      layout: 'grid',
      item_position: 2,
      product_id: 'camisa-linho-areia',
    },
    undefined,
    1500,
  );
  const later = 1000 + 30 * 60 * 1000;
  tracker.markInteraction(later);
  expect(tracker.track(impression, 'module:novidades', later)).toBe(true);
  expect(tracker.events.map((event) => event.name)).toEqual([
    'home_module_impression',
    'home_module_click',
    'home_module_impression',
  ]);
});

test('textos de sacola e de leitor de tela', () => {
  expect(bagBadge(0)).toBeNull();
  expect(bagBadge(2)).toBe('2');
  expect(bagBadge(120)).toBe('99+');
  expect(bagAccessibilityLabel(1)).toBe('Sacola, 1 peça');
  expect(bagAccessibilityLabel(4)).toBe('Sacola, 4 peças');
  expect(
    productAccessibilityLabel({
      name: 'Camisa de linho areia',
      priceLabel: 'R$ 199,90',
      compareLabel: 'R$ 249,90',
      discount: 20,
      position: 1,
      total: 4,
    }),
  ).toBe('Camisa de linho areia, de R$ 249,90 por R$ 199,90, 20% de desconto, item 1 de 4');
});
