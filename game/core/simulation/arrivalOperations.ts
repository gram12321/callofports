import { calculateCargoDeliveryValue } from '../cargo/cargoOperations';
import type { GameState } from '../gameTypes';
import type { GameNotice } from '../noticeTypes';

export function completeArrivals(updatedState: GameState): GameState | null {
  const elapsedGameHours = updatedState.elapsedGameHours;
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
    const notice: GameNotice = deliveredCount ? { kind: 'cargo-delivered', deliveredCount, earnedTotal, expiredCount } : expiredCount ? { kind: 'expired-cargo-arrived' } : { kind: 'vessel-arrived' };
    return { ...updatedState, vessels: completedVessels, cash, financeTransactions, notice };
  }

  return null;
}
