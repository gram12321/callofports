import { CARGO_TYPES, EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO, INITIAL_RANDOM_SEED, MAYDAY_RECOVERY_COST_PER_KM, MAYDAY_RECOVERY_SPEED_KMH, PARTIAL_LOAD_PAYOUT_PENALTY, PORTS, STARTING_CASH, VESSEL_TYPES } from './gameConstants';
import { createOffers, initialCountryEconomy, initialOfferCounts, initialOfferSchedule, initialPortEconomy, advanceOfferMarket, rescheduleOffers } from './cargoEconomy';
import { calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh, calculateVoyageDurationHours } from './voyageCalculations';
import { calculateRefuelCost } from './fuelCalculations';
import { formatDurationHours } from '../../shared/durationFormat';
import { formatEuro, formatNumber } from '../../shared/numberFormat';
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
    pendingMaydayEvents: [],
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
    fuelLiters: vesselType.fuelCapacityLiters,
    speedRatio: 1,
    voyageDistanceRemainingKm: null,
    maydayDiversion: null,
    portId: state.homePort,
    activeCargo: [],
    destination: null,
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

export function calculateCargoLoad(offer: CargoOffer, capacityTons: number, requestedTons = capacityTons): { loaded: CargoOffer; remaining: CargoOffer | null } {
  const loadedTons = Math.min(offer.amountTons, capacityTons, requestedTons);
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

export function acceptCargo(state: GameState, offerId: string, vesselId: string, amountTons: number): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel) return { ...state, notice: 'That vessel is no longer available.' };
  if (vessel.voyageHoursRemaining !== null) return { ...state, notice: 'Choose a vessel that is in port.' };
  const offer = state.offers.find((candidate) => candidate.id === offerId && candidate.origin === vessel.portId);
  if (!offer) return { ...state, notice: 'That cargo is no longer available at this vessel’s port.' };

  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const remainingCapacity = vesselType.capacityTons - vessel.activeCargo.reduce((sum, cargo) => sum + cargo.amountTons, 0);
  if (!Number.isSafeInteger(amountTons) || amountTons <= 0 || amountTons > Math.min(remainingCapacity, offer.amountTons)) return { ...state, notice: 'Choose an amount that fits in the vessel and the available offer.' };
  const { loaded, remaining } = calculateCargoLoad(offer, remainingCapacity, amountTons);
  let loadNumber = 1;
  while (vessel.activeCargo.some((cargo) => cargo.id === `${offer.id}:${vessel.id}:${loadNumber}`)) loadNumber++;
  loaded.id = `${offer.id}:${vessel.id}:${loadNumber}`;
  return {
    ...state,
    offers: state.offers.flatMap((candidate) => candidate.id !== offerId ? [candidate] : remaining ? [remaining] : []),
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: [...candidate.activeCargo, loaded], destination: candidate.destination ?? loaded.destination } : candidate),
    notice: `${vesselType.name} loaded with ${loaded.amountTons} t. Sail to ${PORTS.find((port) => port.id === offer.destination)?.city}.`,
  };
}

export function setVesselSpeed(state: GameState, vesselId: string, speedRatio: number): GameState {
  if (!Number.isFinite(speedRatio)) return state;
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel) return state;
  const normalizedSpeed = Math.round(Math.max(0.01, Math.min(1, speedRatio)) * 100) / 100;
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  return {
    ...state,
    vessels: state.vessels.map((candidate) => candidate.id !== vesselId ? candidate : {
      ...candidate,
      speedRatio: normalizedSpeed,
      voyageHoursRemaining: candidate.voyageDistanceRemainingKm === null
        ? candidate.voyageHoursRemaining
        : calculateVoyageDurationHours(candidate.voyageDistanceRemainingKm, candidate.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH : calculateVesselSpeedKmh(type, candidate.activeCargo, normalizedSpeed)),
    }),
  };
}

export function refuelVessel(state: GameState, vesselId: string, targetRatio: number): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel || vessel.voyageHoursRemaining !== null) return { ...state, notice: 'Refuelling is only available in port.' };
  const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  if (!Number.isFinite(targetRatio)) return state;
  const targetFuelLiters = Math.round(type.fuelCapacityLiters * Math.max(0.01, Math.min(1, targetRatio)));
  const litresAdded = Math.max(0, targetFuelLiters - vessel.fuelLiters);
  if (litresAdded === 0) return { ...state, notice: `${type.name} already has at least that much fuel.` };
  const nation = state.countryEconomy[PORTS.find((port) => port.id === vessel.portId)!.country];
  const cost = calculateRefuelCost(vessel.portId, nation, litresAdded);
  if (cost > state.cash) return { ...state, notice: `Not enough cash to refuel. This purchase costs ${formatEuro(cost)}.` };
  const cash = state.cash - cost;
  const port = PORTS.find((candidate) => candidate.id === vessel.portId)!;
  return {
    ...state,
    cash,
    financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `Fuel purchase in ${port.city}`, amount: -cost, category: 'expense', cashAfter: cash }],
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, fuelLiters: targetFuelLiters } : candidate),
    notice: `${type.name} refuelled with ${formatNumber(litresAdded)} L for ${formatEuro(cost)}.`,
  };
}

export function calculateCargoDeliveryValue(cargo: CargoOffer, elapsedGameHours: number): number {
  return Math.round(cargo.payout * Math.max(0, 1 - Math.max(0, elapsedGameHours - cargo.deadlineAtHours) / cargo.decayPeriodHours));
}

export function deliverExpiredCargo(state: GameState, vesselId: string, cargoId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  const cargo = vessel?.activeCargo.find((candidate) => candidate.id === cargoId);
  if (!vessel || !cargo || vessel.voyageHoursRemaining !== null || vessel.portId !== cargo.destination) return { ...state, notice: 'This cargo can only be delivered at its destination port.' };
  if (calculateCargoDeliveryValue(cargo, state.elapsedGameHours) !== 0) return { ...state, notice: 'This cargo has not expired yet.' };
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: candidate.activeCargo.filter((item) => item.id !== cargoId) } : candidate), notice: 'Expired cargo delivered for EUR 0.' };
}

export function dumpExpiredCargo(state: GameState, vesselId: string, cargoId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  const cargo = vessel?.activeCargo.find((candidate) => candidate.id === cargoId);
  if (!vessel || !cargo || vessel.voyageHoursRemaining !== null) return { ...state, notice: 'Cargo can only be dumped while the vessel is in port.' };
  if (calculateCargoDeliveryValue(cargo, state.elapsedGameHours) !== 0) return { ...state, notice: 'Cargo can only be dumped after its delivery value reaches zero.' };
  const penalty = Math.round(cargo.payout * EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO);
  const cash = state.cash - penalty;
  const city = PORTS.find((port) => port.id === vessel.portId)?.city;
  const financeTransactions = penalty > 0 ? [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `Expired cargo disposal in ${city}`, amount: -penalty, category: 'expense' as const, cashAfter: cash }] : state.financeTransactions;
  return { ...state, cash, financeTransactions, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: candidate.activeCargo.filter((item) => item.id !== cargoId) } : candidate), notice: `Expired cargo dumped in ${city}. Disposal penalty: ${formatEuro(penalty)}.` };
}

export function setVesselDestination(state: GameState, vesselId: string, destination: PortId): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel || vessel.voyageHoursRemaining !== null) return { ...state, notice: 'Choose a destination while in port.' };
  if (destination === vessel.portId || !state.routes[`${vessel.portId}:${destination}`]) return { ...state, notice: 'Choose a different port with an available route.' };
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, destination } : candidate), notice: `Destination set to ${PORTS.find((port) => port.id === destination)?.city}.` };
}

export function startVoyage(state: GameState, vesselId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel?.destination) return { ...state, notice: 'Choose a destination before departure.' };
  if (vessel.voyageHoursRemaining !== null) return { ...state, notice: 'This vessel is already underway.' };
  const route = state.routes[`${vessel.portId}:${vessel.destination}`];
  if (!route) return { ...state, notice: 'No route is available to this destination.' };
  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const fuelRequired = route.distanceKm * calculateVesselFuelLitersPerKm(vesselType, vessel.activeCargo, vessel.speedRatio);
  if (fuelRequired > vessel.fuelLiters) return { ...state, notice: fuelRequired > vesselType.fuelCapacityLiters ? 'This route exceeds the vessel fuel range.' : 'Not enough fuel for this voyage. Refuel in port.' };
  const travelHours = calculateVoyageDurationHours(route.distanceKm, calculateVesselSpeedKmh(vesselType, vessel.activeCargo, vessel.speedRatio));
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, maydayDiversion: null, voyageDistanceRemainingKm: route.distanceKm, voyageHoursRemaining: travelHours } : candidate), notice: `${vesselType.name} departed. Estimated travel time: ${formatDurationHours(travelHours)}.` };
}

function geoDistanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const radians = Math.PI / 180;
  const latDelta = (b.lat - a.lat) * radians;
  const lonDelta = (b.lon - a.lon) * radians;
  const haversine = Math.sin(latDelta / 2) ** 2 + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(lonDelta / 2) ** 2;
  return 12742.0176 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

function positionAlongRoute(points: { lat: number; lon: number }[], distanceIntoRouteKm: number, routeDistanceKm: number) {
  const segmentLengths = points.slice(1).map((point, index) => geoDistanceKm(points[index], point));
  const shapeDistance = segmentLengths.reduce((sum, distance) => sum + distance, 0);
  let distanceLeft = shapeDistance * Math.max(0, Math.min(1, distanceIntoRouteKm / routeDistanceKm));
  for (let index = 0; index < segmentLengths.length; index++) {
    const segmentLength = segmentLengths[index];
    if (distanceLeft <= segmentLength || index === segmentLengths.length - 1) {
      const ratio = segmentLength > 0 ? Math.min(1, distanceLeft / segmentLength) : 0;
      const start = points[index];
      const end = points[index + 1];
      const longitudeDelta = ((end.lon - start.lon + 540) % 360) - 180;
      const longitude = ((start.lon + longitudeDelta * ratio + 540) % 360) - 180;
      return { lat: start.lat + (end.lat - start.lat) * ratio, lon: longitude };
    }
    distanceLeft -= segmentLength;
  }
  return points[0] ?? { lat: 0, lon: 0 };
}

function nearestPort(position: { lat: number; lon: number }) {
  return PORTS.map((port) => ({ port, distanceKm: geoDistanceKm(position, port) }))
    .reduce((nearest, candidate) => candidate.distanceKm < nearest.distanceKm ? candidate : nearest);
}

export function acknowledgeMayday(state: GameState, eventId: string): GameState {
  return { ...state, pendingMaydayEvents: state.pendingMaydayEvents.filter((event) => event.id !== eventId) };
}

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;
  const underway = state.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null);
  const arrivalTimes = underway.map((vessel) => {
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const speed = vessel.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH : calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
    return calculateVoyageDurationHours(vessel.voyageDistanceRemainingKm!, speed);
  });
  const exhaustionTimes = underway.flatMap((vessel) => {
    if (vessel.maydayDiversion) return [];
    const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
    const speed = calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
    const fuelPerHour = speed * calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio);
    const exhaustionHours = vessel.fuelLiters / fuelPerHour;
    const arrivalHours = calculateVoyageDurationHours(vessel.voyageDistanceRemainingKm!, speed);
    return exhaustionHours + 0.000001 < arrivalHours ? [exhaustionHours] : [];
  });
  const elapsedThisStep = Math.min(hours, ...arrivalTimes, ...exhaustionTimes);
  const elapsedGameHours = state.elapsedGameHours + elapsedThisStep;
  let updatedState = advanceOfferMarket({
    ...state,
    elapsedGameHours,
    vessels: state.vessels.map((vessel) => {
      if (vessel.voyageHoursRemaining === null) return vessel;
      const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
      const speed = vessel.maydayDiversion ? MAYDAY_RECOVERY_SPEED_KMH : calculateVesselSpeedKmh(type, vessel.activeCargo, vessel.speedRatio);
      const distanceTravelledKm = Math.min(vessel.voyageDistanceRemainingKm!, elapsedThisStep * speed);
      const distanceRemainingKm = Math.max(0, vessel.voyageDistanceRemainingKm! - distanceTravelledKm);
      const fuelLiters = vessel.maydayDiversion
        ? vessel.fuelLiters
        : Math.max(0, vessel.fuelLiters - distanceTravelledKm * calculateVesselFuelLitersPerKm(type, vessel.activeCargo, vessel.speedRatio));
      return {
        ...vessel,
        fuelLiters,
        voyageDistanceRemainingKm: distanceRemainingKm,
        voyageHoursRemaining: calculateVoyageDurationHours(distanceRemainingKm, speed),
      };
    }),
  });

  const maydayShips = updatedState.vessels.filter((vessel) => !vessel.maydayDiversion && vessel.destination && vessel.voyageDistanceRemainingKm !== null && vessel.voyageDistanceRemainingKm > 0.000001 && vessel.fuelLiters <= 0.000001);
  if (maydayShips.length) {
    const events = [...updatedState.pendingMaydayEvents];
    let cash = updatedState.cash;
    const transactions = [...updatedState.financeTransactions];
    const vessels = updatedState.vessels.map((vessel) => {
      if (!maydayShips.some((candidate) => candidate.id === vessel.id) || !vessel.destination) return vessel;
      const route = updatedState.routes[`${vessel.portId}:${vessel.destination}`];
      const distanceTravelledKm = route.distanceKm - vessel.voyageDistanceRemainingKm!;
      const position = positionAlongRoute(route.points, distanceTravelledKm, route.distanceKm);
      const nearest = nearestPort(position);
      const cost = Math.round(nearest.distanceKm * MAYDAY_RECOVERY_COST_PER_KM);
      const eventId = `mayday-${transactions.length + 1}`;
      const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
      events.push({ id: eventId, vesselId: vessel.id, vesselName: type.name, portId: nearest.port.id, distanceKm: nearest.distanceKm, cost, elapsedGameHours });
      cash -= cost;
      transactions.push({ id: `finance-${transactions.length + 1}`, elapsedGameHours, description: `Mayday recovery to ${nearest.port.city}`, amount: -cost, category: 'expense', cashAfter: cash });
      return {
        ...vessel,
        maydayDiversion: { portId: nearest.port.id, startPoint: position, distanceKm: nearest.distanceKm },
        voyageDistanceRemainingKm: nearest.distanceKm,
        voyageHoursRemaining: calculateVoyageDurationHours(nearest.distanceKm, MAYDAY_RECOVERY_SPEED_KMH),
      };
    });
    updatedState = { ...updatedState, cash, financeTransactions: transactions, pendingMaydayEvents: events, vessels };
  }

  const arrivals = updatedState.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null && vessel.voyageHoursRemaining <= 0.000001);
  let earnedTotal = 0;
  let deliveredCount = 0;
  let expiredCount = 0;
  const completedVessels = updatedState.vessels.map((vessel) => {
    if (!arrivals.some((item) => item.id === vessel.id)) return vessel;
    const arrivalPortId = vessel.maydayDiversion?.portId ?? vessel.destination!;
    const activeCargo = vessel.activeCargo.filter((cargo) => {
      if (cargo.destination !== arrivalPortId) return true;
      const value = calculateCargoDeliveryValue(cargo, elapsedGameHours);
      if (value === 0) { expiredCount++; return true; }
      earnedTotal += value;
      deliveredCount++;
      return false;
    });
    return { ...vessel, portId: arrivalPortId, destination: null, activeCargo, maydayDiversion: null, voyageDistanceRemainingKm: null, voyageHoursRemaining: null };
  });

  if (arrivals.length) {
    const cash = updatedState.cash + earnedTotal;
    const financeTransactions = earnedTotal > 0 ? [...updatedState.financeTransactions, { id: `finance-${updatedState.financeTransactions.length + 1}`, elapsedGameHours, description: deliveredCount > 1 ? 'Cargo deliveries' : 'Cargo delivery', amount: earnedTotal, category: 'income' as const, cashAfter: cash }] : updatedState.financeTransactions;
    const notice = deliveredCount ? `Delivered ${deliveredCount} cargo order(s). Earned ${formatEuro(earnedTotal)}.${expiredCount ? ' Expired cargo remains aboard.' : ''}` : expiredCount ? 'Expired cargo arrived with zero delivery value. Deliver it for EUR 0 or dump it in port for a 10% penalty.' : 'A vessel arrived in port.';
    return { ...updatedState, vessels: completedVessels, cash, financeTransactions, notice };
  }

  if (maydayShips.length) return { ...updatedState, vessels: completedVessels, notice: `${maydayShips.length > 1 ? 'Vessels sent mayday' : 'A vessel sent mayday'}. Recovery is underway.` };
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
