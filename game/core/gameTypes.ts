import type { WaterRoute } from '../navigation/navigation';
import { CARGO_TYPES, PORTS } from './gameConstants';

export type PortId = (typeof PORTS)[number]['id'];
export type CargoTypeId = (typeof CARGO_TYPES)[number]['id'];

export type CargoOffer = {
  id: string;
  origin: PortId;
  destination: PortId;
  cargoType: CargoTypeId;
  distanceKm: number;
  payout: number;
};

export type RouteCatalog = Record<string, WaterRoute>;

export type GameState = {
  routes: RouteCatalog;
  cash: number;
  hasShip: boolean;
  shipPort: PortId;
  elapsedGameHours: number;
  offers: CargoOffer[];
  activeCargo: CargoOffer | null;
  voyageHoursRemaining: number | null;
  randomSeed: number;
  notice: string;
};
