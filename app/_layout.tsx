import { Tabs, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { PaperProvider } from 'react-native-paper';
import { View } from 'react-native';
import { useGameStore } from '../game/state/useGameStore';
import { TopBar } from '../ui/TopBar';

export default function RootLayout() {
  const cash = useGameStore((state) => state.cash);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const routeStatus = useGameStore((state) => state.routeStatus);
  const hasCompletedWelcome = useGameStore((state) => state.hasCompletedWelcome);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (routeStatus !== 'ready') return;
    if (!hasCompletedWelcome && pathname !== '/welcome') router.replace('/welcome');
    else if (hasCompletedWelcome && pathname === '/welcome') router.replace('/');
  }, [hasCompletedWelcome, pathname, routeStatus, router]);

  return (
    <PaperProvider>
      <View style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 24, maxWidth: 660, width: '100%', alignSelf: 'center' }}>
          <TopBar cash={cash} elapsedGameHours={elapsedGameHours} />
        </View>
        <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#0b7776' }}>
          <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
          <Tabs.Screen name="vessels" options={{ title: 'Vessels', tabBarLabel: 'Vessels' }} />
          <Tabs.Screen name="cargo-board" options={{ title: 'Cargo Board', tabBarLabel: 'Cargo Board' }} />
          <Tabs.Screen name="finance" options={{ title: 'Finance', tabBarLabel: 'Finance' }} />
          <Tabs.Screen name="world-map" options={{ href: null }} />
          <Tabs.Screen name="welcome" options={{ href: null }} />
          <Tabs.Screen name="profile" options={{ href: null }} />
          <Tabs.Screen name="admin" options={{ href: null }} />
        </Tabs>
      </View>
    </PaperProvider>
  );
}
