import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Button } from 'react-native-paper';
import { PORTS } from '../game/core/gameConstants';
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
  const [portFilter, setPortFilter] = useState<PortFilter>('current');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const availablePortIds = useMemo(() => new Set(vessels.filter((vessel) => !vessel.activeCargo && vessel.voyageHoursRemaining === null).map((vessel) => vessel.portId)), [vessels]);
  const visibleOffers = useMemo(() => {
    if (portFilter === 'current') {
      const filterPorts = availablePortIds.size ? availablePortIds : homePort ? new Set([homePort]) : null;
      return filterPorts ? offers.filter((offer) => filterPorts.has(offer.origin)) : offers;
    }
    if (portFilter === 'all') return offers;
    return offers.filter((offer) => offer.origin === portFilter);
  }, [availablePortIds, homePort, offers, portFilter]);
  const selectedOffer = visibleOffers.find((offer) => offer.id === selectedOfferId) ?? null;

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <Link href="/" asChild><Button mode="text" icon="arrow-left" contentStyle={styles.backButton}>Home</Button></Link>
    <GameplayMap offers={visibleOffers} selectedOffer={selectedOffer} />
    <CargoBoard portFilter={portFilter} onChangePortFilter={setPortFilter} selectedOfferId={selectedOfferId} onSelectOffer={setSelectedOfferId} offers={visibleOffers} vessels={vessels} elapsedGameHours={elapsedGameHours} onAccept={takeCargo} />
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#eef4f3' },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  backButton: { justifyContent: 'flex-start' },
});
