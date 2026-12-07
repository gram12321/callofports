import { MAYDAY_RECOVERY_SPEED_KMH, VESSEL_TYPES } from '../gameConstants';
import { advanceOfferMarket } from '../cargo/cargoEconomy';
import { advanceVesselWear } from '../vessel/vesselWear';
import { calculateConditionAwareVoyageDurationHours, calculateSailingDistanceKm, calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh } from './voyageCalculations';
import type { GameState } from '../gameTypes';

export type ConditionCrossing = { vesselName: string; condition: number; level: 'warning' | 'critical' };

export function advanceVoyages(state: GameState, hours: number) {
  const underway = state.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null);
  const durationToDistance = (vessel: (typeof underway)[number], distanceKm: number) => {
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    if (vessel.maydayDiversion) return distanceKm / MAYDAY_RECOVERY_SPEED_KMH;
    return calculateConditionAwareVoyageDurationHours(type, vessel.activeCargo, vessel.speedRatio, vessel.condition, vessel.structuralCondition, distanceKm);
  };
  const arrivalTimes = underway.map((vessel) => durationToDistance(vessel, vessel.voyageDistanceRemainingKm!));
  const exhaustionTimes = underway.flatMap((vessel) => {
    if (vessel.maydayDiversion) return [];
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const fuelPerKm = calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio);
    const distanceUntilExhaustion = vessel.fuelLiters / fuelPerKm;
    return distanceUntilExhaustion + 0.000001 < vessel.voyageDistanceRemainingKm!
      ? [durationToDistance(vessel, distanceUntilExhaustion)]
      : [];
  });
  const elapsedThisStep = Math.min(hours, ...arrivalTimes, ...exhaustionTimes);
  const elapsedGameHours = state.elapsedGameHours + elapsedThisStep;
  const conditionCrossings: ConditionCrossing[] = [];
  const nextVessels = state.vessels.map((vessel) => {
    if (vessel.voyageHoursRemaining === null) return vessel;
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const travelHours = Math.min(elapsedThisStep, durationToDistance(vessel, vessel.voyageDistanceRemainingKm!));
    const wearSpeedRatio = vessel.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH / type.speedKmh : vessel.speedRatio;
    const wear = advanceVesselWear(vessel.condition, vessel.structuralCondition, travelHours, wearSpeedRatio);
    const distanceTravelledKm = Math.min(vessel.voyageDistanceRemainingKm!, vessel.maydayDiversion
      ? travelHours * MAYDAY_RECOVERY_SPEED_KMH
      : calculateSailingDistanceKm(type, vessel.activeCargo, vessel.speedRatio, vessel.condition, vessel.structuralCondition, travelHours));
    const distanceRemainingKm = Math.max(0, vessel.voyageDistanceRemainingKm! - distanceTravelledKm);
    const fuelLiters = vessel.maydayDiversion
      ? vessel.fuelLiters
      : Math.max(0, vessel.fuelLiters - distanceTravelledKm * calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio));
    if (vessel.condition > 0.5 && wear.condition <= 0.5) conditionCrossings.push({ vesselName: type.name, condition: wear.condition, level: 'warning' });
    if (vessel.condition > 0.25 && wear.condition <= 0.25) conditionCrossings.push({ vesselName: type.name, condition: wear.condition, level: 'critical' });
    return {
      ...vessel,
      condition: wear.condition,
      structuralCondition: wear.structuralCondition,
      fuelLiters,
      voyageDistanceRemainingKm: distanceRemainingKm,
      voyageHoursRemaining: durationToDistance({ ...vessel, condition: wear.condition, structuralCondition: wear.structuralCondition }, distanceRemainingKm),
    };
  });
  const updatedState = advanceOfferMarket({ ...state, elapsedGameHours, vessels: nextVessels });
  return { state: updatedState, underwayCount: underway.length, conditionCrossings };
}
