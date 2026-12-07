import { PORTS, VESSEL_TYPES } from '../gameConstants';
import type { GameState, Vessel } from '../gameTypes';
import { MAINTENANCE_BASE_COST_RATIO, MAINTENANCE_LOW_CONDITION_MULTIPLIER } from './maintenanceConstants';

function clampRatio(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function vesselPrice(vessel: Vessel): number {
  return VESSEL_TYPES.find((type) => type.id === vessel.typeId)?.price ?? 0;
}

export function calculateMaintenanceLimit(vessel: Vessel): number {
  return clampRatio(vessel.structuralCondition);
}

function integratedCost(price: number, from: number, to: number): number {
  if (to <= from) return 0;
  const scale = price * MAINTENANCE_BASE_COST_RATIO;
  return scale * (MAINTENANCE_LOW_CONDITION_MULTIPLIER * (to - from) - (to * to - from * from) / 2);
}

function euroCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function calculateMaintenanceCost(vessel: Vessel, targetRatio: number): number {
  const target = Math.min(clampRatio(targetRatio), calculateMaintenanceLimit(vessel));
  return euroCents(integratedCost(vesselPrice(vessel), clampRatio(vessel.condition), target));
}

function conditionAffordableAt(cash: number, price: number, start: number, limit: number): number {
  if (integratedCost(price, start, limit) <= cash) return limit;
  if (price <= 0 || cash <= 0) return start;
  // Invert the maintenance integral by bisection; condition is continuous, so no cash is stranded at point boundaries.
  let low = start;
  let high = limit;
  for (let i = 0; i < 48; i++) {
    const middle = (low + high) / 2;
    if (euroCents(integratedCost(price, start, middle)) <= cash) low = middle;
    else high = middle;
  }
  return low;
}

export function setVesselMaintenanceTarget(state: GameState, vesselId: string, targetRatio: number): GameState {
  if (!Number.isFinite(targetRatio)) return state;
  if (!state.vessels.some((vessel) => vessel.id === vesselId)) return state;
  const maintenanceTarget = clampRatio(targetRatio);
  const updated = { ...state, vessels: state.vessels.map((vessel) => vessel.id === vesselId ? { ...vessel, maintenanceTarget } : vessel) };
  const vessel = updated.vessels.find((candidate) => candidate.id === vesselId)!;
  return vessel.voyageHoursRemaining === null ? maintainVessel(updated, vesselId, true) : updated;
}

export function maintainVessel(state: GameState, vesselId: string, automatic = false): GameState {
  const vessel = state.vessels.find((candidate) => candidate.id === vesselId);
  if (!vessel) return { ...state, notice: { kind: 'that-vessel-is-no-longer-available' } };
  if (vessel.voyageHoursRemaining !== null) return automatic ? state : { ...state, notice: { kind: 'maintenance-is-only-available-in-port' } };
  const target = Math.min(clampRatio(vessel.maintenanceTarget), calculateMaintenanceLimit(vessel));
  const start = clampRatio(vessel.condition);
  if (target <= start) return automatic ? state : { ...state, notice: { kind: 'vessel-already-maintained', vesselName: VESSEL_TYPES.find((type) => type.id === vessel.typeId)!.name } };

  const price = vesselPrice(vessel);
  const attainableCost = euroCents(integratedCost(price, start, target));
  const affordableCondition = conditionAffordableAt(state.cash, price, start, target);
  const partial = affordableCondition + 1e-10 < target;
  if (affordableCondition <= start) {
    return { ...state, notice: { kind: 'maintenance-unaffordable', cost: attainableCost } };
  }
  const cost = Math.min(state.cash, euroCents(integratedCost(price, start, affordableCondition)));
  const condition = cost >= attainableCost ? target : affordableCondition;
  const cash = Math.max(0, state.cash - cost);
  const port = PORTS.find((candidate) => candidate.id === vessel.portId)!;
  const financeTransactions = cost > 0 ? [...state.financeTransactions, {
    id: `finance-${state.financeTransactions.length + 1}`,
    elapsedGameHours: state.elapsedGameHours,
    description: `Vessel maintenance in ${port.city}`,
    amount: -cost,
    category: 'expense' as const,
    cashAfter: cash,
  }] : state.financeTransactions;
  const vesselName = VESSEL_TYPES.find((type) => type.id === vessel.typeId)!.name;
  return {
    ...state,
    cash,
    financeTransactions,
    vessels: state.vessels.map((candidate) => candidate.id === vesselId ? { ...candidate, condition } : candidate),
    notice: partial
      ? { kind: 'maintenance-partial', vesselName, condition, target, cost }
      : { kind: 'maintenance-complete', vesselName, condition, cost },
  };
}

export function maintainVesselsInPort(state: GameState, vesselIds?: readonly string[]): GameState {
  let updated = state;
  let shortfallNotice: GameState['notice'] | null = null;
  for (const vessel of state.vessels) {
    if (vesselIds && !vesselIds.includes(vessel.id)) continue;
    if (vessel.voyageHoursRemaining === null && vessel.condition < Math.min(vessel.maintenanceTarget, vessel.structuralCondition)) {
      updated = maintainVessel(updated, vessel.id, true);
      if (typeof updated.notice !== 'string' && (updated.notice.kind === 'maintenance-partial' || updated.notice.kind === 'maintenance-unaffordable')) {
        shortfallNotice = updated.notice;
      }
    }
  }
  return shortfallNotice ? { ...updated, notice: shortfallNotice } : updated;
}
