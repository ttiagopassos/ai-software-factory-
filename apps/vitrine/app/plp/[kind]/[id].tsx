import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { createExampleAdapter } from '../../../src/catalog/example-adapter';
import { copy } from '../../../src/domain/copy';
import { useAppState } from '../../../src/state/providers';
import { ListingScreen } from '../../../src/ui/ListingScreen';

export default function ListingRoute() {
  const params = useLocalSearchParams<{ kind: string; id: string; cena?: string }>();
  const kind = params.kind === 'category' ? 'category' : params.kind === 'collection' ? 'collection' : null;
  const app = useAppState();
  const adapter = useMemo(() => createExampleAdapter(), []);
  const title = kind ? adapter.listingTitle(kind, params.id) : null;
  const key = `${params.kind}/${params.id}`;

  return (
    <ListingScreen
      title={title}
      load={async () => {
        if (!kind) return { status: 'error' };
        return adapter.productsFor(kind, params.id);
      }}
      favorited={(id) => app.favorites.has(id)}
      onToggleFavorite={(id) => app.toggleFavorite(id)}
      onOpenProduct={(id) => router.push(`/pdp/${id}`)}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      bagCount={app.bagCount}
      onHome={() => router.navigate('/')}
      onSoon={() => app.showToast(copy.soon)}
      toast={app.toast}
      initialScrollY={app.place.listings[key] ?? 0}
      onScrollY={(value) => app.setPlace({ listings: { ...app.place.listings, [key]: value } })}
      forceBroken={params.cena === 'imagem-quebrada'}
    />
  );
}
