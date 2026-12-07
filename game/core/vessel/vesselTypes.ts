import type { VESSEL_TYPES } from './vesselConstants';
import type { CargoOffer } from '../cargo/cargoTypes';
import type { PortId } from '../port/portTypes';

export type VesselTypeDefinition = { id: string; name: string; price: number; usefulLifeHours: number; weightTons: number; speedKmh: number; capacityTons: number; fuelCapacityLiters: number; fuelLitersPerKm: number; color: number };
export type VesselTypeId = (typeof VESSEL_TYPES)[number]['id'];

export type Vessel = {
  id: string;
  typeId: VesselTypeId;
  purchasedAtHours: number;
  fuelLiters: number;
  speedRatio: number;
  condition: number;
  structuralCondition: number;
  maintenanceTarget: number;
  voyageDistanceRemainingKm: number | null;
  maydayDiversion: { portId: PortId; startPoint: { lat: number; lon: number }; distanceKm: number } | null;
  portId: PortId;
  activeCargo: CargoOffer[];
  destination: PortId | null;
  voyageHoursRemaining: number | null;
};
