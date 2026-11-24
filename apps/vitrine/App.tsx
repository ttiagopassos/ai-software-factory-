import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { VitrineApp } from './src/shell/VitrineApp';
import { readScene } from './src/preview/scene';

function currentSearch(): string {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return '';
  return window.location.search;
}

export default function App() {
  const scene = readScene(currentSearch());
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <VitrineApp scene={scene} />
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
