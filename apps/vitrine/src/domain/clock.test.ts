import { anchorFromRead, formatCountdown, isCacheFresh, LAYOUT_TTL_MS, virtualNow } from './clock';

test('contador passa de 24 horas e some no instante final', () => {
  expect(formatCountdown(50 * 3600 * 1000)).toBe('50:00:00');
  expect(formatCountdown(3 * 3600 * 1000 + 12 * 60 * 1000 + 9 * 1000)).toBe('03:12:09');
  expect(formatCountdown(0)).toBeNull();
  expect(formatCountdown(-10)).toBeNull();
});

test('o relógio da config não segue um salto do aparelho durante a sessão', () => {
  const anchor = anchorFromRead(1_000_000, 500, 500, 20);
  expect(virtualNow(anchor, 20)).toBe(1_000_000);
  expect(virtualNow(anchor, 1020)).toBe(1_001_000);
});

test('entre aberturas, o tempo decorrido soma uma vez', () => {
  const anchor = anchorFromRead(1_000_000, 5_000, 8_000, 40);
  expect(anchor.serverNowMs).toBe(1_003_000);
  expect(virtualNow(anchor, 40)).toBe(1_003_000);
});

test('TTL de 15 minutos', () => {
  expect(isCacheFresh(0, LAYOUT_TTL_MS - 1)).toBe(true);
  expect(isCacheFresh(0, LAYOUT_TTL_MS)).toBe(false);
});
