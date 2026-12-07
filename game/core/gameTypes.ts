import type { GameNotice } from './noticeTypes';
import type { WaterRoute } from '../navigation/navigation';
import type { CargoOffer } from './cargo/cargoTypes';
import type { CountryEconomy } from './country/countryTypes';
import type { FinanceTransaction } from './finance/financeTypes';
import type { PortEconomy, PortId } from './port/portTypes';
import type { Vessel } from './vessel/vesselTypes';

export * from './cargo/cargoTypes';
export * from './country/countryTypes';
export * from './finance/financeTypes';
export * from './port/portTypes';
export * from './vessel/vesselTypes';

export type RouteCatalog = Record<string, WaterRoute>;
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
  notice: GameNotice;
};
