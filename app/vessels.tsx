import { useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Dialog, Portal, Surface, Text } from 'react-native-paper';
import { CARGO_TYPES, PORTS, VESSEL_TYPES } from '../game/core/gameConstants';
import type { VesselTypeId } from '../game/core/gameTypes';
import { calculateCargoDeliveryValue } from '../game/core/cargo/cargoOperations';
import { calculateConditionAwareVoyageDurationHours, calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh, calculateVesselWeightTons } from '../game/core/voyage/voyageCalculations';
import { calculateFuelPricePerLiter, calculateRefuelCost } from '../game/core/fuel/fuelCalculations';
import { calculateCargoWeightTons } from '../game/core/cargo/cargoQueries';
import { calculateProjectedArrival, calculateRefuelLiters, calculateVoyageFuelRequired, calculateVoyageFuelShortfall, canAffordVessel, getDestinationCargoDeadline, isProjectedArrivalOnTime } from '../game/core/vessel/vesselQueries';
import { calculateCargoDisposalPenalty } from '../game/core/cargo/cargoOperations';
import { calculateMaintenanceCost, calculateMaintenanceLimit } from '../game/core/vessel/maintenanceOperations';
import { getGameDayNumber } from '../game/core/time/timeQueries';
import { useGameStore } from '../game/state/useGameStore';
import { formatDurationHours } from '../shared/durationFormat';
import { formatEuro, formatNumber } from '../shared/numberFormat';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', paleSea: '#dcefed', white: '#ffffff' };
const money = (amount: number) => formatEuro(amount);
const formatDay = (hours: number) => `Day ${formatNumber(getGameDayNumber(hours), { fractionDigits: 0 })}`;
const SPEED_PRESETS = [1, 20, 35, 50, 75, 100];
const FUEL_PRESETS = [0, 25, 50, 75, 100];
const percentagePosition = (value: number, minimum: number) => `${((value - minimum) / (100 - minimum)) * 100}%` as `${number}%`;

function PercentageSlider({ value, disabled, label, presets, minimum, onChange }: { value: number; disabled: boolean; label: string; presets: number[]; minimum: number; onChange: (value: number) => void }) {
  const [width, setWidth] = useState(0);
  const updateFromX = (x: number) => {
    if (width > 0) onChange(Math.max(minimum, Math.min(100, Math.round((x / width) * (100 - minimum)) + minimum)));
  };
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: (event) => updateFromX(event.nativeEvent.locationX),
    onPanResponderMove: (event) => updateFromX(event.nativeEvent.locationX),
  // updateFromX reads the latest measured width and callback through render closure.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [disabled, width, onChange]);
  const position = percentagePosition(value, minimum);

  return <>
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: minimum, max: 100, now: value, text: `${formatNumber(value, { fractionDigits: 1 })}%` }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.sliderHitArea, disabled && styles.sliderDisabled]}
      {...responder.panHandlers}
    >
      <View style={styles.sliderRail} />
      <View style={[styles.sliderFill, { width: position }]} />
      {presets.map((preset) => <View key={preset} pointerEvents="none" style={[styles.sliderTick, { left: percentagePosition(preset, minimum) }]} />)}
      <View pointerEvents="none" style={[styles.sliderThumb, { left: position }]} />
    </View>
    <View style={styles.speedPresets}>
      {presets.map((preset) => <Pressable key={preset} accessibilityRole="button" accessibilityLabel={`Set ${label.toLocaleLowerCase()} to ${preset}%`} accessibilityState={{ selected: value === preset }} disabled={disabled} onPress={() => onChange(preset)} style={[styles.speedPreset, { left: percentagePosition(preset, minimum) }, value === preset && styles.speedPresetSelected]}><Text style={[styles.speedPresetText, value === preset && styles.speedPresetTextSelected]}>{preset}%</Text></Pressable>)}
    </View>
  </>;
}

export default function VesselsScreen() {
  const cash = useGameStore((state) => state.cash);
  const countryEconomy = useGameStore((state) => state.countryEconomy);
  const homePort = useGameStore((state) => state.homePort);
  const vessels = useGameStore((state) => state.vessels);
  const routes = useGameStore((state) => state.routes);
  const setDestination = useGameStore((state) => state.setDestination);
  const elapsedGameHours = useGameStore((state) => state.elapsedGameHours);
  const purchaseVessel = useGameStore((state) => state.purchaseVessel);
  const depart = useGameStore((state) => state.depart);
  const refuel = useGameStore((state) => state.refuel);
  const deliverExpiredCargo = useGameStore((state) => state.deliverExpiredCargo);
  const dumpExpiredCargo = useGameStore((state) => state.dumpExpiredCargo);
  const setVesselSpeed = useGameStore((state) => state.setVesselSpeed);
  const setVesselMaintenanceTarget = useGameStore((state) => state.setVesselMaintenanceTarget);
  const [purchaseDialogVisible, setPurchaseDialogVisible] = useState(false);
  const [operation, setOperation] = useState<{ vesselId: string; kind: 'voyage' | 'speed' | 'maintenance' | 'fuel' | 'cargo' } | null>(null);
  const [destinationVesselId, setDestinationVesselId] = useState<string | null>(null);
  const [selectedVesselTypeId, setSelectedVesselTypeId] = useState<VesselTypeId>(VESSEL_TYPES[0].id);
  const [sortField, setSortField] = useState<'name' | 'speed' | 'capacity' | 'price'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [fuelLevels, setFuelLevels] = useState<Record<string, number>>({});
  const [maintenanceTargets, setMaintenanceTargets] = useState<Record<string, number>>({});
  const sortedVesselTypes = [...VESSEL_TYPES].sort((left, right) => {
    const leftValue = sortField === 'name' ? left.name : sortField === 'speed' ? calculateVesselSpeedKmh(left, [], 1) : left[sortField === 'capacity' ? 'capacityTons' : 'price'];
    const rightValue = sortField === 'name' ? right.name : sortField === 'speed' ? calculateVesselSpeedKmh(right, [], 1) : right[sortField === 'capacity' ? 'capacityTons' : 'price'];
    const comparison = typeof leftValue === 'string' && typeof rightValue === 'string' ? leftValue.localeCompare(rightValue) : Number(leftValue) - Number(rightValue);
    return sortDirection === 'asc' ? comparison : -comparison;
  });
  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
  };
  const buySelectedVessel = () => {
    const type = VESSEL_TYPES.find((item) => item.id === selectedVesselTypeId);
    if (!type || !canAffordVessel(cash, type.price)) return;
    purchaseVessel(type.id);
    setPurchaseDialogVisible(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <View><Text style={styles.title}>Your fleet</Text><Text style={styles.subtitle}>Buy vessels and manage each voyage</Text></View>
        <Text style={styles.count}>{formatNumber(vessels.length)} VESSELS</Text>
      </View>

      <View style={styles.purchaseHeading}>
        <Text style={styles.sectionTitle}>Purchase a vessel</Text>
        <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.purchaseButton} disabled={!homePort} onPress={() => setPurchaseDialogVisible(true)}>Choose vessel</Button>
      </View>
      {!homePort && <Text style={styles.purchaseHint}>Set a home port in your Profile before buying vessels.</Text>}
      <Portal>
        <Dialog visible={destinationVesselId !== null} onDismiss={() => setDestinationVesselId(null)}>
          <Dialog.Title>Choose destination</Dialog.Title>
          <Dialog.ScrollArea style={styles.purchaseOptions}><ScrollView>
            {PORTS.filter((port) => port.id !== vessels.find((vessel) => vessel.id === destinationVesselId)?.portId).map((port) => <Button key={port.id} onPress={() => { if (destinationVesselId) setDestination(destinationVesselId, port.id); setDestinationVesselId(null); }}>{port.city}</Button>)}
          </ScrollView></Dialog.ScrollArea>
          <Dialog.Actions><Button onPress={() => setDestinationVesselId(null)}>Cancel</Button></Dialog.Actions>
        </Dialog>
        <Dialog visible={purchaseDialogVisible} onDismiss={() => setPurchaseDialogVisible(false)}>
          <Dialog.Title>Choose a vessel</Dialog.Title>
          <Text style={styles.purchaseCash}>Available cash: {money(cash)}. Select a row, then buy it.</Text>
          <Dialog.ScrollArea style={styles.purchaseOptions}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={styles.purchaseTableHeader}>
                  {([
                    ['name', 'Vessel'], ['speed', 'Empty speed'], ['capacity', 'Capacity'], ['price', 'Price'],
                  ] as const).map(([field, label]) => {
                    const active = sortField === field;
                    const width = field === 'name' ? 150 : field === 'speed' ? 90 : 100;
                    return <Pressable key={field} accessibilityRole="button" accessibilityLabel={`Sort by ${label.toLowerCase()}`} accessibilityState={{ selected: active }} onPress={() => toggleSort(field)} style={[styles.purchaseCell, styles.purchaseHeaderCell, { width }]}><Text style={styles.purchaseHeaderText}>{label}{active ? sortDirection === 'asc' ? ' ^' : ' v' : ''}</Text></Pressable>;
                  })}
                  <Text style={[styles.purchaseCell, styles.purchaseHeaderCell, styles.numericCell, styles.purchaseHeaderText]}>Fuel tank</Text>
                  <Text style={[styles.purchaseCell, styles.purchaseHeaderCell, styles.numericCell, styles.purchaseHeaderText]}>Empty fuel (50%)</Text>
                  <Text style={[styles.purchaseCell, styles.purchaseHeaderCell, styles.numericCell, styles.purchaseHeaderText]}>Hull weight</Text>
                </View>
                {sortedVesselTypes.map((type) => {
                  const selected = selectedVesselTypeId === type.id;
                  return <Pressable key={type.id} accessibilityRole="radio" accessibilityState={{ selected, disabled: !canAffordVessel(cash, type.price) }} disabled={!canAffordVessel(cash, type.price)} onPress={() => setSelectedVesselTypeId(type.id)} style={[styles.purchaseTableRow, selected && styles.purchaseSelectedRow, !canAffordVessel(cash, type.price) && styles.purchaseDisabledRow]}>
                    <Text style={[styles.purchaseCell, styles.vesselNameCell]}>{type.name}</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{formatNumber(calculateVesselSpeedKmh(type, [], 1), { fractionDigits: 1 })} km/h</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{formatNumber(type.capacityTons)} t</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{money(type.price)}</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{formatNumber(type.fuelCapacityLiters)} L</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{formatNumber(calculateVesselFuelLitersPerKm(type, [], 0.5), { fractionDigits: 2 })} L/km</Text>
                    <Text style={[styles.purchaseCell, styles.numericCell]}>{formatNumber(type.weightTons)} t</Text>
                  </Pressable>;
                })}
              </View>
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setPurchaseDialogVisible(false)}>Cancel</Button>
            <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} disabled={!homePort || !VESSEL_TYPES.some((type) => type.id === selectedVesselTypeId && canAffordVessel(cash, type.price))} onPress={buySelectedVessel}>Buy vessel</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Text style={styles.sectionTitle}>Owned vessels</Text>
      {vessels.length === 0 ? (
        <Text style={styles.empty}>Your fleet is empty. Buy your first vessel to get started.</Text>
      ) : vessels.map((vessel) => {
        const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
        const port = PORTS.find((item) => item.id === vessel.portId)!;
        const cargo = vessel.activeCargo;
        const condition = vessel.condition;
        const destination = PORTS.find((item) => item.id === (vessel.maydayDiversion?.portId ?? vessel.destination));
        const route = vessel.destination ? routes[`${vessel.portId}:${vessel.destination}`] : undefined;
        const speed = calculateVesselSpeedKmh(type, cargo, vessel.speedRatio, condition, vessel.structuralCondition);
        const fuelPerKm = calculateVesselFuelLitersPerKm(type, cargo, vessel.speedRatio);
        const fuelLevel = fuelLevels[vessel.id] ?? vessel.fuelLiters / type.fuelCapacityLiters * 100;
        const litresToBuy = calculateRefuelLiters(type.fuelCapacityLiters, vessel.fuelLiters, fuelLevel / 100);
        const voyageFuelRequired = route ? calculateVoyageFuelRequired(route.distanceKm, fuelPerKm) : null;
        const fuelShortfall = route ? calculateVoyageFuelShortfall(route.distanceKm, fuelPerKm, vessel.fuelLiters) : 0;
        const fuelNation = countryEconomy[port.country];
        const fuelPrice = calculateFuelPricePerLiter(vessel.portId, fuelNation);
        const refuelCost = calculateRefuelCost(vessel.portId, fuelNation, litresToBuy);
        const travelHours = vessel.voyageHoursRemaining ?? (route ? calculateConditionAwareVoyageDurationHours(type, cargo, vessel.speedRatio, condition, vessel.structuralCondition, route.distanceKm) : null);
        const deadline = getDestinationCargoDeadline(cargo, vessel.destination);
        const projectedArrival = calculateProjectedArrival(elapsedGameHours, travelHours);
        const projectedOnTime = isProjectedArrivalOnTime(projectedArrival, deadline);
        const vesselIndex = vessels.filter((item) => item.typeId === vessel.typeId).findIndex((item) => item.id === vessel.id) + 1;
        const maintenanceLimit = calculateMaintenanceLimit(vessel);
        const maintenanceTarget = maintenanceTargets[vessel.id] ?? vessel.maintenanceTarget;
        const maintenanceCost = calculateMaintenanceCost(vessel, maintenanceTarget);
        const isCriticalCondition = condition <= 0.25;
        const isLowCondition = condition <= 0.5;
        const targetRatioChanged = Math.abs(maintenanceTarget - vessel.maintenanceTarget) >= 0.0001;
        const maintenanceCanApply = targetRatioChanged
          || (vessel.voyageHoursRemaining === null && Math.min(maintenanceTarget, maintenanceLimit) > condition);
        return (
          <Card key={vessel.id} style={styles.card} mode="contained"><Card.Content>
            <View style={styles.vesselHeading}>
              <View style={[styles.shipIcon, { backgroundColor: `#${type.color.toString(16).padStart(6, '0')}` }]}><Text style={styles.shipEmoji}>🚢</Text></View>
              <View style={styles.vesselName}><Text style={styles.name}>{type.name} #{vesselIndex}</Text><Text style={styles.meta}>{vessel.maydayDiversion ? 'Mayday diversion' : vessel.voyageHoursRemaining !== null ? 'Underway' : cargo.length ? `Loaded in ${port.city}` : `Idle in ${port.city}`}</Text></View>
              <View style={[styles.status, vessel.voyageHoursRemaining !== null && styles.underway]} />
            </View>
            <View style={styles.summaryRoute}>
              <View style={styles.summaryRouteText}><Text style={styles.label}>VOYAGE</Text><Text style={styles.summaryValue}>{vessel.maydayDiversion ? `Recovery to ${destination?.city}` : destination ? `${port.city} → ${destination.city}` : `${port.city} · In port`}</Text></View>
              <View><Text style={styles.label}>ARRIVAL</Text><Text style={styles.summaryValue}>{travelHours === null ? '—' : formatDurationHours(travelHours)}</Text></View>
            </View>
            <View style={styles.gaugeRow}>
              <View style={styles.gauge}><View style={styles.maintenanceHeading}><Text style={styles.label}>CONDITION</Text><Text style={[styles.gaugeValue, isLowCondition && styles.conditionWarning]}>{formatNumber(condition * 100, { fractionDigits: 0 })}%</Text></View><View style={styles.conditionTrack} accessibilityRole="progressbar" accessibilityLabel="Vessel condition" accessibilityValue={{ min: 0, max: 100, now: condition * 100 }}><View style={[styles.conditionFill, { width: percentagePosition(Math.max(0, Math.min(100, condition * 100)), 0) }, isLowCondition && styles.conditionFillWarning, isCriticalCondition && styles.conditionFillCritical]} /></View></View>
              <View style={styles.gauge}><View style={styles.maintenanceHeading}><Text style={styles.label}>FUEL</Text><Text style={styles.gaugeValue}>{formatNumber(vessel.fuelLiters / type.fuelCapacityLiters * 100, { fractionDigits: 0 })}%</Text></View><View style={styles.conditionTrack} accessibilityRole="progressbar" accessibilityLabel="Fuel level" accessibilityValue={{ min: 0, max: 100, now: vessel.fuelLiters / type.fuelCapacityLiters * 100 }}><View style={[styles.fuelFill, { width: percentagePosition(Math.max(0, Math.min(100, vessel.fuelLiters / type.fuelCapacityLiters * 100)), 0) }]} /></View></View>
            </View>
            {isLowCondition && <Text accessibilityRole="alert" style={[styles.conditionAlert, isCriticalCondition && styles.conditionCritical]}>{isCriticalCondition ? 'Critical condition' : 'Low condition'}</Text>}
            {fuelShortfall > 0 && vessel.voyageHoursRemaining === null && <Text accessibilityRole="alert" style={styles.fuelWarning}>Not enough fuel for the selected voyage</Text>}
            <View style={styles.actionGrid}>
              {([['voyage', 'Voyage', 'sail-boat'], ['speed', 'Speed', 'speedometer'], ['maintenance', 'Maintain', 'wrench'], ['fuel', 'Refuel', 'fuel'], ['cargo', 'Cargo', 'package-variant']] as const).map(([kind, label, icon]) => <Button key={kind} compact mode="outlined" icon={icon} style={styles.actionButton} labelStyle={styles.actionLabel} onPress={() => setOperation({ vesselId: vessel.id, kind })}>{label}</Button>)}
            </View>
            <Portal><Dialog visible={operation?.vesselId === vessel.id} onDismiss={() => setOperation(null)} style={styles.operationDialog}>
              <Dialog.Title>{operation?.kind === 'voyage' ? 'Voyage' : operation?.kind === 'speed' ? 'Speed control' : operation?.kind === 'maintenance' ? 'Maintenance' : operation?.kind === 'fuel' ? 'Refuel' : 'Cargo'} · {type.name} #{vesselIndex}</Dialog.Title>
              <Dialog.ScrollArea style={styles.operationScroll}><ScrollView showsVerticalScrollIndicator>
                {operation?.kind === 'voyage' && <>
            <Surface style={styles.detailPanel} elevation={0}>
              <Text style={styles.label}>CURRENT ROUTE</Text>
              <Text style={styles.value}>{vessel.maydayDiversion ? `Mayday diversion to ${destination?.city}` : destination ? `${port.city} → ${destination?.city}` : `${port.city} · In port`}</Text>
              <View style={styles.metrics}>
                <View style={styles.metric}><Text style={styles.label}>TIME TO ARRIVAL</Text><Text style={styles.metricValue}>{travelHours === null ? '—' : formatDurationHours(travelHours)}</Text></View>
                <View style={styles.metric}><Text style={styles.label}>DELIVERY DEADLINE</Text><Text style={styles.metricValue}>{deadline !== null ? formatDay(deadline) : '—'}</Text></View>
              </View>
              {deadline !== null && !vessel.maydayDiversion && projectedArrival !== null && (
                <View style={[styles.deliveryStatus, projectedOnTime ? styles.onTime : styles.late]}>
                  <Text style={styles.deliveryStatusText}>{projectedOnTime ? 'Projected on time' : 'Projected late'}</Text>
                  <Text style={styles.deliveryDay}>Arrival: {formatDay(projectedArrival)}</Text>
                </View>
              )}
              {vessel.voyageHoursRemaining === null && <Button mode="outlined" style={styles.button} onPress={() => { setOperation(null); setDestinationVesselId(vessel.id); }}>{destination ? "Change destination" : "Set destination"}</Button>}
              <View style={styles.metrics}>
                <View style={styles.metric}><Text style={styles.label}>SPEED</Text><Text style={styles.metricValue}>{vessel.maydayDiversion ? '5' : formatNumber(speed, { fractionDigits: 1 })} km/h</Text></View>
                <View style={styles.metric}><Text style={styles.label}>CARGO CAPACITY</Text><Text style={styles.metricValue}>{formatNumber(type.capacityTons)} t</Text></View>
              </View>
            </Surface>
            {destination && vessel.voyageHoursRemaining === null && <Button mode="contained" buttonColor={palette.sea} textColor={palette.white} style={styles.button} onPress={() => { depart(vessel.id); setOperation(null); }}>Depart for {destination.city}</Button>}
                </>}
                {operation?.kind === 'speed' && <>
            <View style={styles.cargoPanel}>
              <Text style={styles.label}>SPEED SETTING</Text>
              <View style={styles.speedSliderHeading}><Text style={styles.speedPercent}>{Math.round(vessel.speedRatio * 100)}%</Text><Text style={styles.meta}>{formatNumber(speed, { fractionDigits: 1 })} km/h</Text></View>
              <PercentageSlider value={Math.round(vessel.speedRatio * 100)} disabled={!!vessel.maydayDiversion} label="Vessel speed" presets={SPEED_PRESETS} minimum={1} onChange={(speed) => setVesselSpeed(vessel.id, speed / 100)} />
              <Text style={styles.meta}>Fuel use: {formatNumber(fuelPerKm, { fractionDigits: 2 })} L/km.</Text>
            </View>
                </>}
                {operation?.kind === 'maintenance' && <>
            <View style={styles.cargoPanel}>
              <View style={styles.maintenanceHeading}>
                <Text style={styles.label}>CONDITION</Text>
                <Text style={[styles.conditionValue, isLowCondition && styles.conditionWarning]}>{formatNumber(condition * 100, { fractionDigits: 0 })}%</Text>
              </View>
              <View style={styles.conditionTrack} accessibilityRole="progressbar" accessibilityLabel="Vessel condition" accessibilityValue={{ min: 0, max: 100, now: condition * 100 }}>
                <View style={[styles.conditionFill, { width: percentagePosition(Math.max(0, Math.min(100, condition * 100)), 0) }, isLowCondition && styles.conditionFillWarning, isCriticalCondition && styles.conditionFillCritical]} />
              </View>
              {isLowCondition && <Text accessibilityRole="alert" style={[styles.conditionAlert, isCriticalCondition && styles.conditionCritical]}>{isCriticalCondition ? 'Critical condition · maintenance strongly recommended' : 'Low condition · maintenance recommended'}</Text>}
              <Text style={styles.meta}>Maximum attainable: {formatNumber(maintenanceLimit * 100, { fractionDigits: 0 })}% · Maintenance available at every port.</Text>
              <Text style={styles.label}>MAINTENANCE TARGET</Text>
              <View style={styles.speedSliderHeading}><Text style={styles.speedPercent}>{formatNumber(maintenanceTarget * 100, { fractionDigits: 0 })}%</Text></View>
              <PercentageSlider value={Math.round(maintenanceTarget * 100)} disabled={false} label="Maintenance target" presets={[0, 25, 50, 75, 90, 100]} minimum={0} onChange={(target) => setMaintenanceTargets((current) => ({ ...current, [vessel.id]: target / 100 }))} />
              <Text style={styles.meta}>Estimated cost: {money(maintenanceCost)}</Text>
              {maintenanceCost > cash && <Text accessibilityRole="alert" style={styles.fuelWarning}>Not enough cash for full target · short by {money(maintenanceCost - cash)}. Available cash may cover a partial repair.</Text>}
              <Button mode="outlined" style={styles.button} disabled={!maintenanceCanApply} onPress={() => { setVesselMaintenanceTarget(vessel.id, maintenanceTarget); setMaintenanceTargets((current) => { const next = { ...current }; delete next[vessel.id]; return next; }); setOperation(null); }}>{vessel.voyageHoursRemaining !== null ? 'Set arrival target' : targetRatioChanged ? `Apply target · ${money(maintenanceCost)}` : `Maintain · ${money(maintenanceCost)}`}</Button>
              {vessel.voyageHoursRemaining !== null && <Text style={styles.meta}>The target will be applied automatically when the vessel arrives.</Text>}
            </View>
                </>}
                {operation?.kind === 'fuel' && <>
            <View style={styles.cargoPanel}>
              <Text style={styles.label}>FUEL</Text>
              <Text style={styles.value}>{formatNumber(vessel.fuelLiters, { fractionDigits: 1 })} / {formatNumber(type.fuelCapacityLiters)} L</Text>
              <Text style={styles.meta}>Price in {port.city}: {formatEuro(fuelPrice)}/L{fuelNation.netExporter ? ' · Net exporter discount' : ''}</Text>
              <Text style={styles.label}>FILL TANK TO {formatNumber(fuelLevel, { fractionDigits: 1 })}%</Text>
              <PercentageSlider value={fuelLevel} disabled={vessel.voyageHoursRemaining !== null} label="Fuel tank target" presets={FUEL_PRESETS} minimum={0} onChange={(level) => setFuelLevels((current) => ({ ...current, [vessel.id]: level }))} />
              <Text style={styles.meta}>{formatNumber(litresToBuy)} L · Total {formatEuro(refuelCost)}</Text>
              {route && vessel.voyageHoursRemaining === null && <>
                <Text style={[styles.meta, fuelShortfall > 0 && styles.fuelWarning]}>Voyage requires {formatNumber(voyageFuelRequired!, { fractionDigits: 1 })} L · {formatNumber(vessel.fuelLiters, { fractionDigits: 1 })} L available</Text>
                {fuelShortfall > 0 && <Text accessibilityRole="alert" style={styles.fuelWarning}>Not enough fuel to depart · short by {formatNumber(fuelShortfall, { fractionDigits: 1 })} L</Text>}
              </>}
              {vessel.voyageHoursRemaining === null && <Button mode="outlined" style={styles.button} disabled={litresToBuy <= 0 || refuelCost > cash} onPress={() => { refuel(vessel.id, fuelLevel / 100); setFuelLevels((current) => { const next = { ...current }; delete next[vessel.id]; return next; }); setOperation(null); }}>{refuelCost > cash ? 'Not enough cash' : `Buy ${formatNumber(litresToBuy)} L · ${formatEuro(refuelCost)}`}</Button>}
            </View>
                </>}
                {operation?.kind === 'cargo' && <>
            <View style={styles.cargoPanel}>
              <Text style={styles.label}>CURRENT CARGO</Text>
              <Text style={styles.meta}>Total weight: {formatNumber(calculateVesselWeightTons(type, cargo))} t (hull {formatNumber(type.weightTons)} t)</Text>
              <Text style={styles.meta}>{formatNumber(calculateCargoWeightTons(cargo))} / {formatNumber(type.capacityTons)} t aboard</Text>
              {cargo.length === 0 && <Text style={styles.value}>Empty hold</Text>}
              {cargo.map((item) => <View key={item.id} style={styles.cargoPanel}>
                <Text style={styles.value}>{CARGO_TYPES.find((entry) => entry.id === item.cargoType)?.name} - {formatNumber(item.amountTons)} t</Text>
                <Text style={styles.meta}>To {PORTS.find((entry) => entry.id === item.destination)?.city} - Due {formatDay(item.deadlineAtHours)} - Value {money(calculateCargoDeliveryValue(item, elapsedGameHours))}</Text>
                {calculateCargoDeliveryValue(item, elapsedGameHours) === 0 && vessel.voyageHoursRemaining === null && <>
                  {vessel.portId === item.destination && <Button mode="outlined" style={styles.button} onPress={() => deliverExpiredCargo(vessel.id, item.id)}>Deliver for EUR 0</Button>}
                  <Button mode="outlined" textColor="#a33f32" style={styles.button} onPress={() => dumpExpiredCargo(vessel.id, item.id)}>Dump cargo ({money(calculateCargoDisposalPenalty(item))} penalty)</Button>
                </>}
              </View>)}
            </View>
                </>}
              </ScrollView></Dialog.ScrollArea>
              <Dialog.Actions><Button onPress={() => setOperation(null)}>Close</Button></Dialog.Actions>
            </Dialog></Portal>
          </Card.Content></Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  summaryRoute: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, backgroundColor: '#f1f6f5', borderRadius: 10, padding: 11, marginTop: 12 }, summaryRouteText: { flex: 1 }, summaryValue: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 3 },
  gaugeRow: { flexDirection: 'row', gap: 16, marginTop: 13 }, gauge: { flex: 1 }, gaugeValue: { color: palette.ink, fontSize: 12, fontWeight: '800' }, fuelFill: { height: '100%', backgroundColor: '#d49b36' },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }, actionButton: { borderRadius: 9, borderColor: '#cfdfdc' }, actionLabel: { fontSize: 11, marginHorizontal: 8 }, operationDialog: { maxHeight: '85%' }, operationScroll: { maxHeight: 470, paddingHorizontal: 24 },
  screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, maxWidth: 620, width: '100%', alignSelf: 'center' },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }, title: { color: palette.ink, fontSize: 22, fontWeight: '800' }, subtitle: { color: palette.muted, fontSize: 12, marginTop: 3 }, count: { color: palette.sea, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  card: { backgroundColor: palette.white, borderRadius: 14, marginBottom: 10 }, label: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 }, homePortButton: { alignSelf: 'flex-start', marginTop: 10 }, sectionTitle: { color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 14, marginBottom: 10 }, purchaseHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, purchaseButton: { borderRadius: 9, marginTop: 4 }, purchaseOptions: { maxHeight: 300, paddingHorizontal: 0 }, purchaseTableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#d6e3e0' }, purchaseTableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderBottomWidth: 1, borderBottomColor: '#e8efed' }, purchaseSelectedRow: { backgroundColor: '#edf1f2', borderLeftWidth: 3, borderLeftColor: '#62747a' }, purchaseDisabledRow: { opacity: 0.65 }, purchaseCell: { paddingHorizontal: 12, color: palette.ink, fontSize: 12 }, vesselNameCell: { width: 150, fontWeight: '700' }, numericCell: { width: 90, textAlign: 'right' }, purchaseHeaderCell: { paddingVertical: 12 }, purchaseHeaderText: { color: palette.muted, fontSize: 11, fontWeight: '800' }, purchaseCash: { color: palette.muted, fontSize: 12, paddingHorizontal: 24, paddingBottom: 8 }, name: { color: palette.ink, fontSize: 16, fontWeight: '800' }, meta: { color: palette.muted, fontSize: 11, marginTop: 4 }, fuelWarning: { color: '#a32f28', fontSize: 11, fontWeight: '800', marginTop: 4 }, purchaseHint: { color: palette.muted, fontSize: 10, marginTop: 5, marginBottom: 8 }, empty: { color: palette.muted, fontSize: 12, marginBottom: 16 },
  speedSliderHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 5 }, speedPercent: { color: palette.ink, fontSize: 18, fontWeight: '800' }, sliderHitArea: { height: 36, justifyContent: 'center', marginHorizontal: 8, marginTop: 5 }, sliderDisabled: { opacity: 0.5 }, sliderRail: { height: 4, borderRadius: 2, backgroundColor: '#d8e2e0' }, sliderFill: { position: 'absolute', left: 0, height: 4, borderRadius: 2, backgroundColor: palette.sea }, sliderTick: { position: 'absolute', width: 2, height: 10, marginLeft: -1, backgroundColor: palette.muted }, sliderThumb: { position: 'absolute', width: 18, height: 18, borderRadius: 9, marginLeft: -9, backgroundColor: palette.white, borderWidth: 3, borderColor: palette.sea, elevation: 2 }, speedPresets: { height: 30, position: 'relative', marginHorizontal: 8, marginTop: 2 }, speedPreset: { position: 'absolute', width: 48, marginLeft: -24, paddingVertical: 5, alignItems: 'center', borderRadius: 12 }, speedPresetSelected: { backgroundColor: palette.paleSea }, speedPresetText: { color: palette.muted, fontSize: 11, fontWeight: '700' }, speedPresetTextSelected: { color: palette.sea }, vesselHeading: { flexDirection: 'row', alignItems: 'center' }, shipIcon: { height: 43, width: 43, borderRadius: 12, justifyContent: 'center', alignItems: 'center' }, shipEmoji: { fontSize: 22 }, vesselName: { flex: 1, marginLeft: 12 }, status: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#8d9898' }, underway: { backgroundColor: '#d79226' },
  detailPanel: { backgroundColor: '#f1f6f5', borderRadius: 11, padding: 13, marginTop: 16 }, value: { color: palette.ink, fontSize: 14, fontWeight: '700', marginTop: 5 }, metrics: { flexDirection: 'row', gap: 12, marginTop: 14 }, metric: { flex: 1 }, metricValue: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 5 }, deliveryStatus: { borderRadius: 9, padding: 10, marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, onTime: { backgroundColor: '#e5f4e9' }, late: { backgroundColor: '#fae9e6' }, deliveryStatusText: { color: palette.ink, fontSize: 11, fontWeight: '800' }, deliveryDay: { color: palette.ink, fontSize: 10 }, cargoPanel: { borderTopWidth: 1, borderTopColor: '#e8efed', marginTop: 16, paddingTop: 14 }, button: { borderRadius: 10, marginTop: 16 },
  maintenanceHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, conditionValue: { color: palette.sea, fontSize: 16, fontWeight: '800' }, conditionWarning: { color: '#a45a12' }, conditionTrack: { height: 7, backgroundColor: '#d8e2e0', borderRadius: 4, overflow: 'hidden', marginTop: 8, marginBottom: 7 }, conditionFill: { height: '100%', backgroundColor: palette.sea }, conditionFillWarning: { backgroundColor: '#d28b2b' }, conditionFillCritical: { backgroundColor: '#a33f32' }, conditionAlert: { color: '#8f5417', fontSize: 11, fontWeight: '800', marginTop: 2 }, conditionCritical: { color: '#a33f32' },
});
