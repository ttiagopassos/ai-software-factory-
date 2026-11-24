import { createExampleAdapter } from './example-adapter';

test('coleção conhecida devolve peças com preço', async () => {
  const adapter = createExampleAdapter();
  const result = await adapter.productsFor('collection', 'novos');
  expect(result.status).toBe('ok');
  if (result.status !== 'ok') return;
  expect(result.products.length).toBeGreaterThan(6);
  expect(result.products.every((item) => item.priceCents > 0)).toBe(true);
  expect(result.products.some((item) => item.productId === 'peca-sem-preco')).toBe(false);
});

test('coleção vazia e coleção só com peça sem preço não geram card', async () => {
  const adapter = createExampleAdapter();
  expect((await adapter.productsFor('collection', 'colecao-vazia')).status).toBe('empty');
  expect((await adapter.productsFor('collection', 'incompleta')).status).toBe('empty');
});

test('origem desconhecida ou marcada falha', async () => {
  const adapter = createExampleAdapter({ failIds: ['novos'] });
  expect((await adapter.productsFor('collection', 'nao-existe')).status).toBe('error');
  expect((await adapter.productsFor('collection', 'novos')).status).toBe('error');
});

test('títulos vêm do catálogo de exemplo', () => {
  const adapter = createExampleAdapter();
  expect(adapter.listingTitle('category', 'camisas')).toBe('Camisas');
  expect(adapter.listingTitle('collection', 'verao-claro')).toBe('Verão claro');
  expect(adapter.hasProduct('peca-camisa-linho')).toBe(true);
  expect(adapter.hasProduct('peca-sem-preco')).toBe(false);
});
