import {
  CARGO_TYPES,
  DISTANCE_PAYOUT_RATE,
  INITIAL_COUNTRY_ECONOMY,
  INITIAL_OFFER_SCALE,
  INITIAL_PORT_GOODS_RATIOS,
  INITIAL_RANDOM_SEED,
  MAX_OFFERS_PER_PORT,
  MIN_CARGO_DISTANCE_KM,
  OFFER_MAX_DEADLINE_PERIODS,
  OFFER_MAX_CARGO_TONS,
  OFFER_MAX_URGENCY_MULTIPLIER,
  OFFER_MIN_DEADLINE_PERIODS,
  OFFER_MIN_CARGO_TONS,
  OFFER_MIN_URGENCY_MULTIPLIER,
  OFFER_DISTANCE_LOG_SIGMA,
  OFFER_DISTANCE_MEDIAN_KM,
  OFFER_REFRESH_HOURS,
  OFFER_VARIATION_MAX,
  OFFER_VARIATION_MIN,
  PORTS,
  VESSEL_SPEED_KMH,
} from './gameConstants';
import type { CargoOffer, CountryEconomy, GameState, PortEconomy } from './gameTypes';

function nextRandom(seed: number): { value: number; seed: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { value: nextSeed / 0x1_0000_0000, seed: nextSeed };
}

export function initialPortEconomy(): Record<GameState['shipPort'], PortEconomy> {
  return Object.fromEntries(PORTS.map((port) => [port.id, {
    size: port.size,
    incomingRatio: port.incomingRatio,
    goodsRatios: { ...INITIAL_PORT_GOODS_RATIOS[port.id] },
  }])) as Record<GameState['shipPort'], PortEconomy>;
}

export function initialCountryEconomy(): Record<string, CountryEconomy> {
  return Object.fromEntries([...new Set(PORTS.map((port) => port.country))].map((country) => [country, {
    ...INITIAL_COUNTRY_ECONOMY[country],
    goodsRatios: { ...INITIAL_COUNTRY_ECONOMY[country].goodsRatios } as CountryEconomy['goodsRatios'],
  }]));
}

export function initialOfferCounts(state: Pick<GameState, 'portEconomy' | 'countryEconomy'>, seed: number): { counts: number[]; seed: number } {
  const counts = PORTS.map((port) => {
    const expected = INITIAL_OFFER_SCALE * state.portEconomy[port.id].size * 2 * state.countryEconomy[port.country].wealth;
    const wholeCount = Math.floor(expected);
    const roundingRoll = nextRandom(seed);
    seed = roundingRoll.seed;
    return Math.min(MAX_OFFERS_PER_PORT, wholeCount + (roundingRoll.value < expected - wholeCount ? 1 : 0));
  });
  return { counts, seed };
}

function weightedChoice<T>(items: readonly T[], weights: number[], seed: number): { item: T | undefined; seed: number } {
  const roll = nextRandom(seed);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (!items.length || total <= 0) return { item: undefined, seed: roll.seed };
  let target = roll.value * total;
  for (let i = 0; i < items.length; i += 1) {
    target -= weights[i];
    if (target < 0) return { item: items[i], seed: roll.seed };
  }
  return { item: items[items.length - 1], seed: roll.seed };
}

function normalRoll(seed: number): { value: number; seed: number } {
  const first = nextRandom(seed);
  const second = nextRandom(first.seed);
  const value = Math.sqrt(-2 * Math.log(Math.max(first.value, Number.EPSILON))) * Math.cos(2 * Math.PI * second.value);
  return { value, seed: second.seed };
}

function createOffer(state: Pick<GameState, 'routes' | 'portEconomy' | 'countryEconomy' | 'elapsedGameHours'>, originId: GameState['shipPort'], seed: number): { offer?: CargoOffer; seed: number } {
  const origin = PORTS.find((port) => port.id === originId)!;
  const destinations = PORTS.flatMap((destination) => {
    if (destination.id === originId) return [];
    const route = state.routes[`${originId}:${destination.id}`];
    return route && route.distanceKm >= MIN_CARGO_DISTANCE_KM && state.portEconomy[destination.id].incomingRatio > 0 ? [{ destination, route }] : [];
  });
  if (!destinations.length) return { seed };
  const distanceRoll = normalRoll(seed);
  seed = distanceRoll.seed;
  const targetDistance = OFFER_DISTANCE_MEDIAN_KM * Math.exp(OFFER_DISTANCE_LOG_SIGMA * distanceRoll.value);
  const nearestDistanceDifference = Math.min(...destinations.map(({ route }) => Math.abs(Math.log(route.distanceKm / targetDistance))));
  const nearestRoutes = destinations
    .map((candidate) => ({ ...candidate, difference: Math.abs(Math.log(candidate.route.distanceKm / targetDistance)) }))
    .filter((candidate) => candidate.difference <= nearestDistanceDifference + 0.1);
  const chosenRoute = weightedChoice(nearestRoutes, nearestRoutes.map(({ destination }) => state.portEconomy[destination.id].incomingRatio), seed);
  seed = chosenRoute.seed;
  if (!chosenRoute.item) return { seed };

  const portState = state.portEconomy[originId];
  const countryState = state.countryEconomy[origin.country];
  const cargoWeights = CARGO_TYPES.map((cargo) => portState.goodsRatios[cargo.id] * countryState.goodsRatios[cargo.id]);
  const chosenCargo = weightedChoice(CARGO_TYPES, cargoWeights, seed);
  seed = chosenCargo.seed;
  const cargo = chosenCargo.item;
  if (!cargo) return { seed };
  const variationRoll = nextRandom(seed);
  seed = variationRoll.seed;
  const variation = OFFER_VARIATION_MIN + variationRoll.value * (OFFER_VARIATION_MAX - OFFER_VARIATION_MIN);
  const decayPeriodHours = cargo.decayDays * 24;
  const deadlineRoll = nextRandom(seed);
  seed = deadlineRoll.seed;
  const deadlinePeriods = OFFER_MIN_DEADLINE_PERIODS + deadlineRoll.value * (OFFER_MAX_DEADLINE_PERIODS - OFFER_MIN_DEADLINE_PERIODS);
  const urgencyFraction = (OFFER_MAX_DEADLINE_PERIODS - deadlinePeriods) / (OFFER_MAX_DEADLINE_PERIODS - OFFER_MIN_DEADLINE_PERIODS);
  const urgencyMultiplier = OFFER_MIN_URGENCY_MULTIPLIER + (OFFER_MAX_URGENCY_MULTIPLIER - OFFER_MIN_URGENCY_MULTIPLIER) * urgencyFraction;
  const basePayout = Math.round(chosenRoute.item.route.distanceKm * DISTANCE_PAYOUT_RATE * cargo.valueModifier * urgencyMultiplier * variation);
  const amountRoll = nextRandom(seed);
  seed = amountRoll.seed;
  const amountTons = Math.round(OFFER_MIN_CARGO_TONS + amountRoll.value * (OFFER_MAX_CARGO_TONS - OFFER_MIN_CARGO_TONS));
  const createdAtHours = state.elapsedGameHours;
  return {
    seed,
    offer: {
      id: `${originId}-${createdAtHours}-${seed}`,
      origin: originId,
      destination: chosenRoute.item.destination.id,
      cargoType: cargo.id,
      amountTons,
      distanceKm: chosenRoute.item.route.distanceKm,
      createdAtHours,
      deadlineAtHours: createdAtHours + decayPeriodHours * deadlinePeriods,
      decayPeriodHours,
      basePayout,
      payout: basePayout,
    },
  };
}

function quoteOffer(offer: CargoOffer, elapsedGameHours: number): CargoOffer {
  const priceDecayStart = offer.deadlineAtHours - offer.decayPeriodHours;
  const remainingFraction = elapsedGameHours <= priceDecayStart
    ? 1
    : Math.max(0, (offer.deadlineAtHours - elapsedGameHours) / offer.decayPeriodHours);
  return { ...offer, payout: Math.round(offer.basePayout * remainingFraction) };
}

export function createOffers(state: Pick<GameState, 'routes' | 'portEconomy' | 'countryEconomy' | 'elapsedGameHours'>, seed: number, countPerPort: number | number[]): { offers: CargoOffer[]; seed: number } {
  const offers: CargoOffer[] = [];
  let currentSeed = seed;
  PORTS.forEach((origin, portIndex) => {
    const count = Array.isArray(countPerPort) ? countPerPort[portIndex] : countPerPort;
    for (let index = 0; index < count; index += 1) {
      const created = createOffer(state, origin.id, currentSeed);
      currentSeed = created.seed;
      if (created.offer) offers.push(created.offer);
    }
  });

  return { offers, seed: currentSeed };
}

export function refreshOffers(state: GameState): GameState {
  let seed = state.randomSeed;
  let offers = state.offers;
  let nextOfferRefreshAtHours = state.nextOfferRefreshAtHours;
  while (nextOfferRefreshAtHours <= state.elapsedGameHours) {
    offers = offers
      .filter((offer) => nextOfferRefreshAtHours < offer.deadlineAtHours - offer.decayPeriodHours / 2)
      .map((offer) => quoteOffer(offer, nextOfferRefreshAtHours));
    for (const port of PORTS) {
      const existing = offers.filter((offer) => offer.origin === port.id).length;
      if (existing >= MAX_OFFERS_PER_PORT) continue;
      const expected = state.portEconomy[port.id].size * 2 * state.countryEconomy[port.country].wealth;
      const cadenceRoll = nextRandom(seed);
      seed = cadenceRoll.seed;
      const count = Math.min(MAX_OFFERS_PER_PORT - existing, Math.floor(expected) + (cadenceRoll.value < expected % 1 ? 1 : 0));
      for (let index = 0; index < count; index += 1) {
        const created = createOffer({ ...state, elapsedGameHours: nextOfferRefreshAtHours }, port.id, seed);
        seed = created.seed;
        if (created.offer) offers = [...offers, created.offer];
      }
    }
    nextOfferRefreshAtHours += OFFER_REFRESH_HOURS;
  }
  offers = offers
    .filter((offer) => state.elapsedGameHours < offer.deadlineAtHours - offer.decayPeriodHours / 2)
    .map((offer) => quoteOffer(offer, state.elapsedGameHours));
  return { ...state, offers, randomSeed: seed, nextOfferRefreshAtHours };
}
