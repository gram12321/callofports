import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Surface, Text, TextInput } from 'react-native-paper';
import { PORTS } from '../game/core/gameConstants';
import type { PortId } from '../game/core/gameTypes';
import { useGameStore } from '../game/state/useGameStore';
import { HomePortPicker } from '../ui/HomePortPicker';

export default function WelcomeScreen() {
  const completeWelcome = useGameStore((state) => state.completeWelcome);
  const [companyName, setCompanyName] = useState('');
  const [homePort, setHomePort] = useState<PortId | null>(null);
  const selectedPort = PORTS.find((port) => port.id === homePort);
  const ready = companyName.trim().length > 0 && homePort !== null;

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>CALL OF PORTS · SHORT SEA SHIPPING</Text>
    <Text style={styles.title}>Build your shipping company</Text>
    <Text style={styles.copy}>Take cargo contracts, grow your fleet, and deliver goods across the world. Start by naming your company and choosing the port where your fleet will call home.</Text>
    <Surface style={styles.card} elevation={0}>
      <Text style={styles.label}>COMPANY NAME</Text>
      <TextInput mode="outlined" value={companyName} onChangeText={setCompanyName} maxLength={40} placeholder="For example, Northstar Shipping" style={styles.input} accessibilityLabel="Company name" />
      <Text style={[styles.label, styles.portLabel]}>HOME PORT</Text>
      <Text style={styles.hint}>New vessels will be stationed here. You can change this later in your Profile.</Text>
      <View style={styles.picker}><HomePortPicker homePort={homePort} locked={false} onSelect={setHomePort} /></View>
      {selectedPort && <Text style={styles.selected}>{selectedPort.city}, {selectedPort.country}</Text>}
      <Button mode="contained" buttonColor="#0b7776" textColor="#ffffff" disabled={!ready} style={styles.button} onPress={() => homePort && completeWelcome(companyName, homePort)}>Start your company</Button>
    </Surface>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#eef4f3' }, content: { flexGrow: 1, justifyContent: 'center', padding: 22, maxWidth: 620, width: '100%', alignSelf: 'center' },
  eyebrow: { color: '#0b7776', fontSize: 9, fontWeight: '800', letterSpacing: 1.4 }, title: { color: '#142b35', fontSize: 30, fontWeight: '900', marginTop: 12 }, copy: { color: '#63777c', fontSize: 14, lineHeight: 21, marginTop: 10, marginBottom: 22 },
  card: { backgroundColor: '#ffffff', borderRadius: 16, padding: 18 }, label: { color: '#63777c', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 }, input: { marginTop: 8, backgroundColor: '#ffffff' }, portLabel: { marginTop: 20 }, hint: { color: '#63777c', fontSize: 11, lineHeight: 16, marginTop: 5 }, picker: { alignSelf: 'flex-start', marginTop: 10 }, selected: { color: '#142b35', fontSize: 12, fontWeight: '700', marginTop: 8 }, button: { borderRadius: 10, marginTop: 22 },
});
