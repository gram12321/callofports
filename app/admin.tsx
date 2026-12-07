import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { useGameStore } from '../game/state/useGameStore';
import { isValidCashAddition } from '../game/core/finance/financeOperations';
import { formatEuro } from '../shared/numberFormat';
import { isAdminDashboardAvailable } from '../ui/adminAccess';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', white: '#ffffff' };

export default function AdminScreen() {
  const cash = useGameStore((state) => state.cash);
  const notice = useGameStore((state) => state.notice);
  const addCash = useGameStore((state) => state.addCash);
  const [amount, setAmount] = useState('100000');
  const parsedAmount = Number(amount);
  const validAmount = isValidCashAddition(cash, parsedAmount);

  if (!isAdminDashboardAvailable()) return null;

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View style={styles.heading}><Text style={styles.title}>Admin dashboard</Text><Text style={styles.subtitle}>Development tools for the current local game</Text></View>
    <Card style={styles.card} mode="contained"><Card.Content>
      <Text style={styles.label}>PLAYER BALANCE</Text>
      <Text style={styles.balance}>{formatEuro(cash)}</Text>
      <TextInput mode="outlined" label="Amount to add (€)" accessibilityLabel="Amount to add in euros" keyboardType="number-pad" value={amount} onChangeText={setAmount} style={styles.input} />
      <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} disabled={!validAmount} style={styles.button} onPress={() => addCash(parsedAmount)}>Add to balance</Button>
      <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text>
    </Card.Content></Card>
  </ScrollView>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' }, heading: { marginBottom: 14 }, title: { color: palette.ink, fontSize: 22, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 3 }, card: { backgroundColor: palette.white, borderRadius: 14 }, label: { color: palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, balance: { color: palette.ink, fontSize: 22, fontWeight: '800', marginTop: 5 }, input: { marginTop: 14, backgroundColor: palette.white }, button: { borderRadius: 9, marginTop: 12 }, notice: { color: palette.muted, fontSize: 11, marginTop: 12 } });
