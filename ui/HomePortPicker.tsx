import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { PORTS } from '../game/core/gameConstants';
import type { PortId } from '../game/core/gameTypes';

type HomePortPickerProps = {
  homePort: PortId | null;
  locked: boolean;
  onSelect: (portId: PortId) => void;
};

export function HomePortPicker({ homePort, locked, onSelect }: HomePortPickerProps) {
  const [visible, setVisible] = useState(false);
  const selectedPort = PORTS.find((port) => port.id === homePort);

  return (
    <View>
      <Button mode="outlined" disabled={locked} accessibilityLabel={locked ? `Home port ${selectedPort?.city ?? ''}` : 'Choose home port'} onPress={() => setVisible(true)}>
        {selectedPort ? `Home port · ${selectedPort.city}${locked ? ' · Fixed' : ''}` : 'Choose home port'}
      </Button>
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Choose your home port</Dialog.Title>
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView>
              {PORTS.map((port) => (
                <Pressable key={port.id} accessibilityRole="button" onPress={() => { onSelect(port.id); setVisible(false); }} style={styles.portRow}>
                  <View>
                    <Text style={styles.portName}>{port.city}</Text>
                    <Text style={styles.portMeta}>{port.terminal} · {port.country}</Text>
                  </View>
                  {port.id === homePort && <Text style={styles.selected}>SELECTED</Text>}
                </Pressable>
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions><Button onPress={() => setVisible(false)}>Close</Button></Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollArea: { maxHeight: 360 },
  portRow: { minHeight: 54, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#dbe5e2', paddingHorizontal: 8 },
  portName: { color: '#142b35', fontSize: 13, fontWeight: '700' },
  portMeta: { color: '#63777c', fontSize: 10, marginTop: 3 },
  selected: { color: '#0b7776', fontSize: 8, fontWeight: '800' },
});
