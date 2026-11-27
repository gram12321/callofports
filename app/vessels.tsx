import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Surface, Text } from 'react-native-paper';
import { CARGO_TYPES, PORTS, VESSEL_TYPES } from '../game/core/gameConstants';
import { calculateVoyageDurationHours } from '../game/core/voyageCalculations';
import { useGameStore } from '../game/state/useGameStore';
import { formatDurationHours } from '../shared/durationFormat';
import { formatEuro, formatNumber } from '../shared/numberFormat';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', paleSea: '#dcefed', white: '#ffffff' };
const money = (amount: number) => formatEuro(amount);
const formatDay = (hours: number) => `Day ${formatNumber(Math.floor(hours / 24) + 1, { fractionDigits: 0 })}`;

export default function VesselsScreen() {
  const cash = useGameStore((state) => state.cash);
  const homePort = useGameStore((state) => state.homePort);
  const vessels = useGameStore((state) => state.vessels);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const purchaseVessel = useGameStore((state) => state.purchaseVessel);
  const depart = useGameStore((state) => state.depart);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <View><Text style={styles.title}>Your fleet</Text><Text style={styles.subtitle}>Buy vessels and manage each voyage</Text></View>
        <Text style={styles.count}>{formatNumber(vessels.length)} VESSELS</Text>
      </View>

      <Text style={styles.sectionTitle}>Purchase a vessel</Text>
      {VESSEL_TYPES.map((type) => (
        <Card key={type.id} style={styles.card} mode="contained"><Card.Content>
          <Text style={styles.name}>{type.name}</Text>
          <Text style={styles.meta}>{type.speedKmh} km/h · {formatNumber(type.capacityTons)} t capacity</Text>
          <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.button} disabled={!homePort || cash < type.price} onPress={() => purchaseVessel(type.id)}>
            Buy vessel · {money(type.price)}
          </Button>
          {!homePort && <Text style={styles.purchaseHint}>Set a home port in your Profile before buying vessels.</Text>}
        </Card.Content></Card>
      ))}

      <Text style={styles.sectionTitle}>Owned vessels</Text>
      {vessels.length === 0 ? (
        <Text style={styles.empty}>Your fleet is empty. Buy your first vessel to get started.</Text>
      ) : vessels.map((vessel) => {
        const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
        const port = PORTS.find((item) => item.id === vessel.portId)!;
        const cargo = vessel.activeCargo;
        const destination = cargo ? PORTS.find((item) => item.id === cargo.destination) : undefined;
        const cargoType = cargo ? CARGO_TYPES.find((item) => item.id === cargo.cargoType) : undefined;
        const travelHours = cargo ? vessel.voyageHoursRemaining ?? calculateVoyageDurationHours(cargo.distanceKm, type.speedKmh) : null;
        const projectedArrival = travelHours === null ? null : elapsedGameHours + travelHours;
        const projectedOnTime = cargo && projectedArrival !== null && projectedArrival <= cargo.deadlineAtHours;
        const vesselIndex = vessels.filter((item) => item.typeId === vessel.typeId).findIndex((item) => item.id === vessel.id) + 1;
        return (
          <Card key={vessel.id} style={styles.card} mode="contained"><Card.Content>
            <View style={styles.vesselHeading}>
              <View style={[styles.shipIcon, { backgroundColor: `#${type.color.toString(16).padStart(6, '0')}` }]}><Text style={styles.shipEmoji}>🚢</Text></View>
              <View style={styles.vesselName}><Text style={styles.name}>{type.name} #{vesselIndex}</Text><Text style={styles.meta}>{vessel.voyageHoursRemaining !== null ? 'Underway' : cargo ? `Loaded in ${port.city}` : `Idle in ${port.city}`}</Text></View>
              <View style={[styles.status, vessel.voyageHoursRemaining !== null && styles.underway]} />
            </View>
            <Surface style={styles.detailPanel} elevation={0}>
              <Text style={styles.label}>CURRENT ROUTE</Text>
              <Text style={styles.value}>{cargo ? `${port.city} → ${destination?.city}` : `${port.city} · In port`}</Text>
              <View style={styles.metrics}>
                <View style={styles.metric}><Text style={styles.label}>TIME TO ARRIVAL</Text><Text style={styles.metricValue}>{travelHours === null ? '—' : formatDurationHours(travelHours)}</Text></View>
                <View style={styles.metric}><Text style={styles.label}>DELIVERY DEADLINE</Text><Text style={styles.metricValue}>{cargo ? formatDay(cargo.deadlineAtHours) : '—'}</Text></View>
              </View>
              {cargo && projectedArrival !== null && (
                <View style={[styles.deliveryStatus, projectedOnTime ? styles.onTime : styles.late]}>
                  <Text style={styles.deliveryStatusText}>{projectedOnTime ? 'Projected on time' : 'Projected late'}</Text>
                  <Text style={styles.deliveryDay}>Arrival: {formatDay(projectedArrival)}</Text>
                </View>
              )}
              <View style={styles.metrics}>
                <View style={styles.metric}><Text style={styles.label}>SPEED</Text><Text style={styles.metricValue}>{type.speedKmh} km/h</Text></View>
                <View style={styles.metric}><Text style={styles.label}>CARGO CAPACITY</Text><Text style={styles.metricValue}>{formatNumber(type.capacityTons)} t</Text></View>
              </View>
            </Surface>
            <View style={styles.cargoPanel}>
              <Text style={styles.label}>CURRENT CARGO</Text>
              <Text style={styles.value}>{cargoType?.name ?? 'Empty hold'}</Text>
              <Text style={styles.meta}>{cargo ? `${formatNumber(cargo.amountTons)} t aboard` : 'No cargo loaded'}</Text>
            </View>
            {cargo && vessel.voyageHoursRemaining === null && <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.button} onPress={() => depart(vessel.id)}>Depart for {destination?.city}</Button>}
          </Card.Content></Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }, title: { color: palette.ink, fontSize: 22, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 3 }, count: { color: palette.sea, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  card: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 10 }, label: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, homePortButton: { alignSelf: 'flex-start', marginTop: 10 }, sectionTitle: { color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 14, marginBottom: 10 }, name: { color: palette.ink, fontSize: 16, fontWeight: '800' }, meta: { color: palette.muted, fontSize: 11, marginTop: 4 }, purchaseHint: { color: palette.muted, fontSize: 10, marginTop: 5 }, empty: { color: palette.muted, fontSize: 12, marginBottom: 16 },
  vesselHeading: { flexDirection: 'row', alignItems: 'center' }, shipIcon: { height: 43, width: 43, borderRadius: 12, justifyContent: 'center', alignItems: 'center' }, shipEmoji: { fontSize: 22 }, vesselName: { flex: 1, marginLeft: 12 }, status: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#8d9898' }, underway: { backgroundColor: '#d79226' },
  detailPanel: { backgroundColor: '#f1f6f5', borderRadius: 11, padding: 13, marginTop: 16 }, value: { color: palette.ink, fontSize: 14, fontWeight: '700', marginTop: 5 }, metrics: { flexDirection: 'row', gap: 12, marginTop: 14 }, metric: { flex: 1 }, metricValue: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 5 }, deliveryStatus: { borderRadius: 9, padding: 10, marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, onTime: { backgroundColor: '#e5f4e9' }, late: { backgroundColor: '#fae9e6' }, deliveryStatusText: { color: palette.ink, fontSize: 11, fontWeight: '800' }, deliveryDay: { color: palette.ink, fontSize: 10 }, cargoPanel: { borderTopWidth: 1, borderTopColor: '#e8efed', marginTop: 16, paddingTop: 14 }, button: { borderRadius: 10, marginTop: 16 },
});
