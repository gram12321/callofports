import { VESSEL_HIGH_SPEED_FUEL_PENALTY, VESSEL_MIN_SPEED_FUEL_MULTIPLIER, VESSEL_MAX_SPEED_RATIO, VESSEL_MIN_SPEED_RATIO, VESSEL_OPTIMAL_FUEL_SPEED_RATIO, VESSEL_REFERENCE_WEIGHT_TONS, VESSEL_WEIGHT_FUEL_EXPONENT, VESSEL_WEIGHT_SPEED_EXPONENT, VESSEL_MIN_CONDITION_SPEED_MULTIPLIER } from '../gameConstants';
import { advanceVesselWear } from '../vessel/vesselWear';

type VesselPerformance = { weightTons: number; speedKmh: number; fuelLitersPerKm: number };
type CargoWeight = { amountTons: number };

export function calculateVesselWeightTons(type: VesselPerformance, cargo: readonly CargoWeight[]): number {
  return type.weightTons + cargo.reduce((sum, item) => sum + item.amountTons, 0);
}

export function calculateVesselSpeedKmh(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number, condition = 1, structuralCondition = 1): number {
  const selectedSpeed = Math.max(VESSEL_MIN_SPEED_RATIO, Math.min(VESSEL_MAX_SPEED_RATIO, speedRatio));
  const conditionSpeedMultiplier = Math.max(VESSEL_MIN_CONDITION_SPEED_MULTIPLIER, 0.5 + 0.5 * Math.max(0, Math.min(1, condition)));
  return type.speedKmh * selectedSpeed * conditionSpeedMultiplier * (VESSEL_REFERENCE_WEIGHT_TONS / calculateVesselWeightTons(type, cargo)) ** VESSEL_WEIGHT_SPEED_EXPONENT;
}

export function calculateVesselFuelLitersPerKm(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number): number {
  return type.fuelLitersPerKm * (calculateVesselWeightTons(type, cargo) / VESSEL_REFERENCE_WEIGHT_TONS) ** VESSEL_WEIGHT_FUEL_EXPONENT * calculateFuelBurnMultiplier(speedRatio);
}

export function calculateVoyageDurationHours(distanceKm: number, speedKmh: number): number {
  return distanceKm / speedKmh;
}

export function calculateSailingDistanceKm(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number, condition: number, structuralCondition: number, hours: number): number {
  let remainingHours = Math.max(0, hours);
  let distanceKm = 0;
  let currentCondition = condition;
  let currentStructuralCondition = structuralCondition;
  while (remainingHours > 0 && currentCondition > 0) {
    const stepHours = Math.min(24, remainingHours);
    const midpointWear = advanceVesselWear(currentCondition, currentStructuralCondition, stepHours / 2, speedRatio);
    const speed = calculateVesselSpeedKmh(type, cargo, speedRatio, midpointWear.condition, midpointWear.structuralCondition);
    distanceKm += speed * stepHours;
    const endWear = advanceVesselWear(currentCondition, currentStructuralCondition, stepHours, speedRatio);
    currentCondition = endWear.condition;
    currentStructuralCondition = endWear.structuralCondition;
    remainingHours -= stepHours;
  }
  if (remainingHours > 0) distanceKm += calculateVesselSpeedKmh(type, cargo, speedRatio, 0, currentStructuralCondition) * remainingHours;
  return distanceKm;
}

export function calculateConditionAwareVoyageDurationHours(type: VesselPerformance, cargo: readonly CargoWeight[], speedRatio: number, condition: number, structuralCondition: number, distanceKm: number): number {
  if (distanceKm <= 0) return 0;
  const speedFloor = calculateVesselSpeedKmh(type, cargo, speedRatio, 0, 1);
  let low = 0;
  let high = distanceKm / speedFloor;
  for (let iteration = 0; iteration < 30; iteration += 1) {
    const middle = (low + high) / 2;
    const covered = calculateSailingDistanceKm(type, cargo, speedRatio, condition, structuralCondition, middle);
    if (covered < distanceKm) low = middle;
    else high = middle;
  }
  return high;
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
