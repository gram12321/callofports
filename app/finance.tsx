import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Surface, Text } from 'react-native-paper';
import { GAME_DAYS_PER_MONTH, GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY, VESSEL_TYPES } from '../game/core/gameConstants';
import { calculateVesselValue } from '../game/core/gameRules';
import type { FinanceTransaction } from '../game/core/gameTypes';
import { useGameStore } from '../game/state/useGameStore';
import { formatEuro, formatNumber } from '../shared/numberFormat';

type Screen = 'income' | 'cashflow';
type Period = 'month' | 'year' | 'all';
const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', white: '#ffffff', green: '#267649', red: '#b63b35' };

function getPeriodStart(hours: number, period: Period): number {
  if (period === 'all') return 0;
  const days = period === 'month' ? GAME_DAYS_PER_MONTH : GAME_DAYS_PER_YEAR;
  return Math.floor(hours / (days * GAME_HOURS_PER_DAY)) * days * GAME_HOURS_PER_DAY;
}

function periodLabel(hours: number, period: Period): string {
  if (period === 'all') return 'All time';
  const days = period === 'month' ? GAME_DAYS_PER_MONTH : GAME_DAYS_PER_YEAR;
  const index = Math.floor(hours / (days * GAME_HOURS_PER_DAY)) + 1;
  return `${period === 'month' ? 'Month' : 'Year'} ${formatNumber(index, { fractionDigits: 0 })}`;
}

function transactionTime(hours: number): string {
  const day = Math.floor(hours / GAME_HOURS_PER_DAY) + 1;
  const year = Math.floor((day - 1) / GAME_DAYS_PER_YEAR) + 1;
  const dayOfYear = (day - 1) % GAME_DAYS_PER_YEAR;
  const month = Math.floor(dayOfYear / GAME_DAYS_PER_MONTH) + 1;
  const dayOfMonth = dayOfYear % GAME_DAYS_PER_MONTH + 1;
  return `Y${year} · M${month} · D${dayOfMonth}`;
}

function Row({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return <View style={styles.row}><Text style={[styles.rowLabel, strong && styles.strong]}>{label}</Text><Text style={[styles.rowValue, strong && styles.strong]}>{formatEuro(value)}</Text></View>;
}

function CashFlowRow({ item }: { item: FinanceTransaction }) {
  const isIncome = item.category === 'income';
  return <Surface style={styles.transaction} elevation={0}>
    <View style={styles.transactionTop}><View style={styles.transactionInfo}><Text style={styles.transactionTitle}>{item.description}</Text><Text style={styles.muted}>{transactionTime(item.elapsedGameHours)} · {isIncome ? 'Income' : 'Capital'}</Text></View><Text style={[styles.amount, { color: isIncome ? palette.green : palette.ink }]}>{item.amount >= 0 ? '+' : '−'}{formatEuro(Math.abs(item.amount))}</Text></View>
    <View style={styles.balanceRow}><Text style={styles.muted}>Cash after transaction</Text><Text style={styles.balance}>{formatEuro(item.cashAfter)}</Text></View>
  </Surface>;
}

export default function FinanceScreen() {
  const [screen, setScreen] = useState<Screen>('income');
  const [period, setPeriod] = useState<Period>('month');
  const cash = useGameStore((state) => state.cash);
  const vessels = useGameStore((state) => state.vessels);
  const transactions = useGameStore((state) => state.financeTransactions);
  const elapsedHours = useGameStore((state) => state.elapsedGameHours);
  const vesselValues = useMemo(() => vessels.map((vessel) => ({ vessel, type: VESSEL_TYPES.find((item) => item.id === vessel.typeId)!, value: calculateVesselValue(vessel, elapsedHours) })), [vessels, elapsedHours]);
  const fleetValue = vesselValues.reduce((sum, item) => sum + item.value, 0);
  const start = getPeriodStart(elapsedHours, period);
  const periodTransactions = transactions.filter((item) => item.elapsedGameHours >= start && item.elapsedGameHours <= elapsedHours);
  const income = periodTransactions.filter((item) => item.category === 'income').reduce((sum, item) => sum + item.amount, 0);
  const depreciation = vesselValues.reduce((sum, item) => sum + Math.round(item.type.price * Math.max(0, Math.min(1, (elapsedHours - item.vessel.purchasedAtHours) / item.type.usefulLifeHours))), 0);
  const periodDepreciation = vesselValues.reduce((sum, item) => {
    const previousAge = Math.max(0, start - item.vessel.purchasedAtHours);
    const currentAge = Math.max(0, elapsedHours - item.vessel.purchasedAtHours);
    const depreciationHours = Math.max(0, Math.min(currentAge, item.type.usefulLifeHours) - Math.min(previousAge, item.type.usefulLifeHours));
    return sum + Math.round(item.type.price * depreciationHours / item.type.usefulLifeHours);
  }, 0);
  const netIncome = income - periodDepreciation;
  const equity = cash + fleetValue;

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <Text style={styles.title}>Company finances</Text>
    <Text style={styles.subtitle}>Assets, operating results, and the company’s cash history</Text>
    <SegmentedButtons style={styles.tabs} value={screen} onValueChange={(value) => setScreen(value as Screen)} buttons={[{ value: 'income', label: 'Income & balance' }, { value: 'cashflow', label: 'Cash flow' }]} />
    {screen === 'income' ? <>
      <SegmentedButtons style={styles.periods} value={period} onValueChange={(value) => setPeriod(value as Period)} buttons={[{ value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }, { value: 'all', label: 'All time' }]} />
      <Text style={styles.periodLabel}>{periodLabel(elapsedHours, period)} · income statement</Text>
      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionTitle}>Income statement</Text>
        <Row label="Cargo delivery income" value={income} />
        <Row label="Operating expenses" value={0} />
        <Row label="Vessel depreciation" value={periodDepreciation} />
        <Row label="Net income" value={netIncome} strong />
      </Surface>
      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionTitle}>Balance sheet</Text>
        <Text style={styles.category}>ASSETS</Text>
        <Row label="Cash" value={cash} />
        <Row label="Vessels (depreciated value)" value={fleetValue} />
        <Row label="Total assets" value={equity} strong />
        <Text style={styles.category}>LIABILITIES & EQUITY</Text>
        <Row label="Liabilities" value={0} />
        <Row label="Company equity" value={equity} strong />
        <Text style={styles.muted}>Accumulated vessel depreciation: {formatEuro(depreciation)}</Text>
      </Surface>
      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionTitle}>Fleet asset values</Text>
        {vesselValues.length ? vesselValues.map(({ vessel, type, value }) => <Row key={vessel.id} label={type.name} value={value} />) : <Text style={styles.muted}>No vessels owned.</Text>}
        <Text style={styles.muted}>Linear depreciation over 20 game years (7,200 days).</Text>
      </Surface>
    </> : <>
      <Text style={styles.periodLabel}>Cash movement · newest first</Text>
      {transactions.length ? [...transactions].reverse().map((item) => <CashFlowRow key={item.id} item={item} />) : <Surface style={styles.card} elevation={0}><Text style={styles.muted}>No transactions recorded yet.</Text></Surface>}
    </>}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background }, content: { padding: 20, paddingBottom: 36, maxWidth: 660, width: '100%', alignSelf: 'center' },
  title: { color: palette.ink, fontSize: 23, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 4, marginBottom: 18 }, tabs: { marginBottom: 14 }, periods: { marginBottom: 10 }, periodLabel: { color: palette.muted, fontSize: 11, fontWeight: '700', marginBottom: 10 },
  card: { width: '100%', backgroundColor: palette.white, borderRadius: 14, padding: 16, marginBottom: 12 }, sectionTitle: { color: palette.ink, fontSize: 15, fontWeight: '800', marginBottom: 13 }, category: { color: palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginTop: 7, marginBottom: 6 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e6eeec' }, rowLabel: { flex: 1, color: palette.muted, fontSize: 12, paddingRight: 8 }, rowValue: { color: palette.ink, fontSize: 12, fontWeight: '600' }, strong: { color: palette.ink, fontWeight: '800' }, muted: { color: palette.muted, fontSize: 10, marginTop: 8 },
  transaction: { backgroundColor: palette.white, borderRadius: 12, padding: 14, marginBottom: 9 }, transactionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }, transactionInfo: { flex: 1, paddingRight: 10 }, transactionTitle: { color: palette.ink, fontSize: 13, fontWeight: '700' }, amount: { fontSize: 13, fontWeight: '800' }, balanceRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#e6eeec', marginTop: 10, paddingTop: 8, flexDirection: 'row', justifyContent: 'space-between' }, balance: { color: palette.ink, fontSize: 11, fontWeight: '700' },
});
