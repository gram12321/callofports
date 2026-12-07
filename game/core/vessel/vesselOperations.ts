import { MAYDAY_RECOVERY_SPEED_KMH, PORTS, VESSEL_TYPES } from '../gameConstants';
import { calculateConditionAwareVoyageDurationHours } from '../voyage/voyageCalculations';
import { calculateRefuelCost } from '../fuel/fuelCalculations';
import { calculateRefuelLiters, canAffordVessel } from './vesselQueries';
import type { GameState, Vessel, VesselTypeId } from '../gameTypes';

export function buyVessel(state: GameState, typeId: VesselTypeId): GameState {
  const vesselType = VESSEL_TYPES.find((item) => item.id === typeId);
  if (!vesselType) return state;
  if (!state.homePort) return { ...state, notice: { kind: 'choose-a-home-port-before-buying-a-vessel' } };
  if (!canAffordVessel(state.cash, vesselType.price)) return { ...state, notice: { kind: 'vessel-too-expensive', vesselName: vesselType.name } };
  const vessel: Vessel = {
    id: `vessel-${state.vessels.length + 1}`,
    typeId,
    purchasedAtHours: state.elapsedGameHours,
    fuelLiters: vesselType.fuelCapacityLiters,
    speedRatio: 1,
    condition: 1,
    structuralCondition: 1,
    maintenanceTarget: 0.9,
    voyageDistanceRemainingKm: null,
    maydayDiversion: null,
    portId: state.homePort,
    activeCargo: [],
    destination: null,
    voyageHoursRemaining: null,
  };
  return {
    ...state,
    cash: state.cash - vesselType.price,
    financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `${vesselType.name} purchased`, amount: -vesselType.price, category: 'capital', cashAfter: state.cash - vesselType.price }],
    vessels: [...state.vessels, vessel],
    notice: { kind: 'vessel-purchased', vesselName: vesselType.name, city: PORTS.find((port) => port.id === state.homePort)?.city },
  };
}

export function setVesselSpeed(state: GameState, vesselId: string, speedRatio: number): GameState {
  if (!Number.isFinite(speedRatio)) return state;
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel) return state;
  const normalizedSpeed = Math.round(Math.max(0.01, Math.min(1, speedRatio)) * 100) / 100;
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  return {
    ...state,
    vessels: state.vessels.map((candidate) => candidate.id !== vesselId ? candidate : {
      ...candidate,
      speedRatio: normalizedSpeed,
      voyageHoursRemaining: candidate.voyageDistanceRemainingKm === null
        ? candidate.voyageHoursRemaining
        : candidate.maydayDiversion
          ? candidate.voyageDistanceRemainingKm / MAYDAY_RECOVERY_SPEED_KMH
          : calculateConditionAwareVoyageDurationHours(type, candidate.activeCargo, normalizedSpeed, candidate.condition, candidate.structuralCondition, candidate.voyageDistanceRemainingKm),
    }),
  };
}

export function refuelVessel(state: GameState, vesselId: string, targetRatio: number): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel || vessel.voyageHoursRemaining !== null) return { ...state, notice: { kind: 'refuelling-is-only-available-in-port' } };
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  if (!Number.isFinite(targetRatio)) return state;
  const targetFuelLiters = Math.round(type.fuelCapacityLiters * Math.max(0.01, Math.min(1, targetRatio)));
  const litresAdded = calculateRefuelLiters(type.fuelCapacityLiters, vessel.fuelLiters, Math.max(0.01, Math.min(1, targetRatio)));
  if (litresAdded === 0) return { ...state, notice: { kind: 'fuel-already-present', vesselName: type.name } };
  const nation = state.countryEconomy[PORTS.find((port) => port.id === vessel.portId)!.country];
  const cost = calculateRefuelCost(vessel.portId, nation, litresAdded);
  if (cost > state.cash) return { ...state, notice: { kind: 'refuel-too-expensive', cost } };
  const cash = state.cash - cost;
  const port = PORTS.find((candidate) => candidate.id === vessel.portId)!;
  return {
    ...state,
    cash,
    financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `Fuel purchase in ${port.city}`, amount: -cost, category: 'expense', cashAfter: cash }],
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, fuelLiters: targetFuelLiters } : candidate),
    notice: { kind: 'refuelled', vesselName: type.name, litresAdded, cost },
  };
}

export function calculateVesselValue(vessel: Vessel, elapsedGameHours: number): number {
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId);
  if (!type) return 0;
  const ageHours = Math.max(0, elapsedGameHours - vessel.purchasedAtHours);
  const remainingValueRatio = Math.max(0, 1 - ageHours / type.usefulLifeHours);
  return Math.round(type.price * remainingValueRatio);
}
