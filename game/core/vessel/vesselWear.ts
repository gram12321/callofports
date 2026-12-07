import { VESSEL_COMMON_CRUISE_SPEED_RATIO, VESSEL_CONDITION_BASE_WEAR_PER_HOUR, VESSEL_STRUCTURAL_WEAR_PER_HOUR } from './vesselConstants';

export type VesselWearState = { condition: number; structuralCondition: number };

function clampWearState(value: VesselWearState): VesselWearState {
  const structuralCondition = Math.max(0, Math.min(1, value.structuralCondition));
  return { structuralCondition, condition: Math.max(0, Math.min(structuralCondition, value.condition)) };
}

function speedWearMultiplier(speedRatio: number): number {
  const aboveCruise = Math.max(0, speedRatio - VESSEL_COMMON_CRUISE_SPEED_RATIO) / (1 - VESSEL_COMMON_CRUISE_SPEED_RATIO);
  return 1 + 2 * aboveCruise ** 2;
}

function derivative(raw: VesselWearState, speedRatio: number): VesselWearState {
  const { condition, structuralCondition } = clampWearState(raw);
  const highConditionFactor = condition > 0.9 ? 1 + 0.5 * ((condition - 0.9) / 0.1) ** 2 : 1;
  const lowConditionAcceleration = condition < 0.5 ? 1 + 8 * (0.5 - condition) ** 2 : 1;
  const wearMultiplier = speedWearMultiplier(speedRatio);
  return {
    condition: condition <= 0 ? 0 : -VESSEL_CONDITION_BASE_WEAR_PER_HOUR * wearMultiplier * highConditionFactor * lowConditionAcceleration,
    structuralCondition: structuralCondition <= 0 ? 0 : -VESSEL_STRUCTURAL_WEAR_PER_HOUR * wearMultiplier * (1 + 3 * (1 - condition) ** 2),
  };
}

function addScaled(value: VesselWearState, delta: VesselWearState, scale: number): VesselWearState {
  return clampWearState({ condition: value.condition + delta.condition * scale, structuralCondition: value.structuralCondition + delta.structuralCondition * scale });
}

function rk4Step(value: VesselWearState, hours: number, speedRatio: number): VesselWearState {
  const k1 = derivative(value, speedRatio);
  const k2 = derivative(addScaled(value, k1, hours / 2), speedRatio);
  const k3 = derivative(addScaled(value, k2, hours / 2), speedRatio);
  const k4 = derivative(addScaled(value, k3, hours), speedRatio);
  return clampWearState({
    condition: value.condition + hours * (k1.condition + 2 * k2.condition + 2 * k3.condition + k4.condition) / 6,
    structuralCondition: value.structuralCondition + hours * (k1.structuralCondition + 2 * k2.structuralCondition + 2 * k3.structuralCondition + k4.structuralCondition) / 6,
  });
}

export function advanceVesselWear(condition: number, structuralCondition: number, hours: number, speedRatio: number): VesselWearState {
  const state = { condition: Math.max(0, Math.min(condition, structuralCondition)), structuralCondition: Math.max(0, Math.min(1, structuralCondition)) };
  let remainingHours = Math.max(0, hours);
  let next = state;
  while (remainingHours > 0) {
    if (next.condition <= 0) {
      const structuralWearPerHour = VESSEL_STRUCTURAL_WEAR_PER_HOUR * speedWearMultiplier(speedRatio) * 4;
      next = { condition: 0, structuralCondition: Math.max(0, next.structuralCondition - structuralWearPerHour * remainingHours) };
      break;
    }
    const stepHours = Math.min(24, remainingHours);
    next = rk4Step(next, stepHours, speedRatio);
    remainingHours -= stepHours;
  }
  return clampWearState(next);
}
