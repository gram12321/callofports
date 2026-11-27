import { VESSEL_SPEED_KMH } from './gameConstants';

export function calculateVoyageDurationHours(distanceKm: number): number {
  return distanceKm / VESSEL_SPEED_KMH;
}
