import { Tabs } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { View } from 'react-native';
import { useGameStore } from '../game/state/useGameStore';
import { TopBar } from '../ui/TopBar';

export default function RootLayout() {
  const cash = useGameStore((state) => state.cash);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);

  return (
    <PaperProvider>
      <View style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 24, maxWidth: 660, width: '100%', alignSelf: 'center' }}>
          <TopBar cash={cash} elapsedGameHours={elapsedGameHours} />
        </View>
        <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#0b7776' }}>
          <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
          <Tabs.Screen name="vessels" options={{ title: 'Vessels', tabBarLabel: 'Vessels' }} />
          <Tabs.Screen name="world-map" options={{ href: null }} />
        </Tabs>
      </View>
    </PaperProvider>
  );
}
