import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_TYPES } from '../../game/core/gameConstants';
import { advanceVesselWear } from '../../game/core/vessel/vesselWear';
import { advanceTime, buyVessel, calculateConditionAwareVoyageDurationHours, calculateSailingDistanceKm, calculateVesselSpeedKmh, createNewGame, setHomePort, startVoyage } from '../../game/core';

const coastalTrader = VESSEL_TYPES.find((type) => type.id === 'coastal-trader')!;

test('condition wear reaches 90% after 1,000 cruise hours', () => {
  const wear = advanceVesselWear(1, 1, 1_000, 0.5);
  assert.ok(Math.abs(wear.condition - 0.9) < 1e-8, `condition was ${wear.condition}`);
  assert.ok(wear.structuralCondition < 1 && wear.structuralCondition > wear.condition);
});

test('condition reduces speed by its multiplier while preserving the selected ratio', () => {
  const baseSpeed = calculateVesselSpeedKmh(coastalTrader, [], 1);
  assert.equal(calculateVesselSpeedKmh(coastalTrader, [], 1, 0.5, 1), baseSpeed * 0.75);
  assert.equal(calculateVesselSpeedKmh(coastalTrader, [], 0.5, 0.5, 1), baseSpeed * 0.375);
  assert.ok(calculateVesselSpeedKmh(coastalTrader, [], 1, 0, 1) > 0);
});

test('faster sailing wears condition more quickly than common cruise', () => {
  const cruiseWear = advanceVesselWear(1, 1, 100, 0.5);
  const fastWear = advanceVesselWear(1, 1, 100, 1);
  assert.ok(fastWear.condition < cruiseWear.condition);
  assert.ok(fastWear.structuralCondition < cruiseWear.structuralCondition);
});

test('sailing progress is stable when elapsed time is split', () => {
  const wholeWear = advanceVesselWear(1, 1, 2_400, 0.7);
  const firstWear = advanceVesselWear(1, 1, 1_200, 0.7);
  const splitWear = advanceVesselWear(firstWear.condition, firstWear.structuralCondition, 1_200, 0.7);
  assert.ok(Math.abs(wholeWear.condition - splitWear.condition) < 1e-8);
  assert.ok(Math.abs(wholeWear.structuralCondition - splitWear.structuralCondition) < 1e-8);

  const wholeDistance = calculateSailingDistanceKm(coastalTrader, [], 0.7, 1, 1, 2_400);
  const firstDistance = calculateSailingDistanceKm(coastalTrader, [], 0.7, 1, 1, 1_200);
  const splitDistance = firstDistance + calculateSailingDistanceKm(coastalTrader, [], 0.7, firstWear.condition, firstWear.structuralCondition, 1_200);
  assert.ok(Math.abs(wholeDistance - splitDistance) < 0.01);
});

test('long low-speed ETA solver remains finite and recovers the requested distance', () => {
  const distanceKm = 10_000;
  const hours = calculateConditionAwareVoyageDurationHours(coastalTrader, [], 0.01, 1, 1, distanceKm);
  assert.ok(Number.isFinite(hours) && hours > 10_000);
  assert.ok(Math.abs(calculateSailingDistanceKm(coastalTrader, [], 0.01, 1, 1, hours) - distanceKm) < 1);
});

test('condition threshold crossing is reported and arrival maintenance runs on docked vessels', () => {
  const route = { points: [{ lat: 51.9, lon: 4.5 }, { lat: 51.2, lon: 4.4 }], distanceKm: 1_000, passages: [] };
  let state = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': route }), 'rotterdam'), 'coastal-trader');
  const vesselId = state.vessels[0].id;
  const vessel = { ...state.vessels[0], condition: 0.5001, destination: 'antwerp' as const };
  state = startVoyage({ ...state, vessels: [vessel] }, vesselId);
  state = advanceTime(state, 10);
  if (typeof state.notice === 'string' || state.notice.kind !== 'simulation-events') throw new Error('Expected a condition warning event.');
  assert.ok(state.notice.warnings.some((warning) => warning.level === 'warning' && warning.vesselName === 'Coastal Trader'));

  const shortRoute = { ...route, distanceKm: 1 };
  let arrivalState = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': shortRoute }), 'rotterdam'), 'coastal-trader');
  const arrivalVessel = { ...arrivalState.vessels[0], condition: 0.8, structuralCondition: 0.95, maintenanceTarget: 0.9, destination: 'antwerp' as const };
  arrivalState = startVoyage({ ...arrivalState, vessels: [arrivalVessel] }, arrivalVessel.id);
  arrivalState = advanceTime(arrivalState, 1);
  assert.equal(arrivalState.vessels[0].voyageHoursRemaining, null);
  assert.equal(arrivalState.vessels[0].condition, 0.9);
  if (typeof arrivalState.notice === 'string' || arrivalState.notice.kind !== 'maintenance-complete') throw new Error('Expected arrival maintenance to complete.');
});
