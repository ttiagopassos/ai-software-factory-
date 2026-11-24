import { parseDestination } from './destination';

test('lê produto, categoria e coleção', () => {
  expect(parseDestination('vitrine://product/peca-camisa-linho')).toEqual({
    kind: 'product',
    id: 'peca-camisa-linho',
    raw: 'vitrine://product/peca-camisa-linho',
  });
  expect(parseDestination('vitrine://category/camisas').kind).toBe('category');
  expect(parseDestination('vitrine://collection/verao-claro').kind).toBe('collection');
});

test('ausente não é inválido', () => {
  expect(parseDestination(undefined)).toEqual({ kind: 'absent' });
  expect(parseDestination('')).toEqual({ kind: 'absent' });
});

test('formato estranho é inválido', () => {
  expect(parseDestination('https://exemplo/peca').kind).toBe('invalid');
  expect(parseDestination('vitrine://loja/camisas').kind).toBe('invalid');
});
