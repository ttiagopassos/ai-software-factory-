import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Product } from '../catalog/types';
import { ProductScreen } from './ProductScreen';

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

test('adicionar à sacola avisa e não troca de tela', async () => {
  const onAdd = jest.fn();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
    <ProductScreen
      load={async () => product}
      favorited={false}
      onToggleFavorite={() => undefined}
      onAdd={onAdd}
      onBack={() => undefined}
      bagCount={0}
      onHome={() => undefined}
      onSoon={() => undefined}
    />
    </SafeAreaProvider>,
  );
  expect(await screen.findByText('Camisa de linho areia')).toBeTruthy();
  expect(screen.getByText('R$ 199,90')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Adicionar à sacola'));
  expect(onAdd).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.getByText('Camisa de linho areia')).toBeTruthy());
});
