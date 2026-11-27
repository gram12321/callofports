import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { PORTS } from '../game/core/gameConstants';
import { useGameStore } from '../game/state/useGameStore';
import { HomePortPicker } from '../ui/HomePortPicker';
import seaRouteLicense from '../third_party/searoute/license.json';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', white: '#ffffff' };

export default function ProfileScreen() {
  const companyName = useGameStore((state) => state.companyName);
  const homePort = useGameStore((state) => state.homePort);
  const updateCompanyName = useGameStore((state) => state.updateCompanyName);
  const chooseHomePort = useGameStore((state) => state.chooseHomePort);
  const resetGame = useGameStore((state) => state.resetGame);
  const [draftName, setDraftName] = useState(companyName);
  const [showRouteLicense, setShowRouteLicense] = useState(false);
  useEffect(() => setDraftName(companyName), [companyName]);
  const selectedPort = PORTS.find((port) => port.id === homePort);
  const confirmReset = () => {
    const reset = () => { void resetGame(); };
    if (Platform.OS === 'web') {
      if (globalThis.confirm('Reset your game progress? Your company name and home port will be kept.')) reset();
      return;
    }
    Alert.alert('Reset game?', 'Your company name and home port will be kept.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset game', style: 'destructive', onPress: reset }]);
  };

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View style={styles.heading}><Text style={styles.title}>Player profile</Text><Text style={styles.subtitle}>Manage your company and local game</Text></View>
    <Card style={styles.card} mode="contained"><Card.Content>
      <Text style={styles.label}>COMPANY NAME</Text>
      <TextInput mode="outlined" value={draftName} onChangeText={setDraftName} maxLength={40} style={styles.input} accessibilityLabel="Company name" />
      <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} disabled={!draftName.trim() || draftName.trim() === companyName} style={styles.button} onPress={() => updateCompanyName(draftName)}>Save company name</Button>
    </Card.Content></Card>
    <Card style={styles.card} mode="contained"><Card.Content>
      <Text style={styles.label}>HOME PORT</Text>
      <Text style={styles.meta}>Changing your home port affects future vessel purchases. Vessels you already own stay where they are.</Text>
      {selectedPort && <Text style={styles.current}>{selectedPort.city}, {selectedPort.country}</Text>}
      <View style={styles.picker}><HomePortPicker homePort={homePort} locked={false} onSelect={chooseHomePort} /></View>
    </Card.Content></Card>
    <Card style={styles.card} mode="contained"><Card.Content>
      <Text style={styles.label}>GAME DATA</Text><Text style={styles.meta}>Reset cash, ships, contracts, and game time on this device.</Text>
      <Button mode="outlined" textColor="#a34735" style={styles.button} onPress={confirmReset}>Reset game</Button>
    </Card.Content></Card>
    <Card style={styles.card} mode="contained"><Card.Content>
      <Text style={styles.label}>OPEN SOURCE NOTICES</Text>
      <Text style={styles.meta}>Maritime route data is derived from Eurostat SeaRoute / MARNET, licensed under the European Union Public Licence 1.2. The network was converted and combined with local port connections on 27 November 2026. Source: https://github.com/eurostat/searoute</Text>
      <Button onPress={() => setShowRouteLicense((visible) => !visible)}>{showRouteLicense ? 'Hide licence' : 'View EUPL 1.2 licence'}</Button>
      {showRouteLicense && <Text selectable>{seaRouteLicense.license}</Text>}
    </Card.Content></Card>
  </ScrollView>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' }, heading: { marginBottom: 14 }, title: { color: palette.ink, fontSize: 22, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 3 }, card: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 12 }, label: { color: palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, input: { marginTop: 8, backgroundColor: palette.white }, button: { borderRadius: 9, marginTop: 12 }, meta: { color: palette.muted, fontSize: 11, lineHeight: 16, marginTop: 6 }, current: { color: palette.ink, fontSize: 12, fontWeight: '700', marginTop: 8 }, picker: { alignSelf: 'flex-start', marginTop: 10 } });
