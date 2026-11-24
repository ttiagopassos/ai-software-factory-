import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProviders } from '../src/state/providers';
import { useMotionPrefs } from '../src/ui/motion';

function Routes() {
  const { reduceMotion } = useMotionPrefs();
  return <Stack screenOptions={{ headerShown: false, animation: reduceMotion ? 'none' : 'default' }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <StatusBar style="dark" />
        <Routes />
      </AppProviders>
    </SafeAreaProvider>
  );
}
