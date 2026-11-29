import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Searchbar, Surface, Text, TextInput } from 'react-native-paper';
import { CARGO_TYPES, PARTIAL_LOAD_PAYOUT_PENALTY, PORTS, VESSEL_TYPES } from '../game/core/gameConstants';
import { calculateCargoLoad } from '../game/core/cargo/cargoOperations';
import { calculateAvailableCargoCapacity, calculateCargoValuePerTon, calculateMaximumCargoLoad, canVesselLoadCargo, getCargoOfferExpiryHours, isCargoOverdue, isValidCargoLoadAmount } from '../game/core/cargo/cargoQueries';
import { calculateVesselSpeedKmh } from '../game/core/voyage/voyageCalculations';
import type { CargoOffer, PortId, Vessel } from '../game/core/gameTypes';
import { CountryFlag } from '../shared/CountryFlag';
import { formatDurationHours } from '../shared/durationFormat';
import { formatEuro, formatNumber } from '../shared/numberFormat';

type PortFilter = 'current' | 'all' | PortId;
type SortField = 'origin' | 'destination' | 'cargoType' | 'distanceKm' | 'amountTons' | 'payout' | 'deadline' | 'valuePerTon';
type SortDirection = 'asc' | 'desc';

type CargoBoardProps = {
  offers: CargoOffer[];
  vessels: Vessel[];
  elapsedGameHours: number;
  portFilter: PortFilter;
  destinationFilter: PortId | 'all';
  onChangeDestinationFilter: (filter: PortId | 'all') => void;
  onChangePortFilter: (filter: PortFilter) => void;
  selectedOfferId: string | null;
  onSelectOffer: (offerId: string | null) => void;
  onAccept: (offerId: string, vesselId: string, amountTons: number) => void;
};

const money = (amount: number) => formatEuro(amount);
const MAX_PORT_SUGGESTIONS = 8;
const columns: { field: SortField; label: string; width: number }[] = [
  { field: 'origin', label: 'FROM', width: 115 },
  { field: 'destination', label: 'TO', width: 115 },
  { field: 'cargoType', label: 'CARGO TYPE', width: 130 },
  { field: 'distanceKm', label: 'DISTANCE', width: 95 },
  { field: 'amountTons', label: 'CARGO (T)', width: 95 },
  { field: 'payout', label: 'PAYOUT', width: 100 },
  { field: 'deadline', label: 'DUE / EXPIRES', width: 135 },
  { field: 'valuePerTon', label: 'VALUE / T', width: 130 },
];
const TABLE_WIDTH = columns.reduce((total, column) => total + column.width, 0);

function getSortValue(offer: CargoOffer, field: SortField): string | number {
  switch (field) {
    case 'origin':
      return PORTS.find((port) => port.id === offer.origin)!.city;
    case 'destination':
      return PORTS.find((port) => port.id === offer.destination)!.city;
    case 'cargoType':
      return CARGO_TYPES.find((cargo) => cargo.id === offer.cargoType)!.name;
    case 'deadline':
      return offer.deadlineAtHours;
    case 'distanceKm':
      return offer.distanceKm;
    case 'payout':
      return offer.payout;
    case 'amountTons':
      return offer.amountTons;
    case 'valuePerTon':
      return calculateCargoValuePerTon(offer);
  }
}

const formatDuration = (hours: number) => formatDurationHours(Math.max(0, hours));

export function CargoBoard({ offers, vessels, elapsedGameHours, destinationFilter, onChangeDestinationFilter, portFilter, onChangePortFilter, selectedOfferId, onSelectOffer, onAccept }: CargoBoardProps) {
  const [portQuery, setPortQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [destinationPickerOpen, setDestinationPickerOpen] = useState(false);
  const [amountText, setAmountText] = useState('');
  const [portPickerOpen, setPortPickerOpen] = useState(false);
  const [selectedVesselId, setSelectedVesselId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('payout');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const hasVessels = vessels.length > 0;
  const selectedPort = portFilter === 'all' || portFilter === 'current' ? null : portFilter;
  const filterLabel = portFilter === 'current' && hasVessels
    ? 'Ports with idle vessels'
    : selectedPort === null
    ? 'All ports'
    : `From ${PORTS.find((port) => port.id === selectedPort)?.city ?? ''}`;
  const matchingPorts = useMemo(() => {
    const normalizedQuery = portQuery.trim().toLocaleLowerCase();
    return PORTS.filter((port) =>
      `${port.city} ${port.terminal} ${port.country}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [portQuery]);
  const visibleOffers = useMemo(() => {
    const direction = sortDirection === 'asc' ? 1 : -1;

    return [...offers].sort((left, right) => {
      const leftValue = getSortValue(left, sortField);
      const rightValue = getSortValue(right, sortField);
      const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue));
      return comparison * direction;
    });
  }, [offers, sortDirection, sortField]);
  const selectedOffer = visibleOffers.find((offer) => offer.id === selectedOfferId);
  useEffect(() => {
    if (selectedOfferId && !selectedOffer) onSelectOffer(null);
  }, [selectedOfferId, selectedOffer, onSelectOffer]);
  const eligibleVessels = selectedOffer ? vessels.filter((vessel) => canVesselLoadCargo(vessel, VESSEL_TYPES.find((type) => type.id === vessel.typeId)!.capacityTons, selectedOffer.origin)) : [];
  const selectedVessel = eligibleVessels.find((vessel) => vessel.id === selectedVesselId) ?? eligibleVessels[0];
  const selectedVesselType = selectedVessel ? VESSEL_TYPES.find((type) => type.id === selectedVessel.typeId) : undefined;
  const availableCapacity = selectedVessel && selectedVesselType ? calculateAvailableCargoCapacity(selectedVesselType.capacityTons, selectedVessel.activeCargo) : 0;
  const maxAmount = selectedOffer ? calculateMaximumCargoLoad(selectedOffer.amountTons, availableCapacity) : 0;
  const amountTons = amountText === '' ? maxAmount : Number(amountText);
  const validAmount = selectedOffer ? isValidCargoLoadAmount(amountTons, availableCapacity, selectedOffer.amountTons) : false;
  const cargoLoad = selectedOffer && validAmount ? calculateCargoLoad(selectedOffer, availableCapacity, amountTons) : null;
  const canAccept = Boolean(selectedOffer && selectedVessel && validAmount);

  const chooseFilter = (filter: PortFilter) => {
    onChangePortFilter(filter);
    onSelectOffer(null);
    setPortPickerOpen(false);
    setPortQuery('');
  };

  const toggleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc');
      return;
    }
    setSortField(field);
    setSortDirection('asc');
  };

  let acceptHint = 'Select a cargo row to review it.';
  if (!vessels.length) acceptHint = 'Buy a vessel to start transporting cargo.';
  else if (selectedOffer && !eligibleVessels.length) acceptHint = `An idle vessel must be in ${PORTS.find((port) => port.id === selectedOffer.origin)?.city} to load this cargo.`;
  else if (selectedOffer && selectedVessel && cargoLoad) {
    const partialPenalty = cargoLoad.loaded.amountTons < selectedOffer.amountTons ? ` · ${formatNumber(PARTIAL_LOAD_PAYOUT_PENALTY * 100)}% partial-load penalty` : '';
    acceptHint = `Load ${formatNumber(cargoLoad.loaded.amountTons)} t with ${selectedVesselType?.name} · ${money(cargoLoad.loaded.payout)} (${money(calculateCargoValuePerTon(cargoLoad.loaded))}/t)${partialPenalty}.`;
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>Cargo board</Text>
          <Text style={styles.subtitle}>Contracts across all harbors</Text>
        </View>
        <Text style={styles.count}>{formatNumber(visibleOffers.length)} OFFERS</Text>
      </View>

      <Searchbar
        accessibilityLabel="Filter cargo by origin port"
        placeholder={filterLabel}
        value={portPickerOpen ? portQuery : ''}
        onFocus={() => {
          setPortQuery('');
          setPortPickerOpen(true);
        }}
        onChangeText={(value) => {
          setPortQuery(value);
          setPortPickerOpen(true);
        }}
        style={styles.searchbar}
        inputStyle={styles.searchInput}
      />
      {!portPickerOpen && <Text style={styles.filterSummary}>Showing: {filterLabel}</Text>}
      {portPickerOpen && (
        <Surface style={styles.portPicker} elevation={1}>
          <ScrollView style={styles.portResults} keyboardShouldPersistTaps="handled">
            <Pressable style={styles.portOption} accessibilityRole="button" onPress={() => chooseFilter('current')}>
              <Text style={styles.portName}>Ports with idle vessels</Text>
              <Text style={styles.portMeta}>Offers where a vessel can load now</Text>
            </Pressable>
            <Pressable style={styles.portOption} accessibilityRole="button" onPress={() => chooseFilter('all')}>
              <Text style={styles.portName}>All ports</Text>
              <Text style={styles.portMeta}>Show every cargo offer</Text>
            </Pressable>
            {matchingPorts.slice(0, MAX_PORT_SUGGESTIONS).map((port) => (
              <Pressable key={port.id} style={styles.portOption} accessibilityRole="button" onPress={() => chooseFilter(port.id)}>
                <Text style={styles.portName}>{port.city}</Text>
                <Text style={styles.portMeta}>{port.terminal} · {port.country}</Text>
              </Pressable>
            ))}
            {matchingPorts.length > MAX_PORT_SUGGESTIONS && (
              <Text style={styles.searchHint}>Showing first {MAX_PORT_SUGGESTIONS} matches. Type more to narrow the list.</Text>
            )}
            {matchingPorts.length === 0 && <Text style={styles.searchHint}>No matching ports. Try another search.</Text>}
          </ScrollView>
        </Surface>
      )}

      <Searchbar accessibilityLabel="Filter cargo by destination port" placeholder={destinationFilter === 'all' ? 'Any destination' : `To ${PORTS.find((port) => port.id === destinationFilter)?.city}`} value={destinationPickerOpen ? destinationQuery : ''} onFocus={() => { setDestinationQuery(''); setDestinationPickerOpen(true); }} onChangeText={(value) => { setDestinationQuery(value); setDestinationPickerOpen(true); }} style={styles.searchbar} inputStyle={styles.searchInput} />
      {destinationPickerOpen && <Surface style={styles.portPicker} elevation={1}><ScrollView style={styles.portResults} keyboardShouldPersistTaps="handled">
        <Pressable style={styles.portOption} onPress={() => { onChangeDestinationFilter('all'); setDestinationPickerOpen(false); }}><Text style={styles.portName}>Any destination</Text></Pressable>
        {PORTS.filter((port) => `${port.city} ${port.terminal} ${port.country}`.toLocaleLowerCase().includes(destinationQuery.trim().toLocaleLowerCase())).slice(0, MAX_PORT_SUGGESTIONS).map((port) => <Pressable key={port.id} style={styles.portOption} onPress={() => { onChangeDestinationFilter(port.id); setDestinationPickerOpen(false); }}><Text style={styles.portName}>{port.city}</Text><Text style={styles.portMeta}>{port.country}</Text></Pressable>)}
      </ScrollView></Surface>}
      <ScrollView horizontal showsHorizontalScrollIndicator>
      <Surface style={styles.table} elevation={0}>
        <View style={styles.tableHeader}>
          {columns.map((column) => {
            const active = sortField === column.field;
            return (
              <Pressable
                key={column.field}
                accessibilityRole="button"
                accessibilityLabel={`Sort by ${column.label.toLocaleLowerCase()}`}
                accessibilityState={{ selected: active }}
                style={[styles.headerCell, { width: column.width }]}
                onPress={() => toggleSort(column.field)}
              >
                <Text style={[styles.columnHeading, active && styles.activeHeading]} numberOfLines={1}>
                  {column.label}{active ? sortDirection === 'asc' ? ' ↑' : ' ↓' : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {visibleOffers.length === 0 ? (
          <Text style={styles.empty}>No cargo offers match this port.</Text>
        ) : visibleOffers.map((offer, index) => {
          const origin = PORTS.find((port) => port.id === offer.origin)!;
          const destination = PORTS.find((port) => port.id === offer.destination)!;
          const cargo = CARGO_TYPES.find((item) => item.id === offer.cargoType)!;
          const selected = offer.id === selectedOfferId;
          return (
            <View key={offer.id}>
              {index > 0 && <Divider style={styles.divider} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${origin.city} to ${destination.city}, ${cargo.name}, ${formatNumber(offer.amountTons)} tons, ${formatNumber(offer.distanceKm, { maximumFractionDigits: 1, smartDecimals: true })} kilometres, payout ${money(offer.payout)}, ${money(calculateCargoValuePerTon(offer))} per ton, due in ${formatDuration(offer.deadlineAtHours - elapsedGameHours)}, offer expires in ${formatDuration(getCargoOfferExpiryHours(offer) - elapsedGameHours)}`}
                accessibilityState={{ selected }}
                onPress={() => { onSelectOffer(offer.id); setSelectedVesselId(null); setAmountText(''); }}
                style={[styles.row, selected && styles.selectedRow]}
              >
                <View style={styles.portCell}>
                  <CountryFlag country={origin.country} />
                  <Text style={[styles.cell, styles.portNameCell]} numberOfLines={2}>{origin.city}</Text>
                </View>
                <View style={styles.portCell}>
                  <CountryFlag country={destination.country} />
                  <Text style={[styles.cell, styles.portNameCell]} numberOfLines={2}>{destination.city}</Text>
                </View>
                <Text style={[styles.cell, styles.cargoCell]} numberOfLines={2}>{cargo.name}</Text>
                <Text style={[styles.cell, styles.distanceCell]}>{formatNumber(offer.distanceKm, { maximumFractionDigits: 1, smartDecimals: true })} km</Text>
                <Text style={[styles.cell, styles.distanceCell]}>{formatNumber(offer.amountTons)} t</Text>
                <View style={styles.payoutCell}>
                  <Text style={styles.payoutValue} numberOfLines={1}>{money(offer.payout)}</Text>
                </View>
                <View style={styles.deadlineCell}>
                  <Text style={[styles.deadlineValue, isCargoOverdue(offer, elapsedGameHours) && styles.overdue]} numberOfLines={1}>
                    {isCargoOverdue(offer, elapsedGameHours) ? 'OVERDUE' : `DUE ${formatDuration(offer.deadlineAtHours - elapsedGameHours)}`}
                  </Text>
                  <Text style={styles.deadlineValue} numberOfLines={1}>EXP {formatDuration(getCargoOfferExpiryHours(offer) - elapsedGameHours)}</Text>
                </View>
                <View style={styles.valueCell}>
                  <Text style={styles.payoutValue} numberOfLines={1}>{money(calculateCargoValuePerTon(offer))}/t</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </Surface>
      </ScrollView>

      {selectedOffer && eligibleVessels.length > 0 && (
        <View style={styles.vesselPicker}>
          <Text style={styles.vesselPickerTitle}>LOAD WITH</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.vesselOptions}>
            {eligibleVessels.map((vessel) => {
              const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
              const selected = vessel.id === selectedVessel?.id;
              return (
                <Pressable key={vessel.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setSelectedVesselId(vessel.id)} style={[styles.vesselOption, selected && styles.selectedVesselOption]}>
                  <Text style={[styles.vesselOptionName, selected && styles.selectedVesselOptionName]}>{type.name} · {vessel.id.split('-')[1]}</Text>
                  <Text style={styles.vesselOptionMeta}>{formatNumber(type.capacityTons)} t capacity · {formatNumber(calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio), { fractionDigits: 1 })} km/h</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
      {selectedOffer && selectedVessel && <TextInput label={`Quantity in tons (max ${formatNumber(maxAmount)})`} keyboardType="number-pad" value={amountText} placeholder={String(maxAmount)} onChangeText={setAmountText} />}
      <Text style={styles.acceptHint}>{!validAmount && selectedOffer && selectedVessel ? 'Enter a whole number within the available capacity.' : acceptHint}</Text>
      <Button
        mode="contained"
        buttonColor="#0b7776"
        textColor="#ffffff"
        disabled={!canAccept}
        contentStyle={styles.acceptContent}
        onPress={() => selectedOffer && selectedVessel && onAccept(selectedOffer.id, selectedVessel.id, amountTons)}
      >
        Load onto selected vessel
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { color: '#142b35', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { color: '#63777c', fontSize: 12, marginTop: 3 },
  count: { color: '#0b7776', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  searchbar: { backgroundColor: '#ffffff', borderRadius: 10, minHeight: 44 },
  searchInput: { fontSize: 13 },
  filterSummary: { color: '#63777c', fontSize: 10, marginTop: 5, marginBottom: 8 },
  portPicker: { backgroundColor: '#ffffff', borderRadius: 10, marginTop: 5, marginBottom: 8, overflow: 'hidden' },
  portResults: { maxHeight: 250 },
  portOption: { paddingVertical: 9, paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e8efed' },
  portName: { color: '#142b35', fontSize: 12, fontWeight: '700' },
  portMeta: { color: '#63777c', fontSize: 10, marginTop: 2 },
  searchHint: { color: '#63777c', fontSize: 10, padding: 12 },
  table: { width: TABLE_WIDTH + 12, backgroundColor: '#ffffff', borderRadius: 13, paddingHorizontal: 6, paddingVertical: 4, overflow: 'hidden' },
  tableHeader: { minHeight: 34, flexDirection: 'row', alignItems: 'center' },
  headerCell: { minWidth: 0, flexShrink: 0, paddingHorizontal: 1, minHeight: 34, justifyContent: 'center' },
  columnHeading: { color: '#63777c', fontSize: 7, fontWeight: '800', letterSpacing: 0.4 },
  activeHeading: { color: '#0b7776' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderRadius: 6 },
  selectedRow: { backgroundColor: '#dcefed' },
  cell: { color: '#142b35', fontSize: 9, paddingHorizontal: 1 },
  portCell: { width: 115, minWidth: 0, flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 3 },
  portNameCell: { flex: 1, minWidth: 0, fontWeight: '700' },
  cargoCell: { width: 130, flexShrink: 0, color: '#35575a' },
  distanceCell: { width: 95, flexShrink: 0, color: '#63777c' },
  payoutCell: { width: 100, flexShrink: 0, alignItems: 'flex-end' },
  deadlineCell: { width: 135, flexShrink: 0, alignItems: 'center' },
  valueCell: { width: 130, flexShrink: 0, alignItems: 'flex-end' },
  payoutValue: { color: '#0b7776', fontSize: 9, fontWeight: '800', textAlign: 'right' },
  deadlineValue: { color: '#63777c', fontSize: 7, fontWeight: '700', marginTop: 2 },
  overdue: { color: '#a34735' },
  divider: { backgroundColor: '#e8efed' },
  empty: { color: '#63777c', fontSize: 12, paddingVertical: 20, textAlign: 'center' },
  vesselPicker: { marginTop: 10 },
  vesselPickerTitle: { color: '#63777c', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  vesselOptions: { gap: 8, paddingVertical: 7 },
  vesselOption: { borderWidth: 1, borderColor: '#d6e3e0', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#ffffff' },
  selectedVesselOption: { borderColor: '#0b7776', backgroundColor: '#dcefed' },
  vesselOptionName: { color: '#142b35', fontSize: 10, fontWeight: '800' },
  selectedVesselOptionName: { color: '#0b7776' },
  vesselOptionMeta: { color: '#63777c', fontSize: 9, marginTop: 3 },
  acceptHint: { color: '#63777c', fontSize: 10, marginTop: 9, marginBottom: 5 },
  acceptContent: { minHeight: 44 },
});
