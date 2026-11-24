import Constants from 'expo-constants';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createExampleAdapter } from '../src/catalog/example-adapter';
import { readScene } from '../src/home/scene';
import { useHomeDocument } from '../src/home/use-home-document';
import { useAppState } from '../src/state/providers';
import { copy } from '../src/domain/copy';
import { HomeScreen } from '../src/ui/HomeScreen';

export default function HomeRoute() {
  const params = useLocalSearchParams<{ cena?: string }>();
  const extra = Constants.expoConfig?.extra as { enableScenes?: boolean } | undefined;
  const scene = readScene(params.cena, extra?.enableScenes !== false);
  const app = useAppState();
  const [focused, setFocused] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      app.noteInteraction();
      return () => setFocused(false);
    }, [app]),
  );
  const { model, resetToken } = useHomeDocument(scene, focused);
  const appliedReset = useRef(0);
  useEffect(() => {
    if (resetToken > 0 && resetToken !== appliedReset.current) {
      appliedReset.current = resetToken;
      app.setPlace({ scrollY: 0, carousels: {} });
    }
  }, [app, resetToken]);

  const adapter = useMemo(
    () => createExampleAdapter({ failIds: scene === 'modulo-erro' ? ['novos'] : [] }),
    [scene],
  );

  return (
    <HomeScreen
      model={model}
      adapter={adapter}
      appVersion={Constants.expoConfig?.version ?? '1.0.0'}
      visitId={app.visitId}
      log={app.log}
      favorited={(id) => app.favorites.has(id)}
      onToggleFavorite={(id) => {
        app.noteInteraction();
        app.toggleFavorite(id);
      }}
      bagCount={app.bagCount}
      forceBroken={scene === 'imagem-quebrada'}
      onOpenProduct={(id) => {
        app.noteInteraction();
        router.push(`/pdp/${id}`);
      }}
      onOpenListing={(kind, id) => {
        app.noteInteraction();
        router.push(`/plp/${kind}/${id}`);
      }}
      onOpenSearch={() => {
        app.noteInteraction();
        router.push('/busca');
      }}
      onHome={() => {
        app.noteInteraction();
      }}
      onSoon={() => {
        app.noteInteraction();
        app.showToast(copy.soon);
      }}
      initialScrollY={app.place.scrollY}
      carouselOffsets={app.place.carousels}
      onPlace={(scrollY, carousels) => app.setPlace({ scrollY, carousels })}
      toast={app.toast}
    />
  );
}
