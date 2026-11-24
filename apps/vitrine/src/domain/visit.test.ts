import { touchVisit, VISIT_IDLE_MS } from './visit';

test('voltar antes de 30 minutos é a mesma visita', () => {
  const first = touchVisit(null, 0, () => 'v1');
  const back = touchVisit(first.state, VISIT_IDLE_MS - 1, () => 'v2');
  expect(back.startedNew).toBe(false);
  expect(back.state.id).toBe('v1');
});

test('30 minutos sem interação abrem outra visita', () => {
  const first = touchVisit(null, 0, () => 'v1');
  const later = touchVisit(first.state, VISIT_IDLE_MS, () => 'v2');
  expect(later.startedNew).toBe(true);
  expect(later.state.id).toBe('v2');
});
