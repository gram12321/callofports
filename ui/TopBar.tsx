import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Icon, Menu, Snackbar, Text } from 'react-native-paper';
import { useGameStore } from '../game/state/useGameStore';
import { getGameClockParts } from '../game/core/time/timeQueries';
import { formatEuro, formatNumber } from '../shared/numberFormat';
import { isAdminDashboardAvailable } from './adminAccess';

type TopBarProps = {
  cash: number;
  elapsedGameHours: number;
};

function formatGameClock(hours: number): string {
  const clock = getGameClockParts(hours);
  const hour = clock.hour.toString().padStart(2, '0');
  const minute = clock.minute.toString().padStart(2, '0');
  return `DAY ${formatNumber(clock.day, { fractionDigits: 0 })} · ${hour}:${minute}`;
}

export function TopBar({ cash, elapsedGameHours }: TopBarProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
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
        <Menu visible={menuVisible} onDismiss={() => setMenuVisible(false)} anchor={
          <Pressable style={styles.playerButton} accessibilityRole="button" accessibilityLabel="Open player menu" onPress={() => setMenuVisible(true)}>
            <Avatar.Text size={36} label={(companyName || 'Player').slice(0, 2).toUpperCase()} style={styles.avatar} labelStyle={styles.avatarLabel} />
          </Pressable>
        }>
          <Menu.Item leadingIcon="account" title="Profile" onPress={() => { setMenuVisible(false); router.push('/profile'); }} />
          <Menu.Item leadingIcon="book-open-page-variant" title="Shippedia" onPress={() => { setMenuVisible(false); router.push('/shippedia'); }} />
          {isAdminDashboardAvailable() && <Menu.Item leadingIcon="tools" title="Admin dashboard" onPress={() => { setMenuVisible(false); router.push('/admin'); }} />}
          <Menu.Item leadingIcon="chart-box-outline" title="Statistics" onPress={() => { setPlaceholder('Statistics'); setMenuVisible(false); }} />
          <Menu.Item leadingIcon="trophy-outline" title="Achievements" onPress={() => { setPlaceholder('Achievements'); setMenuVisible(false); }} />
        </Menu>
        {width >= 600 && <View style={styles.brand}><Icon source="anchor" size={20} color="#0b7776" /><Text style={styles.brandText}>CALL OF PORTS</Text></View>}
        <View style={styles.stats}>
          <Pressable style={styles.badge} accessibilityRole="button" accessibilityLabel={`Open Finance. Balance ${formatEuro(cash)}`} onPress={() => router.push('/finance')}>
            <Text style={styles.caption}>CASH</Text>
            <Text style={styles.value} numberOfLines={1}>{formatEuro(cash)}</Text>
          </Pressable>
          <View style={styles.badge}>
            <Text style={styles.caption}>SIM TIME</Text>
            <Text style={styles.timeValue} numberOfLines={1}>{formatGameClock(elapsedGameHours)}</Text>
          </View>
        </View>
        {routeStatus === 'ready' && hasCompletedWelcome && (
          <View style={styles.timeControlActions}>
            <View style={styles.stepper}>
              <Pressable accessibilityRole="button" accessibilityLabel="Decrease time step" accessibilityState={{ disabled: advanceHours <= 1 }} disabled={advanceHours <= 1} onPress={() => setAdvanceHours((hours) => Math.max(1, hours - 1))} style={styles.stepButton}><Icon source="minus" size={16} color={advanceHours <= 1 ? '#a7bab8' : '#275153'} /></Pressable>
              <Text style={styles.stepValue}>{advanceHours}h</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Increase time step" accessibilityState={{ disabled: advanceHours >= 24 }} disabled={advanceHours >= 24} onPress={() => setAdvanceHours((hours) => Math.min(24, hours + 1))} style={styles.stepButton}><Icon source="plus" size={16} color={advanceHours >= 24 ? '#a7bab8' : '#275153'} /></Pressable>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Advance time by ${advanceHours} hours`} style={styles.advanceButton} onPress={() => advanceTime(advanceHours)}><Icon source="play" size={18} color="#ffffff" /></Pressable>
          </View>
        )}
      </View>
      <Snackbar visible={!!placeholder} onDismiss={() => setPlaceholder('')} duration={2200}>{placeholder} coming soon</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 8 },
  headerRow: { height: 80, flexDirection: 'row', alignItems: 'center', gap: 6 },
  playerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: { backgroundColor: '#dcefed' },
  avatarLabel: { color: '#0b7776', fontSize: 13, fontWeight: '800' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 'auto' },
  brandText: { color: '#142b35', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  stats: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', gap: 4 },
  badge: { flexShrink: 1, alignItems: 'center' },
  caption: { color: '#63777c', fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
  value: { color: '#142b35', fontSize: 13, fontWeight: '800', marginTop: 3 },
  timeValue: { color: '#142b35', fontSize: 10, fontWeight: '700', marginTop: 4 },
  timeControlActions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepper: { height: 40, flexDirection: 'row', alignItems: 'center', backgroundColor: '#e8f2f0', borderRadius: 10 },
  stepButton: { width: 30, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepValue: { color: '#275153', fontSize: 11, fontWeight: '800', minWidth: 21, textAlign: 'center' },
  advanceButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0b7776', borderRadius: 10 },
});
