import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { PORTS, VESSEL_TYPES } from '../game/core/gameConstants';
import type { PortId } from '../game/core/gameTypes';
import { useGameStore } from '../game/state/useGameStore';
import { GameplayMap } from '../map/GameplayMap';
import { CargoBoard } from './CargoBoard';

type PortFilter = 'current' | 'all' | PortId;

export default function CargoBoardScreen() {
  const vessels = useGameStore((state) => state.vessels);
  const offers = useGameStore((state) => state.offers);
  const homePort = useGameStore((state) => state.homePort);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const takeCargo = useGameStore((state) => state.takeCargo);
  const setDestination = useGameStore((state) => state.setDestination);
  const [destinationVesselId, setDestinationVesselId] = useState<string | null>(null);
  const [portFilter, setPortFilter] = useState<PortFilter>('current');
  const [destinationFilter, setDestinationFilter] = useState<PortId | 'all'>('all');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const availablePortIds = useMemo(() => new Set(vessels.filter((vessel) => vessel.voyageHoursRemaining === null && vessel.activeCargo.reduce((sum, cargo) => sum + cargo.amountTons, 0) < VESSEL_TYPES.find((type) => type.id === vessel.typeId)!.capacityTons).map((vessel) => vessel.portId)), [vessels]);
  const visibleOffers = useMemo(() => {
    const destinationOffers = destinationFilter === 'all' ? offers : offers.filter((offer) => offer.destination === destinationFilter);
    if (portFilter === 'current') {
      const filterPorts = availablePortIds.size ? availablePortIds : homePort ? new Set([homePort]) : null;
      return filterPorts ? destinationOffers.filter((offer) => filterPorts.has(offer.origin)) : destinationOffers;
    }
    if (portFilter === 'all') return destinationOffers;
    return destinationOffers.filter((offer) => offer.origin === portFilter);
  }, [availablePortIds, homePort, offers, portFilter, destinationFilter]);
  const selectedOffer = visibleOffers.find((offer) => offer.id === selectedOfferId) ?? null;

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <Link href="/" asChild><Button mode="text" icon="arrow-left" contentStyle={styles.backButton}>Home</Button></Link>
    <GameplayMap offers={visibleOffers} selectedOffer={selectedOffer} />
    <Text variant="titleMedium">Set a vessel destination</Text>
    <ScrollView horizontal>{vessels.filter((vessel) => vessel.voyageHoursRemaining === null).map((vessel) => <Button key={vessel.id} mode="outlined" onPress={() => setDestinationVesselId(vessel.id)}>{VESSEL_TYPES.find((type) => type.id === vessel.typeId)?.name} {vessel.id.split('-')[1]}</Button>)}</ScrollView>
    <Portal><Dialog visible={destinationVesselId !== null} onDismiss={() => setDestinationVesselId(null)}><Dialog.Title>Choose destination</Dialog.Title><Dialog.ScrollArea style={{ maxHeight: 300 }}><ScrollView>{PORTS.filter((port) => port.id !== vessels.find((vessel) => vessel.id === destinationVesselId)?.portId).map((port) => <Button key={port.id} onPress={() => { if (destinationVesselId) setDestination(destinationVesselId, port.id); setDestinationVesselId(null); }}>{port.city}</Button>)}</ScrollView></Dialog.ScrollArea><Dialog.Actions><Button onPress={() => setDestinationVesselId(null)}>Cancel</Button></Dialog.Actions></Dialog></Portal>
    <CargoBoard destinationFilter={destinationFilter} onChangeDestinationFilter={setDestinationFilter} portFilter={portFilter} onChangePortFilter={setPortFilter} selectedOfferId={selectedOfferId} onSelectOffer={setSelectedOfferId} offers={visibleOffers} vessels={vessels} elapsedGameHours={elapsedGameHours} onAccept={takeCargo} />
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#eef4f3' },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  backButton: { justifyContent: 'flex-start' },
});
