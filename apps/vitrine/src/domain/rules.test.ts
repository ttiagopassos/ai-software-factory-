import { formatCountdown, isCacheStale, LAYOUT_TTL_MS, remainingMs } from './clock';
import { compareSemver } from './semver';
import { compensateScroll, stepHeaderVisibility, initialHeaderMotion } from './header';
import { intersectionRatio, VisibilityGate, productCardWidth } from './geometry';

test('contador usa o relógio da config, não o relógio solto do aparelho', () => {
  const readAt = 1_000_000;
  const now = readAt + 5_000;
  const left = remainingMs('2026-11-24T15:00:10.000Z', '2026-11-24T15:00:00.000Z', readAt, now);
  expect(left).toBe(5_000);
  expect(formatCountdown(50 * 3600 * 1000)).toBe('50:00:00');
});

test('cache fica velho aos 15 minutos', () => {
  expect(isCacheStale(0, LAYOUT_TTL_MS - 1)).toBe(false);
  expect(isCacheStale(0, LAYOUT_TTL_MS)).toBe(true);
});

test('versão mínima compara semver', () => {
  expect(compareSemver('1.0.0', '1.1.0')).toBe(-1);
  expect(compareSemver('1.2.0', '1.2.0')).toBe(0);
});

test('header some depois de grudar e voltar não empurra a rolagem', () => {
  let state = initialHeaderMotion();
  state = stepHeaderVisibility(state, 40, 36);
  expect(state.visible).toBe(true);
  state = stepHeaderVisibility(state, 50, 36);
  expect(state.visible).toBe(false);
  state = stepHeaderVisibility(state, 40, 36);
  expect(state.visible).toBe(true);
  expect(compensateScroll(200, 48)).toBe(152);
  expect(compensateScroll(0, 48)).toBe(0);
});

test('metade visível segura 1 segundo e o peek de 20% cabe na largura', () => {
  expect(intersectionRatio({ y: 0, height: 100 }, { y: 40, height: 100 })).toBe(0.6);
  expect(intersectionRatio({ y: 0, height: 100 }, { y: 80, height: 100 })).toBe(0.2);
  const gate = new VisibilityGate();
  expect(gate.update(0.6, 0)).toBe(false);
  expect(gate.update(0.2, 500)).toBe(false);
  expect(gate.update(0.8, 1000)).toBe(false);
  expect(gate.update(0.8, 2000)).toBe(true);
  const width = productCardWidth(348);
  expect(width + 12 + width * 0.2).toBeCloseTo(348, 5);
});
