import { visibleFraction } from './visibility';

test('metade visível conta 0,5', () => {
  expect(visibleFraction({ itemStart: 0, itemSize: 100, viewStart: 50, viewEnd: 200 })).toBe(0.5);
  expect(visibleFraction({ itemStart: 0, itemSize: 100, viewStart: 0, viewEnd: 100 })).toBe(1);
  expect(visibleFraction({ itemStart: 300, itemSize: 100, viewStart: 0, viewEnd: 200 })).toBe(0);
});
