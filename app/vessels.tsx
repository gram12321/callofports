import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Surface, Text } from 'react-native-paper';
import { CARGO_TYPES, PORTS, SHIP_CARGO_CAPACITY_TONS, SHIP_PRICE, VESSEL_SPEED_KMH } from '../game/core/gameConstants';
import { calculateVoyageDurationHours } from '../game/core/voyageCalculations';
import { useGameStore } from '../game/state/useGameStore';
import { formatDurationHours } from '../shared/durationFormat';
import { formatEuro, formatNumber } from '../shared/numberFormat';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', paleSea: '#dcefed', white: '#ffffff' };
const money = (amount: number) => formatEuro(amount);
const formatDay = (hours: number) => `Day ${formatNumber(Math.floor(hours / 24) + 1, { fractionDigits: 0 })}`;

export default function VesselsScreen() {
  const hasShip = useGameStore((state) => state.hasShip);
  const shipPort = useGameStore((state) => state.shipPort);
  const activeCargo = useGameStore((state) => state.activeCargo);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const voyageHoursRemaining = useGameStore((state) => state.voyageHoursRemaining);
  const purchaseShip = useGameStore((state) => state.purchaseShip);
  const depart = useGameStore((state) => state.depart);
  const currentPort = PORTS.find((port) => port.id === shipPort)!;
  const origin = activeCargo ? PORTS.find((port) => port.id === activeCargo.origin) : undefined;
  const destination = activeCargo ? PORTS.find((port) => port.id === activeCargo.destination) : undefined;
  const travelHours = activeCargo ? voyageHoursRemaining ?? calculateVoyageDurationHours(activeCargo.distanceKm) : null;
  const projectedArrival = travelHours === null ? null : elapsedGameHours + travelHours;
  const projectedOnTime = activeCargo && projectedArrival !== null && projectedArrival <= activeCargo.deadlineAtHours;
  const cargo = activeCargo ? CARGO_TYPES.find((item) => item.id === activeCargo.cargoType) : undefined;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <View><Text style={styles.title}>Your vessels</Text><Text style={styles.subtitle}>{hasShip ? 'Fleet overview' : 'Your fleet is ready to grow'}</Text></View>
        <Text style={styles.count}>{hasShip ? '1 VESSEL' : '0 VESSELS'}</Text>
      </View>
      {!hasShip ? (
        <Card style={styles.card} mode="contained"><Card.Content>
          <Text style={styles.name}>Coastal Trader</Text>
          <Text style={styles.meta}>Starter cargo vessel · {formatNumber(SHIP_CARGO_CAPACITY_TONS)} t capacity · {VESSEL_SPEED_KMH} km/h</Text>
          <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.button} onPress={purchaseShip}>Buy vessel · {money(SHIP_PRICE)}</Button>
        </Card.Content></Card>
      ) : (
        <Card style={styles.card} mode="contained"><Card.Content>
          <View style={styles.vesselHeading}>
            <View style={styles.shipIcon}><Text style={styles.shipEmoji}>🚢</Text></View>
            <View style={styles.vesselName}><Text style={styles.name}>Coastal Trader</Text><Text style={styles.meta}>{voyageHoursRemaining === null ? `In ${currentPort.city}` : 'Underway'} · {formatNumber(SHIP_CARGO_CAPACITY_TONS)} t capacity · {VESSEL_SPEED_KMH} km/h</Text></View>
            <View style={[styles.status, voyageHoursRemaining !== null && styles.underway]} />
          </View>
          <Surface style={styles.detailPanel} elevation={0}>
            <Text style={styles.label}>CURRENT ROUTE</Text>
            <Text style={styles.value}>{activeCargo ? `${origin?.city} → ${destination?.city}` : `${currentPort.city} · In port`}</Text>
            <View style={styles.metrics}>
              <View style={styles.metric}><Text style={styles.label}>TIME TO ARRIVAL</Text><Text style={styles.metricValue}>{travelHours === null ? '—' : formatDurationHours(travelHours)}</Text></View>
              <View style={styles.metric}><Text style={styles.label}>LAST DAY OF DELIVERY</Text><Text style={styles.metricValue}>{activeCargo ? formatDay(activeCargo.deadlineAtHours) : '—'}</Text></View>
            </View>
            {activeCargo && projectedArrival !== null && (
              <View style={[styles.deliveryStatus, projectedOnTime ? styles.onTime : styles.late]}>
                <Text style={styles.deliveryStatusText}>{projectedOnTime ? 'Projected on time' : 'Projected late'}</Text>
                <Text style={styles.deliveryDay}>Arrival: {formatDay(projectedArrival)}</Text>
              </View>
            )}
            <View style={styles.metrics}>
              <View style={styles.metric}><Text style={styles.label}>SPEED</Text><Text style={styles.metricValue}>{VESSEL_SPEED_KMH} km/h</Text></View>
              <View style={styles.metric}><Text style={styles.label}>CARGO CAPACITY</Text><Text style={styles.metricValue}>{formatNumber(SHIP_CARGO_CAPACITY_TONS)} t</Text></View>
            </View>
          </Surface>
          <View style={styles.cargoPanel}>
            <Text style={styles.label}>CURRENT CARGO</Text>
            <Text style={styles.value}>{cargo?.name ?? 'Empty hold'}</Text>
            <Text style={styles.meta}>{activeCargo ? `${formatNumber(activeCargo.amountTons)} t aboard` : 'No cargo loaded'}</Text>
          </View>
          {activeCargo && voyageHoursRemaining === null && <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.button} onPress={depart}>Depart for {destination?.city}</Button>}
        </Card.Content></Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }, title: { color: palette.ink, fontSize: 22, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 3 }, count: { color: palette.sea, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  card: { backgroundColor: palette.white, borderRadius: 14 }, vesselHeading: { flexDirection: 'row', alignItems: 'center' }, shipIcon: { height: 43, width: 43, borderRadius: 12, backgroundColor: palette.paleSea, justifyContent: 'center', alignItems: 'center' }, shipEmoji: { fontSize: 22 }, vesselName: { flex: 1, marginLeft: 12 }, name: { color: palette.ink, fontSize: 16, fontWeight: '800' }, meta: { color: palette.muted, fontSize: 11, marginTop: 4 }, status: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#8d9898' }, underway: { backgroundColor: '#d79226' },
  detailPanel: { backgroundColor: '#f1f6f5', borderRadius: 11, padding: 13, marginTop: 16 }, label: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, value: { color: palette.ink, fontSize: 14, fontWeight: '700', marginTop: 5 }, metrics: { flexDirection: 'row', gap: 12, marginTop: 14 }, metric: { flex: 1 }, metricValue: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 5 }, deliveryStatus: { borderRadius: 9, padding: 10, marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, onTime: { backgroundColor: '#e5f4e9' }, late: { backgroundColor: '#fae9e6' }, deliveryStatusText: { color: palette.ink, fontSize: 11, fontWeight: '800' }, deliveryDay: { color: palette.ink, fontSize: 10 }, cargoPanel: { borderTopWidth: 1, borderTopColor: '#e8efed', marginTop: 16, paddingTop: 14 }, button: { borderRadius: 10, marginTop: 16 },
});
