import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, IconButton, Surface, Text } from 'react-native-paper';
import { useGameStore } from '../game/state/useGameStore';
import { GameplayMap } from '../map/GameplayMap';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', white: '#ffffff' };
const DEFAULT_TIME_ADVANCE_HOURS = 6;

export default function HomeScreen() {
  const routeStatus = useGameStore((state) => state.routeStatus);
  const routeMessage = useGameStore((state) => state.routeMessage);
  const canResetSave = useGameStore((state) => Object.keys(state.routes).length > 0);
  const initializeRoutes = useGameStore((state) => state.initializeRoutes);
  const [advanceHours, setAdvanceHours] = useState(DEFAULT_TIME_ADVANCE_HOURS);
  const vessels = useGameStore((state) => state.vessels);
  const offers = useGameStore((state) => state.offers);
  const homePort = useGameStore((state) => state.homePort);
  const notice = useGameStore((state) => state.notice);
  const advanceTime = useGameStore((state) => state.advanceTime);
  const resetGame = useGameStore((state) => state.resetGame);
  const idlePortIds = new Set(vessels.filter((vessel) => !vessel.activeCargo && vessel.voyageHoursRemaining === null).map((vessel) => vessel.portId));
  const offerOrigins = idlePortIds.size > 0 ? idlePortIds : homePort ? new Set([homePort]) : null;
  const mapOffers = offerOrigins ? offers.filter((offer) => offerOrigins.has(offer.origin)) : offers;
  useEffect(() => { void initializeRoutes(); }, [initializeRoutes]);

  const confirmReset = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('This will erase your saved game on this device. Reset game?')) void resetGame();
      return;
    }
    Alert.alert('Reset game?', 'This will erase your saved game on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset game', style: 'destructive', onPress: () => { void resetGame(); } }]);
  };

  if (routeStatus !== 'ready') {
    return <View style={styles.content}><Text>{routeStatus === 'error' ? routeMessage : 'Loading game…'}</Text>
      {routeStatus === 'error' && <Button onPress={() => void initializeRoutes()}>Retry</Button>}
      {routeStatus === 'error' && canResetSave && <Button onPress={confirmReset}>Reset saved game</Button>}
    </View>;
  }

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <Surface style={styles.timeControl} elevation={0}>
      <View style={styles.timeControlCopy}><Text style={styles.controlCaption}>ADVANCE TIME BY</Text><Text style={styles.controlValue}>{advanceHours} {advanceHours === 1 ? 'hour' : 'hours'}</Text></View>
      <View style={styles.timeControlActions}>
        <IconButton icon="minus" size={18} accessibilityLabel="Decrease time step" disabled={advanceHours <= 1} onPress={() => setAdvanceHours((hours) => Math.max(1, hours - 1))} />
        <IconButton icon="plus" size={18} accessibilityLabel="Increase time step" disabled={advanceHours >= 24} onPress={() => setAdvanceHours((hours) => Math.min(24, hours + 1))} />
        <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} compact onPress={() => advanceTime(advanceHours)}>Advance</Button>
      </View>
    </Surface>
    <GameplayMap offers={mapOffers} selectedOffer={null} />
    {!!routeMessage && <Text>{routeMessage}</Text>}
    <View style={styles.notice}><View style={styles.noticeAccent} /><Text style={styles.noticeText}>{notice}</Text></View>
    <Button mode="text" textColor={palette.muted} onPress={confirmReset}>Reset game</Button>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  timeControl: { backgroundColor: palette.white, borderRadius: 14, paddingVertical: 5, paddingLeft: 13, paddingRight: 7, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeControlCopy: { flexShrink: 1 }, controlCaption: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.1 }, controlValue: { color: palette.ink, fontSize: 14, fontWeight: '800', marginTop: 2 },
  timeControlActions: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  notice: { backgroundColor: '#e3eeec', borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginTop: 12, overflow: 'hidden' },
  noticeAccent: { width: 3, alignSelf: 'stretch', backgroundColor: palette.sea }, noticeText: { color: '#35575a', fontSize: 11, lineHeight: 16, paddingVertical: 10, paddingHorizontal: 11, flex: 1 },
});
