import { GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY } from '../time/timeConstants';
import type { VesselTypeDefinition } from './vesselTypes';

export const VESSEL_USEFUL_LIFE_YEARS = 20;
export const VESSEL_USEFUL_LIFE_HOURS = VESSEL_USEFUL_LIFE_YEARS * GAME_DAYS_PER_YEAR * GAME_HOURS_PER_DAY;
export const VESSEL_MIN_SPEED_RATIO = 0.01;
export const VESSEL_MAX_SPEED_RATIO = 1;
export const VESSEL_OPTIMAL_FUEL_SPEED_RATIO = 0.5;
export const VESSEL_HIGH_SPEED_FUEL_PENALTY = 3;
export const VESSEL_MIN_SPEED_FUEL_MULTIPLIER = 0.5;
export const VESSEL_REFERENCE_WEIGHT_TONS = 1_000;
export const VESSEL_WEIGHT_FUEL_EXPONENT = 2 / 3;
export const VESSEL_WEIGHT_SPEED_EXPONENT = 1 / 3;
export const VESSEL_COMMON_CRUISE_SPEED_RATIO = 0.5;
// Calibrated so integrating the smooth 100%-90% wear curve takes 1,000 cruise hours.
export const VESSEL_CONDITION_BASE_WEAR_PER_HOUR = 0.0000870419751367103;
export const VESSEL_STRUCTURAL_WEAR_PER_HOUR = 0.00001;
export const VESSEL_MIN_CONDITION_SPEED_MULTIPLIER = 0.5;
export const VESSEL_TYPES = [
  { id: 'coastal-trader', name: 'Coastal Trader', price: 25_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 1_000, speedKmh: 22, capacityTons: 2_000, fuelCapacityLiters: 30_000, fuelLitersPerKm: 1, color: 0xfff4d5 },
  { id: 'express-freighter', name: 'Express Freighter', price: 60_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 1_200, speedKmh: 30, capacityTons: 1_500, fuelCapacityLiters: 45_000, fuelLitersPerKm: 1.5, color: 0x68d9ef },
  { id: 'bulk-freighter', name: 'Bulk Freighter', price: 100_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 3_000, speedKmh: 18, capacityTons: 5_000, fuelCapacityLiters: 70_000, fuelLitersPerKm: 2, color: 0xf2b653 },
] as const satisfies readonly VesselTypeDefinition[];
