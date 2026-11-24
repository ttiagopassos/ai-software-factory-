import { router } from 'expo-router';
import { copy } from '../src/domain/copy';
import { useAppState } from '../src/state/providers';
import { SoonScreen } from '../src/ui/SoonScreen';

export default function SearchPlaceholder() {
  const app = useAppState();
  return (
    <SoonScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      bagCount={app.bagCount}
      onHome={() => router.navigate('/')}
      onSoon={() => app.showToast(copy.soon)}
      toast={app.toast}
    />
  );
}
