import { CARGO_TYPES, INITIAL_RANDOM_SEED, OFFER_REFRESH_HOURS, PARTIAL_LOAD_PAYOUT_PENALTY, PORTS, SHIP_CARGO_CAPACITY_TONS, SHIP_PRICE, STARTING_CASH } from './gameConstants';
import { createOffers, initialCountryEconomy, initialOfferCounts, initialPortEconomy, refreshOffers } from './cargoEconomy';
import { calculateVoyageDurationHours } from './voyageCalculations';
import { formatDurationHours } from '../../shared/durationFormat';
import { formatEuro } from '../../shared/numberFormat';
import type { CountryEconomy, GameState, PortEconomy, PortId, RouteCatalog } from './gameTypes';

export function createNewGame(routes: RouteCatalog): GameState {
  const portEconomy = initialPortEconomy();
  const countryEconomy = initialCountryEconomy();
  const initialCounts = initialOfferCounts({ portEconomy, countryEconomy }, INITIAL_RANDOM_SEED);
  const generated = createOffers({ routes, portEconomy, countryEconomy, elapsedGameHours: 0 }, initialCounts.seed, initialCounts.counts);
  return {
    routes,
    cash: STARTING_CASH,
    hasShip: false,
    shipPort: 'rotterdam',
    elapsedGameHours: 0,
    nextOfferRefreshAtHours: OFFER_REFRESH_HOURS,
    offers: generated.offers,
    activeCargo: null,
    portEconomy,
    countryEconomy,
    voyageHoursRemaining: null,
    randomSeed: generated.seed,
    notice: 'Buy your first ship to start moving cargo.',
  };
}

export function buyShip(state: GameState): GameState {
  if (state.hasShip) return { ...state, notice: 'You already own a ship.' };
  if (state.cash < SHIP_PRICE) return { ...state, notice: 'Not enough cash to buy this ship.' };
  return {
    ...state,
    cash: state.cash - SHIP_PRICE,
    hasShip: true,
    notice: 'Ship purchased. Choose a cargo contract in Rotterdam.',
  };
}

export function setPortEconomy(state: GameState, portId: PortId, economy: PortEconomy): GameState {
  return { ...state, portEconomy: { ...state.portEconomy, [portId]: economy } };
}

export function setCountryEconomy(state: GameState, country: string, economy: CountryEconomy): GameState {
  if (!(country in state.countryEconomy)) return state;
  return { ...state, countryEconomy: { ...state.countryEconomy, [country]: economy } };
}

export function acceptCargo(state: GameState, offerId: string): GameState {
  if (!state.hasShip) return { ...state, notice: 'Buy a ship before accepting cargo.' };
  if (state.activeCargo) return { ...state, notice: 'Deliver your current cargo first.' };

  const offer = state.offers.find(
    (candidate) => candidate.id === offerId && candidate.origin === state.shipPort,
  );
  if (!offer) return { ...state, notice: 'That cargo is no longer available here.' };

  const loadedTons = Math.min(offer.amountTons, SHIP_CARGO_CAPACITY_TONS);
  const loadedFraction = loadedTons / offer.amountTons;
  const payoutMultiplier = loadedTons < offer.amountTons ? 1 - PARTIAL_LOAD_PAYOUT_PENALTY : 1;
  const loadedOffer = { ...offer, amountTons: loadedTons, basePayout: Math.round(offer.basePayout * loadedFraction * payoutMultiplier), payout: Math.round(offer.payout * loadedFraction * payoutMultiplier) };
  const remainingTons = offer.amountTons - loadedTons;
  const remainingOffer = remainingTons > 0
    ? { ...offer, amountTons: remainingTons, basePayout: Math.round(offer.basePayout * (1 - loadedFraction)), payout: Math.round(offer.payout * (1 - loadedFraction)) }
    : null;

  return {
    ...state,
    offers: state.offers.flatMap((candidate) => candidate.id !== offerId ? [candidate] : remainingOffer ? [remainingOffer] : []),
    activeCargo: loadedOffer,
    notice: `Loaded ${loadedTons.toLocaleString()} t. Sail to ${PORTS.find((port) => port.id === offer.destination)?.city}.`,
  };
}

export function startVoyage(state: GameState): GameState {
  if (!state.hasShip || !state.activeCargo) {
    return { ...state, notice: 'Accept a cargo contract before departure.' };
  }
  if (state.voyageHoursRemaining !== null) {
    return { ...state, notice: 'Your vessel is already underway.' };
  }

  const travelHours = calculateVoyageDurationHours(state.activeCargo.distanceKm);
  return {
    ...state,
    voyageHoursRemaining: travelHours,
    notice: `Departed. Estimated travel time: ${formatDurationHours(travelHours)}.`,
  };
}

function completeDelivery(state: GameState): GameState {
  const delivered = state.activeCargo;
  if (!delivered) return state;
  const destination = PORTS.find((port) => port.id === delivered.destination);
  const earned = Math.round(delivered.payout * Math.max(0, 1 - Math.max(0, state.elapsedGameHours - delivered.deadlineAtHours) / delivered.decayPeriodHours));
  return {
    ...state,
    cash: state.cash + earned,
    shipPort: delivered.destination,
    activeCargo: null,
    voyageHoursRemaining: null,
    notice: `Delivered ${CARGO_TYPES.find((cargo) => cargo.id === delivered.cargoType)?.name} in ${destination?.city}. Earned ${formatEuro(earned)}.`,
  };
}

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;

  if (state.voyageHoursRemaining === null) {
    return refreshOffers({
      ...state,
      elapsedGameHours: state.elapsedGameHours + hours,
      notice: `Time advanced by ${formatDurationHours(hours)}.`,
    });
  }

  const elapsedThisStep = Math.min(hours, state.voyageHoursRemaining);
  const remainingHours = state.voyageHoursRemaining - elapsedThisStep;
  const updatedState = refreshOffers({
    ...state,
    elapsedGameHours: state.elapsedGameHours + elapsedThisStep,
    voyageHoursRemaining: remainingHours,
  });

  if (remainingHours <= 0.000001) {
    return completeDelivery({ ...updatedState, voyageHoursRemaining: 0 });
  }

  return {
    ...updatedState,
    notice: `Underway. ${formatDurationHours(remainingHours)} until arrival.`,
  };
}
