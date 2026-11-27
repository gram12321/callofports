import type { WaterRoute } from '../navigation/navigation';
import { CARGO_TYPES, PORTS, VESSEL_TYPES } from './gameConstants';

export type PortId = (typeof PORTS)[number]['id'];
export type CargoTypeId = (typeof CARGO_TYPES)[number]['id'];
export type VesselTypeId = (typeof VESSEL_TYPES)[number]['id'];

export type CargoOffer = {
  id: string;
  origin: PortId;
  destination: PortId;
  cargoType: CargoTypeId;
  amountTons: number;
  distanceKm: number;
  createdAtHours: number;
  deadlineAtHours: number;
  decayPeriodHours: number;
  basePayout: number;
  payout: number;
};

export type PortEconomy = { size: number; incomingRatio: number; goodsRatios: Record<CargoTypeId, number> };
export type CountryEconomy = { wealth: number; goodsRatios: Record<CargoTypeId, number> };

export type RouteCatalog = Record<string, WaterRoute>;

export type Vessel = {
  id: string;
  typeId: VesselTypeId;
  portId: PortId;
  activeCargo: CargoOffer | null;
  voyageHoursRemaining: number | null;
};

export type GameState = {
  routes: RouteCatalog;
  companyName: string;
  hasCompletedWelcome: boolean;
  cash: number;
  homePort: PortId | null;
  vessels: Vessel[];
  elapsedGameHours: number;
  nextOfferAtHoursByPort: Record<PortId, number | null>;
  offers: CargoOffer[];
  portEconomy: Record<PortId, PortEconomy>;
  countryEconomy: Record<string, CountryEconomy>;
  randomSeed: number;
  notice: string;
};
