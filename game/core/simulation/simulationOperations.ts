import { advanceVoyages } from '../voyage/voyageProgress';
import { initiateMaydayRecoveries } from './maydayOperations';
import { completeArrivals } from './arrivalOperations';
import type { GameState } from '../gameTypes';

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;
  const progress = advanceVoyages(state, hours);
  const recovery = initiateMaydayRecoveries(progress.state);
  const arrivalState = completeArrivals(recovery.state);
  if (arrivalState) return arrivalState;
  const updatedState = recovery.state;
  if (recovery.count) return { ...updatedState, notice: { kind: 'mayday-sent', count: recovery.count } };
  if (progress.underwayCount) {
    const nextArrival = Math.min(...updatedState.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null).map((vessel) => vessel.voyageHoursRemaining!));
    return { ...updatedState, notice: { kind: 'underway', hours: nextArrival } };
  }
  return { ...updatedState, notice: { kind: 'time-advanced', hours } };
}
