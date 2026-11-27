import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, IconButton, Surface, Text } from 'react-native-paper';
import { CARGO_TYPES, PORTS, SHIP_PRICE, VESSEL_SPEED_KMH } from '../game/core/gameConstants';
import { calculateVoyageDurationHours } from '../game/core/voyageCalculations';
import { useGameStore } from '../game/state/useGameStore';
import { CargoBoard, TopBar } from '../ui';
import { GameplayMap } from '../map/GameplayMap';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', paleSea: '#dcefed', gold: '#f2b653', white: '#ffffff' };
const DEFAULT_TIME_ADVANCE_HOURS = 6;
const money = (amount: number) => `€${amount.toLocaleString()}`;
const formatDuration = (hours: number) => {
  const totalMinutes = Math.ceil(hours * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return [wholeHours ? `${wholeHours}h` : '', minutes ? `${minutes}m` : ''].filter(Boolean).join(' ') || '0m';
};
const formatDeadlineDuration = (hours: number) => {
  const total = Math.ceil(Math.max(0, hours));
  const days = Math.floor(total / 24);
  const remainingHours = total % 24;
  return [days ? `${days}d` : '', remainingHours ? `${remainingHours}h` : ''].filter(Boolean).join(' ') || '0h';
};

export default function IndexScreen() {
  const routeStatus = useGameStore((state) => state.routeStatus);
  const routeMessage = useGameStore((state) => state.routeMessage);
  const canResetSave = useGameStore((state) => Object.keys(state.routes).length > 0);
  const initializeRoutes = useGameStore((state) => state.initializeRoutes);
  useEffect(() => { void initializeRoutes(); }, [initializeRoutes]);
  const [advanceHours, setAdvanceHours] = useState(DEFAULT_TIME_ADVANCE_HOURS);
  const cash = useGameStore((state) => state.cash);
  const hasShip = useGameStore((state) => state.hasShip);
  const shipPort = useGameStore((state) => state.shipPort);
  const offers = useGameStore((state) => state.offers);
  const activeCargo = useGameStore((state) => state.activeCargo);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const voyageHoursRemaining = useGameStore((state) => state.voyageHoursRemaining);
  const notice = useGameStore((state) => state.notice);
  const purchaseShip = useGameStore((state) => state.purchaseShip);
  const takeCargo = useGameStore((state) => state.takeCargo);
  const depart = useGameStore((state) => state.depart);
  const advanceTime = useGameStore((state) => state.advanceTime);
  const resetGame = useGameStore((state) => state.resetGame);
  const confirmReset = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('This will erase your saved game on this device. Reset game?')) void resetGame();
      return;
    }
    Alert.alert('Reset game?', 'This will erase your saved game on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset game', style: 'destructive', onPress: () => { void resetGame(); } }]);
  };
  const currentPort = PORTS.find((port) => port.id === shipPort)!;
  const destination = activeCargo ? PORTS.find((port) => port.id === activeCargo.destination) : undefined;
  const activeDeadlineHours = activeCargo ? activeCargo.deadlineAtHours - elapsedGameHours : 0;
  const activeTravelHours = activeCargo ? voyageHoursRemaining ?? calculateVoyageDurationHours(activeCargo.distanceKm) : 0;
  const projectedLate = Boolean(activeCargo && elapsedGameHours + activeTravelHours > activeCargo.deadlineAtHours);

  if (routeStatus !== 'ready') {
    return (
      <View style={styles.content}>
        <Text>{routeStatus === 'error' ? routeMessage : 'Preparing sea routes?'}</Text>
        {routeStatus === 'error' && <Button onPress={() => void initializeRoutes()}>Retry</Button>}
        {routeStatus === 'error' && canResetSave && <Button onPress={confirmReset}>Reset saved game</Button>}
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TopBar cash={cash} elapsedGameHours={elapsedGameHours} />
      <Surface style={styles.timeControl} elevation={0}>
        <View style={styles.timeControlCopy}><Text style={styles.controlCaption}>ADVANCE TIME BY</Text><Text style={styles.controlValue}>{advanceHours} {advanceHours === 1 ? 'hour' : 'hours'}</Text></View>
        <View style={styles.timeControlActions}>
          <IconButton icon="minus" size={18} accessibilityLabel="Decrease time step" disabled={advanceHours <= 1} onPress={() => setAdvanceHours((hours) => Math.max(1, hours - 1))} />
          <IconButton icon="plus" size={18} accessibilityLabel="Increase time step" disabled={advanceHours >= 24} onPress={() => setAdvanceHours((hours) => Math.min(24, hours + 1))} />
          <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} compact onPress={() => advanceTime(advanceHours)}>Advance</Button>
        </View>
      </Surface>
      <GameplayMap />
      {!!routeMessage && <Text>{routeMessage}</Text>}
      <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>Your vessel</Text><Text style={styles.sectionHint}>One ship. Endless routes.</Text></View><Text style={styles.stepLabel}>{hasShip ? 'READY' : 'STEP 01'}</Text></View>
      <Card style={styles.shipCard} mode="contained"><Card.Content style={styles.shipContent}>
        <View style={styles.shipIcon}><Text style={styles.shipEmoji}>🚢</Text></View>
        <View style={styles.shipInfo}><Text style={styles.shipName}>Coastal Trader</Text><Text style={styles.shipDetails}>{hasShip ? `${voyageHoursRemaining === null ? `At ${currentPort.city}` : 'Underway'} · ` : 'Starter cargo vessel · '}2,000 t · {VESSEL_SPEED_KMH} km/h</Text></View>
        {hasShip ? <View style={styles.statusDot} /> : <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} compact onPress={purchaseShip}>{money(SHIP_PRICE)}</Button>}
      </Card.Content></Card>
      {activeCargo && (
        <Card style={styles.cargoCard} mode="contained"><Card.Content>
          <View style={styles.cargoTop}><View style={styles.cargoTypePill}><Text style={styles.cargoTypeText}>{CARGO_TYPES.find((cargo) => cargo.id === activeCargo.cargoType)?.name.toUpperCase()}</Text></View><View style={styles.payoutBlock}><Text style={styles.payoutLabel}>PICKUP QUOTE</Text><Text style={styles.payout}>{money(activeCargo.payout)}</Text></View></View>
          <View style={styles.destinationRow}><View style={styles.destinationPin} /><View style={styles.destinationDetails}><Text style={styles.destinationLabel}>DELIVER TO</Text><Text style={styles.destination}>{destination?.city} · {destination?.terminal}</Text></View><Text style={styles.distance}>{activeCargo.distanceKm.toFixed(1)} km</Text></View>
          <View style={styles.voyageInfo}><Text style={styles.voyageLabel}>VESSEL SPEED</Text><Text style={styles.voyageValue}>{VESSEL_SPEED_KMH} km/h</Text><Text style={styles.voyageLabel}>{voyageHoursRemaining === null ? 'ESTIMATED TRAVEL' : 'TIME TO ARRIVAL'}</Text><Text style={styles.voyageValue}>{formatDuration(voyageHoursRemaining ?? calculateVoyageDurationHours(activeCargo.distanceKm))}</Text></View>
          <View style={styles.deadlineInfo}>
            <Text style={styles.voyageLabel}>DELIVERY DEADLINE</Text>
            <Text style={[styles.deadlineValue, (activeDeadlineHours <= 0 || projectedLate) && styles.deadlineRisk]}>
              {activeDeadlineHours <= 0 ? `Overdue by ${formatDeadlineDuration(-activeDeadlineHours)}` : `${formatDeadlineDuration(activeDeadlineHours)} remaining`}
            </Text>
            {(activeDeadlineHours <= 0 || projectedLate) && <Text style={styles.deadlineHint}>Late delivery reduces the final payout, down to zero after {formatDeadlineDuration(activeCargo.decayPeriodHours)} past the deadline.</Text>}
          </View>
          {voyageHoursRemaining === null && <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.actionButton} contentStyle={styles.actionContent} onPress={depart}>Depart for {destination?.city}</Button>}
          {voyageHoursRemaining !== null && <Text style={styles.sailingHint}>Advance simulation time to move the vessel. Payment arrives at the destination.</Text>}
        </Card.Content></Card>
      )}
      <CargoBoard currentPort={shipPort} offers={offers} hasShip={hasShip} hasActiveCargo={activeCargo !== null} elapsedGameHours={elapsedGameHours} onAccept={takeCargo} />
      <View style={styles.notice}><View style={styles.noticeAccent} /><Text style={styles.noticeText}>{notice}</Text></View>
      <Button mode="text" textColor={palette.muted} onPress={confirmReset}>Reset game</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  timeControl: { backgroundColor: palette.white, borderRadius: 14, paddingVertical: 5, paddingLeft: 13, paddingRight: 7, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, timeControlCopy: { flexShrink: 1 }, controlCaption: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.1 }, controlValue: { color: palette.ink, fontSize: 14, fontWeight: '800', marginTop: 2 }, timeControlActions: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 }, sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: '800', letterSpacing: -0.3 }, sectionHint: { color: palette.muted, fontSize: 12, marginTop: 3 }, stepLabel: { color: palette.sea, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  shipCard: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 24 }, shipContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 }, shipIcon: { height: 43, width: 43, borderRadius: 12, backgroundColor: palette.paleSea, justifyContent: 'center', alignItems: 'center' }, shipEmoji: { fontSize: 22 }, shipInfo: { flex: 1, marginLeft: 12 }, shipName: { color: palette.ink, fontSize: 14, fontWeight: '800' }, shipDetails: { color: palette.muted, fontSize: 11, marginTop: 3 }, statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.sea },
  cargoCard: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 10 }, cargoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, cargoTypePill: { backgroundColor: '#f1f4f2', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8 }, cargoTypeText: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, payoutBlock: { alignItems: 'flex-end' }, payoutLabel: { color: palette.muted, fontSize: 7, fontWeight: '800', letterSpacing: 1 }, payout: { color: palette.sea, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 }, destinationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 }, destinationPin: { height: 9, width: 9, borderRadius: 5, borderWidth: 2, borderColor: palette.sea, marginRight: 10 }, destinationDetails: { flex: 1 }, destinationLabel: { color: palette.muted, fontSize: 8, letterSpacing: 1.2, fontWeight: '700' }, destination: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 3 }, distance: { color: palette.muted, fontSize: 9, letterSpacing: 1, fontWeight: '700' }, divider: { backgroundColor: '#e8efed', marginTop: 15 }, actionButton: { borderColor: '#c5dcda', borderRadius: 10, marginTop: 12 }, actionContent: { minHeight: 43 }, voyageInfo: { backgroundColor: '#f1f6f5', borderRadius: 10, padding: 11, marginTop: 14 }, voyageLabel: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, voyageValue: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 3, marginBottom: 9 }, deadlineInfo: { backgroundColor: '#fff8e9', borderRadius: 10, padding: 11, marginTop: 9 }, deadlineValue: { color: palette.ink, fontSize: 13, fontWeight: '800', marginTop: 3 }, deadlineRisk: { color: '#a34735' }, deadlineHint: { color: '#8a5142', fontSize: 10, lineHeight: 14, marginTop: 4 }, sailingHint: { color: palette.sea, fontSize: 11, lineHeight: 16, marginTop: 14 },
  notice: { backgroundColor: '#e3eeec', borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginTop: 6, overflow: 'hidden' }, noticeAccent: { width: 3, alignSelf: 'stretch', backgroundColor: palette.sea }, noticeText: { color: '#35575a', fontSize: 11, lineHeight: 16, paddingVertical: 10, paddingHorizontal: 11, flex: 1 }, footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 23, gap: 8 }, footerText: { color: '#819194', fontSize: 8, letterSpacing: 1.4, fontWeight: '700' }, footerDot: { color: palette.gold, fontSize: 14 },
});
