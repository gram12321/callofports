import { Tabs, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Button, Dialog, PaperProvider, Portal, Text } from 'react-native-paper';
import { View } from 'react-native';
import { MAYDAY_RECOVERY_COST_PER_KM, MAYDAY_RECOVERY_SPEED_KMH, PORTS } from '../game/core/gameConstants';
import { useGameStore } from '../game/state/useGameStore';
import { TopBar } from '../ui/TopBar';
import { formatEuro, formatNumber } from '../shared/numberFormat';

export default function RootLayout() {
  const cash = useGameStore((state) => state.cash);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const routeStatus = useGameStore((state) => state.routeStatus);
  const hasCompletedWelcome = useGameStore((state) => state.hasCompletedWelcome);
  const maydayEvents = useGameStore((state) => state.pendingMaydayEvents);
  const acknowledgeMayday = useGameStore((state) => state.acknowledgeMayday);
  const activeMayday = maydayEvents[0];
  const rescuePort = activeMayday ? PORTS.find((port) => port.id === activeMayday.portId) : undefined;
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
          <Tabs.Screen name="shippedia" options={{ href: null }} />
          <Tabs.Screen name="admin" options={{ href: null }} />
        </Tabs>
        <Portal>
          <Dialog visible={!!activeMayday} onDismiss={() => activeMayday && acknowledgeMayday(activeMayday.id)}>
            <Dialog.Title>Mayday call received</Dialog.Title>
            {activeMayday && <Dialog.Content>
              <Text>{activeMayday.vesselName} ran out of fuel and is diverting to {rescuePort?.city ?? 'the nearest port'} at {MAYDAY_RECOVERY_SPEED_KMH} km/h.</Text>
              <Text style={{ marginTop: 10 }}>Rescue distance: {formatNumber(activeMayday.distanceKm, { fractionDigits: 1 })} km at {formatEuro(MAYDAY_RECOVERY_COST_PER_KM)}/km. Emergency assistance charge: {formatEuro(activeMayday.cost)}.</Text>
              <Text style={{ marginTop: 10 }}>Cargo remains aboard. Its original delivery deadline still applies.</Text>
            </Dialog.Content>}
            <Dialog.Actions><Button onPress={() => activeMayday && acknowledgeMayday(activeMayday.id)}>Acknowledge</Button></Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </PaperProvider>
  );
}
