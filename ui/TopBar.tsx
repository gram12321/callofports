import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Menu, Snackbar, Surface, Text } from 'react-native-paper';
import { useGameStore } from '../game/state/useGameStore';
import { formatEuro, formatNumber } from '../shared/numberFormat';

type TopBarProps = {
  cash: number;
  elapsedGameHours: number;
};

function formatGameClock(hours: number): string {
  const day = Math.floor(hours / 24) + 1;
  const hour = Math.floor(hours % 24).toString().padStart(2, '0');
  const minute = Math.floor((hours % 1) * 60).toString().padStart(2, '0');
  return `DAY ${formatNumber(day, { fractionDigits: 0 })} · ${hour}:${minute}`;
}

export function TopBar({ cash, elapsedGameHours }: TopBarProps) {
  const router = useRouter();
  const companyName = useGameStore((state) => state.companyName);
  const [menuVisible, setMenuVisible] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  return (
    <View style={styles.header}>
      <View style={styles.identity}>
        <Text style={styles.brand}>CALL OF PORTS</Text>
        <Text style={styles.subtitle}>SHORT SEA SHIPPING</Text>
      </View>
      <View style={styles.stats}>
        <Surface style={styles.badge} elevation={0}>
          <Text style={styles.caption}>CASH</Text>
          <Text style={styles.cashValue}>{formatEuro(cash)}</Text>
        </Surface>
        <Surface style={styles.badge} elevation={0}>
          <Text style={styles.caption}>SIM TIME</Text>
          <Text style={styles.timeValue}>{formatGameClock(elapsedGameHours)}</Text>
        </Surface>
        <Menu visible={menuVisible} onDismiss={() => setMenuVisible(false)} anchor={<Pressable accessibilityRole="button" accessibilityLabel="Open players menu" onPress={() => setMenuVisible(true)}><Avatar.Text size={36} label={(companyName || 'Player').slice(0, 2).toUpperCase()} /></Pressable>}>
          <Menu.Item leadingIcon="account" title="Profile" onPress={() => { setMenuVisible(false); router.push('/profile'); }} />
          <Menu.Item leadingIcon="chart-box-outline" title="Statistics" onPress={() => { setPlaceholder('Statistics'); setMenuVisible(false); }} />
          <Menu.Item leadingIcon="trophy-outline" title="Achievements" onPress={() => { setPlaceholder('Achievements'); setMenuVisible(false); }} />
        </Menu>
      </View>
      <Snackbar visible={!!placeholder} onDismiss={() => setPlaceholder('')} duration={2200}>{placeholder} coming soon</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  identity: { flexShrink: 1 },
  brand: { color: '#142b35', fontSize: 14, fontWeight: '900', letterSpacing: 1.7 },
  subtitle: { color: '#63777c', fontSize: 8, fontWeight: '700', letterSpacing: 1.5, marginTop: 3 },
  stats: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  badge: { backgroundColor: '#ffffff', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8, alignItems: 'flex-end' },
  caption: { color: '#63777c', fontSize: 7, fontWeight: '800', letterSpacing: 1 },
  cashValue: { color: '#142b35', fontSize: 12, fontWeight: '800', marginTop: 2 },
  timeValue: { color: '#142b35', fontSize: 9, fontWeight: '800', marginTop: 3 },
});
