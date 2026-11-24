import { cleanup, fireEvent, render, screen } from '@testing-library/react-native';

import { ProductCard } from './ProductCard';
import { PromoStrip } from './PromoStrip';
import { TabBar } from './TabBar';

const product = {
  id: 'camisa-linho-areia',
  name: 'Camisa de linho areia',
  priceCents: 19990,
  compareAtCents: 24990,
  discountPercent: 20,
  imageKey: 'peca-camisa-linho-areia',
  alt: 'Ilustração',
  categoryId: 'camisas',
  collectionIds: ['linho-verao'],
};

test('card compacto mostra preço, desconto e favorito, sem sacola', async () => {
  const onPress = jest.fn();
  const onFavorite = jest.fn();
  await render(
    <ProductCard
      product={product}
      favorited={false}
      onPress={onPress}
      onToggleFavorite={onFavorite}
      width={160}
      position={1}
      total={4}
    />,
  );
  expect(screen.getByText('R$ 199,90')).toBeTruthy();
  expect(screen.getByText('R$ 249,90')).toBeTruthy();
  expect(screen.getByText('−20%')).toBeTruthy();
  expect(screen.queryByText('Adicionar à sacola')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Favoritar Camisa de linho areia'));
  expect(onFavorite).toHaveBeenCalledTimes(1);
  expect(onPress).not.toHaveBeenCalled();
});

test('barra tem cinco abas e só Início segue', async () => {
  const onInicio = jest.fn();
  const onInactive = jest.fn();
  await render(<TabBar bagCount={2} onInicio={onInicio} onInactive={onInactive} />);
  expect(screen.getByText('Início')).toBeTruthy();
  expect(screen.getByText('Categorias')).toBeTruthy();
  expect(screen.getByText('Favoritos')).toBeTruthy();
  expect(screen.getByText('Sacola')).toBeTruthy();
  expect(screen.getByText('Conta')).toBeTruthy();
  expect(screen.getByText('2')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Categorias'));
  expect(onInactive).toHaveBeenCalledTimes(1);
  expect(onInicio).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Sacola, 2 peças'));
  expect(onInactive).toHaveBeenCalledTimes(2);
});

test('faixa some quando o instante final da config já passou', async () => {
  await render(
    <PromoStrip
      text="Frete em peças selecionadas"
      endsAt="2026-11-24T15:00:00.000Z"
      clockNow="2026-11-24T15:00:00.000Z"
      readAtMs={Date.now()}
      onExpire={jest.fn()}
    />,
  );
  expect(screen.queryByText('Frete em peças selecionadas')).toBeNull();
});

test('faixa ativa mostra o texto e o contador', async () => {
  await cleanup();
  const now = Date.now();
  await render(
    <PromoStrip
      text="Frete em peças selecionadas"
      endsAt="2026-11-26T15:00:00.000Z"
      clockNow="2026-11-24T15:00:00.000Z"
      readAtMs={now}
      onExpire={jest.fn()}
    />,
  );
  expect(screen.toJSON()).toBeTruthy();
  expect(JSON.stringify(screen.toJSON())).toContain('Frete em peças selecionadas');
  expect(JSON.stringify(screen.toJSON())).toMatch(/\d{2}:\d{2}:\d{2}/);
});
