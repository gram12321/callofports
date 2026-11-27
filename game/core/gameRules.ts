import {
  CARGO_TYPES,
  INITIAL_RANDOM_SEED,
  OFFER_COUNT_PER_PORT,
  PORTS,
  ROUTE_DISTANCE_NM,
  SHIP_PRICE,
  STARTING_CASH,
  VESSEL_SPEED_KNOTS,
} from './gameConstants';
import type { CargoOffer, GameState, PortId } from './gameTypes';

function nextRandom(seed: number): { value: number; seed: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { value: nextSeed / 0x1_0000_0000, seed: nextSeed };
}

function routeDistance(origin: PortId, destination: PortId): number {
  const key = [origin, destination].sort().join('-');
  return ROUTE_DISTANCE_NM[key];
}

function createOffers(seed: number): { offers: CargoOffer[]; seed: number } {
  const offers: CargoOffer[] = [];
  let currentSeed = seed;

  PORTS.forEach((origin, portIndex) => {
    for (let index = 0; index < OFFER_COUNT_PER_PORT; index += 1) {
      const destination = PORTS[(portIndex + index + 1) % PORTS.length];
      const cargo = CARGO_TYPES[(portIndex + index) % CARGO_TYPES.length];
      const roll = nextRandom(currentSeed);
      currentSeed = roll.seed;
      const distance = routeDistance(origin.id, destination.id);
      const variation = 0.85 + roll.value * 0.3;

      offers.push({
        id: `${origin.id}-${index}-${currentSeed}`,
        origin: origin.id,
        destination: destination.id,
        cargoType: cargo.id,
        distanceNm: distance,
        payout: Math.round(distance * cargo.baseRate * variation),
      });
    }
  });

  return { offers, seed: currentSeed };
}

export function createNewGame(): GameState {
  const generated = createOffers(INITIAL_RANDOM_SEED);
  return {
    cash: STARTING_CASH,
    hasShip: false,
    shipPort: 'rotterdam',
    elapsedGameHours: 0,
    offers: generated.offers,
    activeCargo: null,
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

export function acceptCargo(state: GameState, offerId: string): GameState {
  if (!state.hasShip) return { ...state, notice: 'Buy a ship before accepting cargo.' };
  if (state.activeCargo) return { ...state, notice: 'Deliver your current cargo first.' };

  const offer = state.offers.find(
    (candidate) => candidate.id === offerId && candidate.origin === state.shipPort,
  );
  if (!offer) return { ...state, notice: 'That cargo is no longer available here.' };

  return {
    ...state,
    offers: state.offers.filter((candidate) => candidate.id !== offerId),
    activeCargo: offer,
    notice: `Cargo loaded. Sail to ${PORTS.find((port) => port.id === offer.destination)?.city}.`,
  };
}

export function startVoyage(state: GameState): GameState {
  if (!state.hasShip || !state.activeCargo) {
    return { ...state, notice: 'Accept a cargo contract before departure.' };
  }
  if (state.voyageHoursRemaining !== null) {
    return { ...state, notice: 'Your vessel is already underway.' };
  }

  const travelHours = state.activeCargo.distanceNm / VESSEL_SPEED_KNOTS;
  return {
    ...state,
    voyageHoursRemaining: travelHours,
    notice: `Departed. Estimated travel time: ${Math.ceil(travelHours)} hours.`,
  };
}

function completeDelivery(state: GameState): GameState {
  const delivered = state.activeCargo;
  if (!delivered) return state;
  const destination = PORTS.find((port) => port.id === delivered.destination);
  const regenerated = createOffers(state.randomSeed);
  return {
    ...state,
    cash: state.cash + delivered.payout,
    shipPort: delivered.destination,
    activeCargo: null,
    voyageHoursRemaining: null,
    offers: [...state.offers, ...regenerated.offers],
    randomSeed: regenerated.seed,
    notice: `Delivered ${CARGO_TYPES.find((cargo) => cargo.id === delivered.cargoType)?.name} in ${destination?.city}. Earned €${delivered.payout.toLocaleString()}.`,
  };
}

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;

  if (state.voyageHoursRemaining === null) {
    return {
      ...state,
      elapsedGameHours: state.elapsedGameHours + hours,
      notice: `Time advanced by ${hours} hours.`,
    };
  }

  const elapsedThisStep = Math.min(hours, state.voyageHoursRemaining);
  const updatedState = {
    ...state,
    elapsedGameHours: state.elapsedGameHours + elapsedThisStep,
    voyageHoursRemaining: state.voyageHoursRemaining - elapsedThisStep,
  };

  if (updatedState.voyageHoursRemaining <= 0.000001) {
    return completeDelivery({ ...updatedState, voyageHoursRemaining: 0 });
  }

  return {
    ...updatedState,
    notice: `Underway. ${Math.ceil(updatedState.voyageHoursRemaining)} hours until arrival.`,
  };
}
