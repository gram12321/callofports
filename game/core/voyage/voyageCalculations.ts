import { VESSEL_HIGH_SPEED_FUEL_PENALTY, VESSEL_MIN_SPEED_FUEL_MULTIPLIER, VESSEL_MAX_SPEED_RATIO, VESSEL_MIN_SPEED_RATIO, VESSEL_OPTIMAL_FUEL_SPEED_RATIO, VESSEL_REFERENCE_WEIGHT_TONS, VESSEL_WEIGHT_FUEL_EXPONENT, VESSEL_WEIGHT_SPEED_EXPONENT } from '../gameConstants';

type VesselPerformance = { weightTons: number; speedKmh: number; fuelLitersPerKm: number };
type CargoWeight = { amountTons: number };

export function calculateVesselWeightTons(type: VesselPerformance, cargo: readonly CargoWeight[]): number {
  return type.weightTons + cargo.reduce((sum, item) => sum + item.amountTons, 0);
}

export function calculateVesselSpeedKmh(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number): number {
  return type.speedKmh * speedRatio * (VESSEL_REFERENCE_WEIGHT_TONS / calculateVesselWeightTons(type, cargo)) ** VESSEL_WEIGHT_SPEED_EXPONENT;
}

export function calculateVesselFuelLitersPerKm(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number): number {
  return type.fuelLitersPerKm * (calculateVesselWeightTons(type, cargo) / VESSEL_REFERENCE_WEIGHT_TONS) ** VESSEL_WEIGHT_FUEL_EXPONENT * calculateFuelBurnMultiplier(speedRatio);
}

export function calculateVoyageDurationHours(distanceKm: number, speedKmh: number): number {
  return distanceKm / speedKmh;
}

export function calculateFuelBurnMultiplier(speedRatio: number): number {
  const speed = Math.max(VESSEL_MIN_SPEED_RATIO, Math.min(VESSEL_MAX_SPEED_RATIO, speedRatio));
  if (speed <= VESSEL_OPTIMAL_FUEL_SPEED_RATIO) {
    const speedAboveMinimum = (speed - VESSEL_MIN_SPEED_RATIO) / (VESSEL_OPTIMAL_FUEL_SPEED_RATIO - VESSEL_MIN_SPEED_RATIO);
    return VESSEL_MIN_SPEED_FUEL_MULTIPLIER + (1 - VESSEL_MIN_SPEED_FUEL_MULTIPLIER) * speedAboveMinimum ** 2;
  }

  const distanceFromOptimal = (speed - VESSEL_OPTIMAL_FUEL_SPEED_RATIO) / (VESSEL_MAX_SPEED_RATIO - VESSEL_OPTIMAL_FUEL_SPEED_RATIO);
  return 1 + VESSEL_HIGH_SPEED_FUEL_PENALTY * distanceFromOptimal ** 3;
}
