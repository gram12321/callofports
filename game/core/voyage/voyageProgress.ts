import { MAYDAY_RECOVERY_SPEED_KMH, VESSEL_TYPES } from '../gameConstants';
import { advanceOfferMarket } from '../cargo/cargoEconomy';
import { calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh, calculateVoyageDurationHours } from './voyageCalculations';
import type { GameState } from '../gameTypes';

export function advanceVoyages(state: GameState, hours: number) {
  const underway = state.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null);
  const arrivalTimes = underway.map((vessel) => {
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const speed = vessel.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH : calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
    return calculateVoyageDurationHours(vessel.voyageDistanceRemainingKm!, speed);
  });
  const exhaustionTimes = underway.flatMap((vessel) => {
    if (vessel.maydayDiversion) return [];
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const speed = calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
    const fuelPerHour = speed * calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio);
    const exhaustionHours = vessel.fuelLiters / fuelPerHour;
    const arrivalHours = calculateVoyageDurationHours(vessel.voyageDistanceRemainingKm!, speed);
    return exhaustionHours + 0.000001 < arrivalHours ? [exhaustionHours] : [];
  });
  const elapsedThisStep = Math.min(hours, ...arrivalTimes, ...exhaustionTimes);
  const elapsedGameHours = state.elapsedGameHours + elapsedThisStep;
  const updatedState = advanceOfferMarket({
    ...state,
    elapsedGameHours,
    vessels: state.vessels.map((vessel) => {
      if (vessel.voyageHoursRemaining === null) return vessel;
      const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
      const speed = vessel.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH : calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
      const distanceTravelledKm = Math.min(vessel.voyageDistanceRemainingKm!, elapsedThisStep * speed);
      const distanceRemainingKm = Math.max(0, vessel.voyageDistanceRemainingKm! - distanceTravelledKm);
      const fuelLiters = vessel.maydayDiversion
        ? vessel.fuelLiters
        : Math.max(0, vessel.fuelLiters - distanceTravelledKm * calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio));
      return {
        ...vessel,
        fuelLiters,
        voyageDistanceRemainingKm: distanceRemainingKm,
        voyageHoursRemaining: calculateVoyageDurationHours(distanceRemainingKm, speed),
      };
    }),
  });

  return { state: updatedState, underwayCount: underway.length };
}
