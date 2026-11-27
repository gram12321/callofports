import { CARGO_TYPES, INITIAL_RANDOM_SEED, PARTIAL_LOAD_PAYOUT_PENALTY, PORTS, STARTING_CASH, VESSEL_TYPES } from './gameConstants';
import { createOffers, initialCountryEconomy, initialOfferCounts, initialOfferSchedule, initialPortEconomy, advanceOfferMarket, rescheduleOffers } from './cargoEconomy';
import { calculateVoyageDurationHours } from './voyageCalculations';
import { formatDurationHours } from '../../shared/durationFormat';
import { formatEuro } from '../../shared/numberFormat';
import type { CargoOffer, CountryEconomy, GameState, PortEconomy, PortId, RouteCatalog, Vessel, VesselTypeId } from './gameTypes';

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
    elapsedGameHours: 0,
    nextOfferAtHoursByPort: schedule.schedule,
    offers: generated.offers,
    portEconomy,
    countryEconomy,
    randomSeed: schedule.seed,
    notice: 'Choose your home port, then buy your first vessel.',
  };
}

export function setHomePort(state: GameState, portId: PortId): GameState {
  return { ...state, homePort: portId, notice: `Home port set to ${PORTS.find((port) => port.id === portId)?.city}. Future vessels will be stationed there.` };
}

export function addCash(state: GameState, amount: number): GameState {
  if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(state.cash + amount)) return state;
  const cash = state.cash + amount;
  return { ...state, cash, financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: 'Admin cash added', amount, category: 'capital', cashAfter: cash }], notice: `${formatEuro(amount)} added to your balance.` };
}

export function buyVessel(state: GameState, typeId: VesselTypeId): GameState {
  const vesselType = VESSEL_TYPES.find((item) => item.id === typeId);
  if (!vesselType) return state;
  if (!state.homePort) return { ...state, notice: 'Choose a home port before buying a vessel.' };
  if (state.cash < vesselType.price) return { ...state, notice: `Not enough cash to buy the ${vesselType.name}.` };
  const vessel: Vessel = {
    id: `vessel-${state.vessels.length + 1}`,
    typeId,
    purchasedAtHours: state.elapsedGameHours,
    portId: state.homePort,
    activeCargo: null,
    voyageHoursRemaining: null,
  };
  return {
    ...state,
    cash: state.cash - vesselType.price,
    financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `${vesselType.name} purchased`, amount: -vesselType.price, category: 'capital', cashAfter: state.cash - vesselType.price }],
    vessels: [...state.vessels, vessel],
    notice: `${vesselType.name} purchased and stationed in ${PORTS.find((port) => port.id === state.homePort)?.city}.`,
  };
}

export function setPortEconomy(state: GameState, portId: PortId, economy: PortEconomy): GameState {
  const previous = state.portEconomy[portId];
  const updated = { ...state, portEconomy: { ...state.portEconomy, [portId]: economy } };
  return previous.size !== economy.size || previous.incomingRatio !== economy.incomingRatio ? rescheduleOffers(updated, [portId]) : updated;
}

export function setCountryEconomy(state: GameState, country: string, economy: CountryEconomy): GameState {
  if (!(country in state.countryEconomy)) return state;
  const updated = { ...state, countryEconomy: { ...state.countryEconomy, [country]: economy } };
  return state.countryEconomy[country].wealth !== economy.wealth ? rescheduleOffers(updated, PORTS.filter((port) => port.country === country).map((port) => port.id)) : updated;
}

export function calculateCargoLoad(offer: CargoOffer, capacityTons: number): { loaded: CargoOffer; remaining: CargoOffer | null } {
  const loadedTons = Math.min(offer.amountTons, capacityTons);
  const loadedFraction = loadedTons / offer.amountTons;
  const payoutMultiplier = loadedTons < offer.amountTons ? 1 - PARTIAL_LOAD_PAYOUT_PENALTY : 1;
  const loaded: CargoOffer = {
    ...offer,
    amountTons: loadedTons,
    basePayout: Math.round(offer.basePayout * loadedFraction * payoutMultiplier),
    payout: Math.round(offer.payout * loadedFraction * payoutMultiplier),
  };
  const remainingTons = offer.amountTons - loadedTons;
  const remaining = remainingTons > 0 ? {
    ...offer,
    amountTons: remainingTons,
    basePayout: Math.round(offer.basePayout * (1 - loadedFraction)),
    payout: Math.round(offer.payout * (1 - loadedFraction)),
  } : null;
  return { loaded, remaining };
}

export function acceptCargo(state: GameState, offerId: string, vesselId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel) return { ...state, notice: 'That vessel is no longer available.' };
  if (vessel.activeCargo || vessel.voyageHoursRemaining !== null) return { ...state, notice: 'Choose a vessel with an empty hold that is in port.' };
  const offer = state.offers.find((candidate) => candidate.id === offerId && candidate.origin === vessel.portId);
  if (!offer) return { ...state, notice: 'That cargo is no longer available at this vessel’s port.' };

  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const { loaded, remaining } = calculateCargoLoad(offer, vesselType.capacityTons);
  return {
    ...state,
    offers: state.offers.flatMap((candidate) => candidate.id !== offerId ? [candidate] : remaining ? [remaining] : []),
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: loaded } : candidate),
    notice: `${vesselType.name} loaded with ${loaded.amountTons} t. Sail to ${PORTS.find((port) => port.id === offer.destination)?.city}.`,
  };
}

export function startVoyage(state: GameState, vesselId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel?.activeCargo) return { ...state, notice: 'Load cargo before departure.' };
  if (vessel.voyageHoursRemaining !== null) return { ...state, notice: 'This vessel is already underway.' };
  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const travelHours = calculateVoyageDurationHours(vessel.activeCargo.distanceKm, vesselType.speedKmh);
  return {
    ...state,
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, voyageHoursRemaining: travelHours } : candidate),
    notice: `${vesselType.name} departed. Estimated travel time: ${formatDurationHours(travelHours)}.`,
  };
}

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;
  const underway = state.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null);
  const firstArrivalHours = underway.length ? Math.min(...underway.map((vessel) => vessel.voyageHoursRemaining!)) : hours;
  const elapsedThisStep = Math.min(hours, firstArrivalHours);
  const elapsedGameHours = state.elapsedGameHours + elapsedThisStep;
  const updatedState = advanceOfferMarket({
    ...state,
    elapsedGameHours,
    vessels: state.vessels.map((vessel) => vessel.voyageHoursRemaining === null
      ? vessel
      : { ...vessel, voyageHoursRemaining: Math.max(0, vessel.voyageHoursRemaining - elapsedThisStep) }),
  });

  const arrivals = updatedState.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null && vessel.voyageHoursRemaining <= 0.000001 && vessel.activeCargo);
  let earnedTotal = 0;
  const arrivingIds = new Set(arrivals.map((vessel) => vessel.id));
  const completedVessels = updatedState.vessels.map((vessel) => {
    if (!arrivingIds.has(vessel.id) || !vessel.activeCargo) return vessel;
    const cargo = vessel.activeCargo;
    earnedTotal += Math.round(cargo.payout * Math.max(0, 1 - Math.max(0, elapsedGameHours - cargo.deadlineAtHours) / cargo.decayPeriodHours));
    return { ...vessel, portId: cargo.destination, activeCargo: null, voyageHoursRemaining: null };
  });

  if (arrivals.length) {
    const deliverySummary = arrivals.map((vessel) => {
      const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
      const city = PORTS.find((port) => port.id === vessel.activeCargo?.destination)?.city;
      return `${type.name} delivered in ${city}`;
    }).join('; ');
    const cash = updatedState.cash + earnedTotal;
    return { ...updatedState, vessels: completedVessels, cash, financeTransactions: earnedTotal > 0 ? [...updatedState.financeTransactions, { id: `finance-${updatedState.financeTransactions.length + 1}`, elapsedGameHours, description: `${arrivals.length > 1 ? 'Cargo deliveries' : 'Cargo delivery'}`, amount: earnedTotal, category: 'income', cashAfter: cash }] : updatedState.financeTransactions, notice: `${deliverySummary}. Earned ${formatEuro(earnedTotal)}.` };
  }

  if (underway.length) {
    const nextArrival = Math.min(...completedVessels.filter((vessel) => vessel.voyageHoursRemaining !== null).map((vessel) => vessel.voyageHoursRemaining!));
    return { ...updatedState, vessels: completedVessels, notice: `Underway. ${formatDurationHours(nextArrival)} until the next arrival.` };
  }
  return { ...updatedState, vessels: completedVessels, notice: `Time advanced by ${formatDurationHours(hours)}.` };
}

export function calculateVesselValue(vessel: Vessel, elapsedGameHours: number): number {
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId);
  if (!type) return 0;
  const ageHours = Math.max(0, elapsedGameHours - vessel.purchasedAtHours);
  const remainingValueRatio = Math.max(0, 1 - ageHours / type.usefulLifeHours);
  return Math.round(type.price * remainingValueRatio);
}
