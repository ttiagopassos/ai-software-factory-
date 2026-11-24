import { fireEvent, render, screen } from '@testing-library/react-native';
import type { Product } from '../catalog/types';
import { ProductCard } from './ProductCard';

const product: Product = {
  productId: 'peca-camisa-linho',
  name: 'Camisa de linho areia',
  priceCents: 19990,
  compareAtCents: 24990,
  discountPercent: 20,
  imageKey: 'peca-camisa-linho',
  categoryId: 'camisas',
  collectionIds: ['novos'],
};

test('card compacto mostra nome, preço, desconto e favorito, sem sacola', async () => {
  const onOpen = jest.fn();
  const onToggleFavorite = jest.fn();
  await render(
    <ProductCard
      product={product}
      favorited={false}
      position={{ index: 2, total: 4 }}
      onOpen={onOpen}
      onToggleFavorite={onToggleFavorite}
    />,
  );
  expect(screen.getByText('Camisa de linho areia')).toBeTruthy();
  expect(screen.getByText('R$ 199,90')).toBeTruthy();
  expect(screen.getByText('R$ 249,90')).toBeTruthy();
  expect(screen.getByText('−20%')).toBeTruthy();
  expect(screen.queryByText('Adicionar à sacola')).toBeNull();
  fireEvent.press(screen.getByLabelText('Favoritar Camisa de linho areia'));
  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(onOpen).not.toHaveBeenCalled();
  fireEvent.press(screen.getByLabelText(/item 2 de 4/));
  expect(onOpen).toHaveBeenCalledTimes(1);
});
