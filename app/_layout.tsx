import { Tabs } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

export default function RootLayout() {
  return (
    <PaperProvider>
      <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#0b7776' }}>
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
        <Tabs.Screen name="vessels" options={{ title: 'Vessels', tabBarLabel: 'Vessels' }} />
        <Tabs.Screen name="world-map" options={{ href: null }} />
      </Tabs>
    </PaperProvider>
  );
}
