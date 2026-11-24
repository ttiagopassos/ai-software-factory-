import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { createExampleAdapter } from '../../src/catalog/example-adapter';
import { copy } from '../../src/domain/copy';
import { useAppState } from '../../src/state/providers';
import { ProductScreen } from '../../src/ui/ProductScreen';

export default function ProductRoute() {
  const params = useLocalSearchParams<{ productId: string; cena?: string }>();
  const app = useAppState();
  const adapter = useMemo(() => createExampleAdapter(), []);
  const productId = params.productId;

  return (
    <ProductScreen
      load={() => adapter.product(productId)}
      favorited={app.favorites.has(productId)}
      onToggleFavorite={() => app.toggleFavorite(productId)}
      onAdd={() => {
        app.addToBag();
        app.showToast(copy.addedToBag);
      }}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      bagCount={app.bagCount}
      onHome={() => router.navigate('/')}
      onSoon={() => app.showToast(copy.soon)}
      toast={app.toast}
      forceBroken={params.cena === 'imagem-quebrada'}
    />
  );
}
