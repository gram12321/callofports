import { advanceVoyages } from '../voyage/voyageProgress';
import { initiateMaydayRecoveries } from './maydayOperations';
import { completeArrivals } from './arrivalOperations';
import { maintainVesselsInPort } from '../vessel/maintenanceOperations';
import type { GameNotice } from '../noticeTypes';
import type { GameState } from '../gameTypes';

export function advanceTime(state: GameState, hours: number): GameState {
  if (hours <= 0) return state;
  const progress = advanceVoyages(state, hours);
  const recovery = initiateMaydayRecoveries(progress.state);
  const arrivedVesselIds = recovery.state.vessels
    .filter((vessel) => vessel.voyageHoursRemaining !== null && vessel.voyageHoursRemaining <= 0.000001)
    .map((vessel) => vessel.id);
  const arrivalState = completeArrivals(recovery.state);
  let updatedState = arrivalState ?? recovery.state;
  if (arrivedVesselIds.length) updatedState = maintainVesselsInPort(updatedState, arrivedVesselIds);

  const baseNotice: GameNotice = arrivalState?.notice
    ?? (recovery.count ? { kind: 'mayday-sent', count: recovery.count }
      : progress.underwayCount
        ? { kind: 'underway', hours: Math.min(...updatedState.vessels.filter((vessel) => vessel.voyageHoursRemaining !== null).map((vessel) => vessel.voyageHoursRemaining!)) }
        : { kind: 'time-advanced', hours });
  const eventNotice = arrivalState && updatedState.notice !== arrivalState.notice ? updatedState.notice : baseNotice;
  return { ...updatedState, notice: progress.conditionCrossings.length
    ? { kind: 'simulation-events', warnings: progress.conditionCrossings, notice: eventNotice }
    : eventNotice };
}
