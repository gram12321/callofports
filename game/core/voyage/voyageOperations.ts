import { PORTS, VESSEL_TYPES } from '../gameConstants';
import { calculateConditionAwareVoyageDurationHours, calculateVesselFuelLitersPerKm } from './voyageCalculations';
import { calculateVoyageFuelRequired } from '../vessel/vesselQueries';
import type { GameState, PortId } from '../gameTypes';

export function setVesselDestination(state: GameState, vesselId: string, destination: PortId): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel || vessel.voyageHoursRemaining !== null) return { ...state, notice: { kind: 'choose-a-destination-while-in-port' } };
  if (destination === vessel.portId || !state.routes[`${vessel.portId}:${destination}`]) return { ...state, notice: { kind: 'choose-a-different-port-with-an-available-route' } };
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, destination } : candidate), notice: { kind: 'destination-set', city: PORTS.find((port) => port.id === destination)?.city } };
}

export function startVoyage(state: GameState, vesselId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel?.destination) return { ...state, notice: { kind: 'choose-a-destination-before-departure' } };
  if (vessel.voyageHoursRemaining !== null) return { ...state, notice: { kind: 'this-vessel-is-already-underway' } };
  const route = state.routes[`${vessel.portId}:${vessel.destination}`];
  if (!route) return { ...state, notice: { kind: 'no-route-is-available-to-this-destination' } };
  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const fuelRequired = calculateVoyageFuelRequired(route.distanceKm, calculateVesselFuelLitersPerKm(vesselType, vessel.activeCargo, vessel.speedRatio));
  if (fuelRequired > vessel.fuelLiters) return { ...state, notice: fuelRequired > vesselType.fuelCapacityLiters ? { kind: 'fuel-range-exceeded' } : { kind: 'insufficient-voyage-fuel' } };
  const travelHours = calculateConditionAwareVoyageDurationHours(vesselType, vessel.activeCargo, vessel.speedRatio, vessel.condition, vessel.structuralCondition, route.distanceKm);
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, maydayDiversion: null, voyageDistanceRemainingKm: route.distanceKm, voyageHoursRemaining: travelHours } : candidate), notice: { kind: 'voyage-started', vesselName: vesselType.name, hours: travelHours } };
}
