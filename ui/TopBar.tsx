import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, IconButton, Menu, Snackbar, Surface, Text } from 'react-native-paper';
import { useGameStore } from '../game/state/useGameStore';
import { formatEuro, formatNumber } from '../shared/numberFormat';
import { isAdminDashboardAvailable } from './adminAccess';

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
  const routeStatus = useGameStore((state) => state.routeStatus);
  const hasCompletedWelcome = useGameStore((state) => state.hasCompletedWelcome);
  const advanceTime = useGameStore((state) => state.advanceTime);
  const [advanceHours, setAdvanceHours] = useState(6);
  const [menuVisible, setMenuVisible] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <View style={styles.stats}>
          <Surface style={styles.badge} elevation={0}>
            <Text style={styles.caption}>CASH</Text>
            <Text style={styles.cashValue}>{formatEuro(cash)}</Text>
          </Surface>
          <Surface style={styles.badge} elevation={0}>
            <Text style={styles.caption}>SIM TIME</Text>
            <Text style={styles.timeValue}>{formatGameClock(elapsedGameHours)}</Text>
          </Surface>
          {routeStatus === 'ready' && hasCompletedWelcome && (
            <View style={styles.timeControlActions}>
              <View style={styles.stepButtons}>
              <IconButton icon="minus" size={18} style={styles.stepButton} accessibilityLabel="Decrease time step" disabled={advanceHours <= 1} onPress={() => setAdvanceHours((hours) => Math.max(1, hours - 1))} />
              <IconButton icon="plus" size={18} style={styles.stepButton} accessibilityLabel="Increase time step" disabled={advanceHours >= 24} onPress={() => setAdvanceHours((hours) => Math.min(24, hours + 1))} />
              </View>
              <Button mode="contained" buttonColor="#0b7776" textColor="#ffffff" compact style={styles.advanceButton} onPress={() => advanceTime(advanceHours)}>Advance</Button>
            </View>
          )}
          <Menu visible={menuVisible} onDismiss={() => setMenuVisible(false)} anchor={<Pressable accessibilityRole="button" accessibilityLabel="Open players menu" onPress={() => setMenuVisible(true)}><Avatar.Text size={36} label={(companyName || 'Player').slice(0, 2).toUpperCase()} /></Pressable>}>
            <Menu.Item leadingIcon="account" title="Profile" onPress={() => { setMenuVisible(false); router.push('/profile'); }} />
            {isAdminDashboardAvailable() && <Menu.Item leadingIcon="tools" title="Admin dashboard" onPress={() => { setMenuVisible(false); router.push('/admin'); }} />}
            <Menu.Item leadingIcon="chart-box-outline" title="Statistics" onPress={() => { setPlaceholder('Statistics'); setMenuVisible(false); }} />
            <Menu.Item leadingIcon="trophy-outline" title="Achievements" onPress={() => { setPlaceholder('Achievements'); setMenuVisible(false); }} />
          </Menu>
        </View>
      </View>
      <Snackbar visible={!!placeholder} onDismiss={() => setPlaceholder('')} duration={2200}>{placeholder} coming soon</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeControlActions: { flexDirection: 'row', alignItems: 'center' },
  stepButtons: { flexDirection: 'column', alignItems: 'center' },
  stepButton: { margin: 0 },
  advanceButton: { marginLeft: 2 },
  stats: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  badge: { backgroundColor: '#ffffff', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8, alignItems: 'flex-end' },
  caption: { color: '#63777c', fontSize: 7, fontWeight: '800', letterSpacing: 1 },
  cashValue: { color: '#142b35', fontSize: 12, fontWeight: '800', marginTop: 2 },
  timeValue: { color: '#142b35', fontSize: 9, fontWeight: '800', marginTop: 3 },
});
