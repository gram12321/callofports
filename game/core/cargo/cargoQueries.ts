import type { CargoOffer, PortId, Vessel } from '../gameTypes';

export function getCargoOfferExpiryHours(offer: CargoOffer): number {
  return offer.deadlineAtHours - offer.decayPeriodHours / 2;
}

export function calculateMaximumCargoLoad(offerAmount: number, availableCapacity: number): number {
  return Math.min(offerAmount, availableCapacity);
}

export function calculateCargoValuePerTon(offer: CargoOffer): number {
  return offer.payout / offer.amountTons;
}

export function isCargoOverdue(offer: CargoOffer, elapsedGameHours: number): boolean {
  return offer.deadlineAtHours <= elapsedGameHours;
}

export function calculateCargoWeightTons(cargo: readonly { amountTons: number }[]): number {
  return cargo.reduce((sum, item) => sum + item.amountTons, 0);
}

export function calculateAvailableCargoCapacity(capacityTons: number, cargo: readonly { amountTons: number }[]): number {
  return capacityTons - calculateCargoWeightTons(cargo);
}

export function isValidCargoLoadAmount(amountTons: number, availableCapacity: number, offerAmount: number): boolean {
  return Number.isSafeInteger(amountTons) && amountTons > 0 && amountTons <= calculateMaximumCargoLoad(offerAmount, availableCapacity);
}

export function canVesselLoadCargo(vessel: Vessel, capacityTons: number, origin?: PortId): boolean {
  return vessel.voyageHoursRemaining === null && (origin === undefined || vessel.portId === origin)
    && calculateAvailableCargoCapacity(capacityTons, vessel.activeCargo) > 0;
}
