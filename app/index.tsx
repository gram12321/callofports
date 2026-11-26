import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Surface, Text } from 'react-native-paper';
import { CARGO_TYPES, PORTS, SHIP_PRICE } from '../game/core/gameConstants';
import { useGameStore } from '../game/state/useGameStore';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', paleSea: '#dcefed', gold: '#f2b653', white: '#ffffff' };
const money = (amount: number) => `€${amount.toLocaleString()}`;

export default function IndexScreen() {
  const cash = useGameStore((state) => state.cash);
  const hasShip = useGameStore((state) => state.hasShip);
  const shipPort = useGameStore((state) => state.shipPort);
  const offers = useGameStore((state) => state.offers);
  const activeCargo = useGameStore((state) => state.activeCargo);
  const notice = useGameStore((state) => state.notice);
  const purchaseShip = useGameStore((state) => state.purchaseShip);
  const takeCargo = useGameStore((state) => state.takeCargo);
  const sail = useGameStore((state) => state.sail);
  const currentPort = PORTS.find((port) => port.id === shipPort)!;
  const destination = activeCargo ? PORTS.find((port) => port.id === activeCargo.destination) : undefined;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View><Text style={styles.brand}>CALL OF PORTS</Text><Text style={styles.subtitle}>SHORT SEA SHIPPING</Text></View>
        <Surface style={styles.cashBadge} elevation={0}><Text style={styles.cashCaption}>CASH</Text><Text style={styles.cashValue}>{money(cash)}</Text></Surface>
      </View>
      <Surface style={styles.hero} elevation={0}>
        <View style={styles.heroTop}><Text style={styles.eyebrow}>NORTH SEA · EUROPE</Text><Text style={styles.heroMark}>↗</Text></View>
        <Text style={styles.heroTitle}>Every voyage{ '\n' }starts with a cargo.</Text>
        <Text style={styles.heroCopy}>Build your shipping business one delivery at a time.</Text>
        <View style={styles.routeLine}><View style={styles.routeDot} /><View style={styles.routeDash} /><Text style={styles.routeText}>{currentPort.city.toUpperCase()} HARBOUR</Text></View>
      </Surface>
      <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>Your vessel</Text><Text style={styles.sectionHint}>One ship. Endless routes.</Text></View><Text style={styles.stepLabel}>{hasShip ? 'READY' : 'STEP 01'}</Text></View>
      <Card style={styles.shipCard} mode="contained"><Card.Content style={styles.shipContent}>
        <View style={styles.shipIcon}><Text style={styles.shipEmoji}>🚢</Text></View>
        <View style={styles.shipInfo}><Text style={styles.shipName}>Coastal Trader</Text><Text style={styles.shipDetails}>{hasShip ? `At ${currentPort.city}` : 'Starter cargo vessel · 2,000 t'}</Text></View>
        {hasShip ? <View style={styles.statusDot} /> : <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} compact onPress={purchaseShip}>{money(SHIP_PRICE)}</Button>}
      </Card.Content></Card>
      <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>{activeCargo ? 'Current contract' : 'Cargo board'}</Text><Text style={styles.sectionHint}>{activeCargo ? 'Your cargo is ready to sail.' : `Available at ${currentPort.city}`}</Text></View><View style={styles.offerCount}><Text style={styles.offerCountText}>{activeCargo ? 'LOADED' : 'LIVE OFFERS'}</Text></View></View>
      {activeCargo ? (
        <Card style={styles.cargoCard} mode="contained"><Card.Content>
          <View style={styles.cargoTop}><View style={styles.cargoTypePill}><Text style={styles.cargoTypeText}>{CARGO_TYPES.find((cargo) => cargo.id === activeCargo.cargoType)?.name.toUpperCase()}</Text></View><Text style={styles.payout}>{money(activeCargo.payout)}</Text></View>
          <View style={styles.destinationRow}><View style={styles.destinationPin} /><View><Text style={styles.destinationLabel}>DELIVER TO</Text><Text style={styles.destination}>{destination?.city} · {destination?.terminal}</Text></View></View>
          <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.actionButton} contentStyle={styles.actionContent} onPress={sail}>Set sail & deliver</Button>
        </Card.Content></Card>
      ) : offers.filter((offer) => offer.origin === shipPort).map((offer) => {
        const target = PORTS.find((port) => port.id === offer.destination)!;
        const cargo = CARGO_TYPES.find((item) => item.id === offer.cargoType)!;
        return <Card key={offer.id} style={styles.cargoCard} mode="contained"><Card.Content>
          <View style={styles.cargoTop}><View style={styles.cargoTypePill}><Text style={styles.cargoTypeText}>{cargo.name.toUpperCase()}</Text></View><Text style={styles.payout}>{money(offer.payout)}</Text></View>
          <View style={styles.destinationRow}><View style={styles.destinationPin} /><View style={styles.destinationDetails}><Text style={styles.destinationLabel}>DELIVER TO</Text><Text style={styles.destination}>{target.city} · {target.terminal}</Text></View><Text style={styles.distance}>{offer.distanceNm} NM</Text></View>
          <Divider style={styles.divider} />
          <Button mode="outlined" textColor={palette.sea} style={styles.actionButton} contentStyle={styles.actionContent} disabled={!hasShip} onPress={() => takeCargo(offer.id)}>{hasShip ? 'Accept contract' : 'Buy a ship to accept'}</Button>
        </Card.Content></Card>;
      })}
      <View style={styles.notice}><View style={styles.noticeAccent} /><Text style={styles.noticeText}>{notice}</Text></View>
      <View style={styles.footer}><Text style={styles.footerText}>ROTTERDAM</Text><Text style={styles.footerDot}>·</Text><Text style={styles.footerText}>ANTWERP</Text><Text style={styles.footerDot}>·</Text><Text style={styles.footerText}>HAMBURG</Text></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, brand: { color: palette.ink, fontSize: 16, fontWeight: '900', letterSpacing: 2.2 }, subtitle: { color: palette.muted, fontSize: 9, fontWeight: '700', letterSpacing: 2, marginTop: 3 },
  cashBadge: { backgroundColor: palette.white, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 13, alignItems: 'flex-end' }, cashCaption: { color: palette.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1.5 }, cashValue: { color: palette.ink, fontSize: 17, fontWeight: '800', marginTop: 1 },
  hero: { backgroundColor: palette.ink, borderRadius: 18, padding: 20, marginBottom: 25, overflow: 'hidden' }, heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eyebrow: { color: '#b9d3d1', backgroundColor: '#28434b', overflow: 'hidden', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 9, fontSize: 9, letterSpacing: 1.5, fontWeight: '700' }, heroMark: { color: palette.gold, fontSize: 22, fontWeight: '300' },
  heroTitle: { color: palette.white, fontSize: 31, lineHeight: 36, letterSpacing: -0.8, fontWeight: '800', marginTop: 20 }, heroCopy: { color: '#bbcdce', fontSize: 13, lineHeight: 19, marginTop: 9 }, routeLine: { flexDirection: 'row', alignItems: 'center', marginTop: 20 }, routeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.gold }, routeDash: { width: 22, borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#728b90', marginHorizontal: 8 }, routeText: { color: '#d5e1df', fontSize: 9, letterSpacing: 1.4, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 }, sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: '800', letterSpacing: -0.3 }, sectionHint: { color: palette.muted, fontSize: 12, marginTop: 3 }, stepLabel: { color: palette.sea, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  shipCard: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 24 }, shipContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 }, shipIcon: { height: 43, width: 43, borderRadius: 12, backgroundColor: palette.paleSea, justifyContent: 'center', alignItems: 'center' }, shipEmoji: { fontSize: 22 }, shipInfo: { flex: 1, marginLeft: 12 }, shipName: { color: palette.ink, fontSize: 14, fontWeight: '800' }, shipDetails: { color: palette.muted, fontSize: 11, marginTop: 3 }, statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.sea }, offerCount: { backgroundColor: palette.paleSea, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8 }, offerCountText: { color: palette.sea, fontSize: 8, letterSpacing: 1, fontWeight: '800' },
  cargoCard: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 10 }, cargoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, cargoTypePill: { backgroundColor: '#f1f4f2', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8 }, cargoTypeText: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, payout: { color: palette.sea, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 }, destinationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 }, destinationPin: { height: 9, width: 9, borderRadius: 5, borderWidth: 2, borderColor: palette.sea, marginRight: 10 }, destinationDetails: { flex: 1 }, destinationLabel: { color: palette.muted, fontSize: 8, letterSpacing: 1.2, fontWeight: '700' }, destination: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 3 }, distance: { color: palette.muted, fontSize: 9, letterSpacing: 1, fontWeight: '700' }, divider: { backgroundColor: '#e8efed', marginTop: 15 }, actionButton: { borderColor: '#c5dcda', borderRadius: 10, marginTop: 12 }, actionContent: { minHeight: 43 },
  notice: { backgroundColor: '#e3eeec', borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginTop: 6, overflow: 'hidden' }, noticeAccent: { width: 3, alignSelf: 'stretch', backgroundColor: palette.sea }, noticeText: { color: '#35575a', fontSize: 11, lineHeight: 16, paddingVertical: 10, paddingHorizontal: 11, flex: 1 }, footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 23, gap: 8 }, footerText: { color: '#819194', fontSize: 8, letterSpacing: 1.4, fontWeight: '700' }, footerDot: { color: palette.gold, fontSize: 14 },
});
