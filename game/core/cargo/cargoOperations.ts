import { EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO, PARTIAL_LOAD_PAYOUT_PENALTY, PORTS, VESSEL_TYPES } from '../gameConstants';
import { calculateAvailableCargoCapacity, isValidCargoLoadAmount } from './cargoQueries';
import type { CargoOffer, GameState } from '../gameTypes';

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
  if (!vessel) return { ...state, notice: { kind: 'that-vessel-is-no-longer-available' } };
  if (vessel.voyageHoursRemaining !== null) return { ...state, notice: { kind: 'choose-a-vessel-that-is-in-port' } };
  const offer = state.offers.find((candidate) => candidate.id === offerId && candidate.origin === vessel.portId);
  if (!offer) return { ...state, notice: { kind: 'that-cargo-is-no-longer-available-at-this-vessel-s-port' } };

  const vesselType = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
  const remainingCapacity = calculateAvailableCargoCapacity(vesselType.capacityTons, vessel.activeCargo);
  if (!isValidCargoLoadAmount(amountTons, remainingCapacity, offer.amountTons)) return { ...state, notice: { kind: 'choose-an-amount-that-fits-in-the-vessel-and-the-available-offer' } };
  const { loaded, remaining } = calculateCargoLoad(offer, remainingCapacity, amountTons);
  let loadNumber = 1;
  while (vessel.activeCargo.some((cargo) => cargo.id === `${offer.id}:${vessel.id}:${loadNumber}`)) loadNumber++;
  loaded.id = `${offer.id}:${vessel.id}:${loadNumber}`;
  return {
    ...state,
    offers: state.offers.flatMap((candidate) => candidate.id !== offerId ? [candidate] : remaining ? [remaining] : []),
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: [...candidate.activeCargo, loaded], destination: candidate.destination ?? loaded.destination } : candidate),
    notice: { kind: 'cargo-loaded', vesselName: vesselType.name, amountTons: loaded.amountTons, city: PORTS.find((port) => port.id === offer.destination)?.city },
  };
}

export function calculateCargoDeliveryValue(cargo: CargoOffer, elapsedGameHours: number): number {
  return Math.round(cargo.payout * Math.max(0, 1 - Math.max(0, elapsedGameHours - cargo.deadlineAtHours) / cargo.decayPeriodHours));
}

export function deliverExpiredCargo(state: GameState, vesselId: string, cargoId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  const cargo = vessel?.activeCargo.find((candidate) => candidate.id === cargoId);
  if (!vessel || !cargo || vessel.voyageHoursRemaining !== null || vessel.portId !== cargo.destination) return { ...state, notice: { kind: 'this-cargo-can-only-be-delivered-at-its-destination-port' } };
  if (calculateCargoDeliveryValue(cargo, state.elapsedGameHours) !== 0) return { ...state, notice: { kind: 'this-cargo-has-not-expired-yet' } };
  return { ...state, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: candidate.activeCargo.filter((item) => item.id !== cargoId) } : candidate), notice: { kind: 'expired-cargo-delivered-for-eur-0' } };
}

export function calculateCargoDisposalPenalty(cargo: CargoOffer): number {
  return Math.round(cargo.payout * EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO);
}

export function dumpExpiredCargo(state: GameState, vesselId: string, cargoId: string): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  const cargo = vessel?.activeCargo.find((candidate) => candidate.id === cargoId);
  if (!vessel || !cargo || vessel.voyageHoursRemaining !== null) return { ...state, notice: { kind: 'cargo-can-only-be-dumped-while-the-vessel-is-in-port' } };
  if (calculateCargoDeliveryValue(cargo, state.elapsedGameHours) !== 0) return { ...state, notice: { kind: 'cargo-can-only-be-dumped-after-its-delivery-value-reaches-zero' } };
  const penalty = calculateCargoDisposalPenalty(cargo);
  const cash = state.cash - penalty;
  const city = PORTS.find((port) => port.id === vessel.portId)?.city;
  const financeTransactions = penalty > 0 ? [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: `Expired cargo disposal in ${city}`, amount: -penalty, category: 'expense' as const, cashAfter: cash }] : state.financeTransactions;
  return { ...state, cash, financeTransactions, vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, activeCargo: candidate.activeCargo.filter((item) => item.id !== cargoId) } : candidate), notice: { kind: 'cargo-dumped', city, penalty } };
}
