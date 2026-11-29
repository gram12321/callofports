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
export type CountryEconomy = { wealth: number; netExporter: boolean; goodsRatios: Record<CargoTypeId, number> };

export type RouteCatalog = Record<string, WaterRoute>;

export type Vessel = {
  id: string;
  typeId: VesselTypeId;
  purchasedAtHours: number;
  fuelLiters: number;
  speedRatio: number;
  voyageDistanceRemainingKm: number | null;
  maydayDiversion: { portId: PortId; startPoint: { lat: number; lon: number }; distanceKm: number } | null;
  portId: PortId;
  activeCargo: CargoOffer[];
  destination: PortId | null;
  voyageHoursRemaining: number | null;
};

export type FinanceTransaction = {
  id: string;
  elapsedGameHours: number;
  description: string;
  amount: number;
  category: 'income' | 'capital' | 'expense';
  cashAfter: number;
};

export type MaydayEvent = {
  id: string;
  vesselId: string;
  vesselName: string;
  portId: PortId;
  distanceKm: number;
  cost: number;
  elapsedGameHours: number;
};

export type GameState = {
  routes: RouteCatalog;
  companyName: string;
  hasCompletedWelcome: boolean;
  cash: number;
  financeTransactions: FinanceTransaction[];
  homePort: PortId | null;
  vessels: Vessel[];
  pendingMaydayEvents: MaydayEvent[];
  elapsedGameHours: number;
  nextOfferAtHoursByPort: Record<PortId, number | null>;
  offers: CargoOffer[];
  portEconomy: Record<PortId, PortEconomy>;
  countryEconomy: Record<string, CountryEconomy>;
  randomSeed: number;
  notice: string;
};
