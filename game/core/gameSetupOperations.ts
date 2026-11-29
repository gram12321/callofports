import { INITIAL_RANDOM_SEED, PORTS, STARTING_CASH } from './gameConstants';
import { createOffers, initialOfferCounts, initialOfferSchedule } from './cargo/cargoEconomy';
import { initialCountryEconomy, initialPortEconomy } from './economy/economyOperations';
import type { GameState, PortId, RouteCatalog } from './gameTypes';

export function createNewGame(routes: RouteCatalog): GameState {
  const portEconomy = initialPortEconomy();
  const countryEconomy = initialCountryEconomy();
  const initialCounts = initialOfferCounts({ portEconomy, countryEconomy }, INITIAL_RANDOM_SEED);
  const generated = createOffers({ routes, portEconomy, countryEconomy, elapsedGameHours: 0 }, initialCounts.seed, initialCounts.counts);
  const schedule = initialOfferSchedule({ portEconomy, countryEconomy, elapsedGameHours: 0 }, generated.seed);
  return {
    routes,
    companyName: '',
    hasCompletedWelcome: false,
    cash: STARTING_CASH,
    financeTransactions: [{ id: 'finance-1', elapsedGameHours: 0, description: 'Starting company capital', amount: STARTING_CASH, category: 'capital', cashAfter: STARTING_CASH }],
    homePort: null,
    vessels: [],
    pendingMaydayEvents: [],
    elapsedGameHours: 0,
    nextOfferAtHoursByPort: schedule.schedule,
    offers: generated.offers,
    portEconomy,
    countryEconomy,
    randomSeed: schedule.seed,
    notice: { kind: 'choose-your-home-port-then-buy-your-first-vessel' },
  };
}

export function setHomePort(state: GameState, portId: PortId): GameState {
  return { ...state, homePort: portId, notice: { kind: 'home-port-set', city: PORTS.find((port) => port.id === portId)?.city } };
}
