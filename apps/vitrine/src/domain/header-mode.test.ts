import { reduceHeader } from './header-mode';

test('no topo o header fica no fluxo', () => {
  expect(reduceHeader('hidden', 0, -20)).toBe('flow');
  expect(reduceHeader('overlay', 0, 0)).toBe('flow');
});

test('descer mais de 8 dp esconde; subir mais de 8 dp cobre', () => {
  expect(reduceHeader('flow', 40, 12)).toBe('hidden');
  expect(reduceHeader('hidden', 200, -12)).toBe('overlay');
  expect(reduceHeader('overlay', 80, 2)).toBe('overlay');
});
