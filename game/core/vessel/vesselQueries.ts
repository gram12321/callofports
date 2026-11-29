import type { CargoOffer, PortId } from '../gameTypes';

export function canAffordVessel(cash: number, price: number): boolean {
  return cash >= price;
}

export function calculateRefuelLiters(capacityLiters: number, currentLiters: number, targetRatio: number): number {
  return Math.max(0, Math.round(capacityLiters * targetRatio) - currentLiters);
}

export function calculateVoyageFuelShortfall(distanceKm: number, fuelLitersPerKm: number, fuelLiters: number): number {
  return Math.max(0, calculateVoyageFuelRequired(distanceKm, fuelLitersPerKm) - fuelLiters);
}

export function calculateVoyageFuelRequired(distanceKm: number, fuelLitersPerKm: number): number {
  return distanceKm * fuelLitersPerKm;
}

export function calculateProjectedArrival(elapsedGameHours: number, travelHours: number | null): number | null {
  return travelHours === null ? null : elapsedGameHours + travelHours;
}

export function isProjectedArrivalOnTime(arrival: number | null, deadline: number | null): boolean {
  return deadline !== null && arrival !== null && arrival <= deadline;
}

export function calculateVoyageProgress(distanceRemainingKm: number, totalDistanceKm: number): number {
  return Math.max(0, Math.min(1, 1 - distanceRemainingKm / totalDistanceKm));
}

export function getDestinationCargoDeadline(cargo: readonly CargoOffer[], destination: PortId | null): number | null {
  const deadlines = cargo.filter((item) => item.destination === destination).map((item) => item.deadlineAtHours);
  return deadlines.length ? Math.min(...deadlines) : null;
}
