import type { WaterRoute } from '../navigation/navigation';
import { CARGO_TYPES, PORTS } from './gameConstants';

export type PortId = (typeof PORTS)[number]['id'];
export type CargoTypeId = (typeof CARGO_TYPES)[number]['id'];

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

export type GameState = {
  routes: RouteCatalog;
  cash: number;
  hasShip: boolean;
  shipPort: PortId;
  elapsedGameHours: number;
  nextOfferRefreshAtHours: number;
  offers: CargoOffer[];
  activeCargo: CargoOffer | null;
  portEconomy: Record<PortId, PortEconomy>;
  countryEconomy: Record<string, CountryEconomy>;
  voyageHoursRemaining: number | null;
  randomSeed: number;
  notice: string;
};
