import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_TYPES } from '../../game/core/gameConstants';
import { calculateConditionAwareVoyageDurationHours, calculateSailingDistanceKm, calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh, calculateVesselWeightTons } from '../../game/core/voyage/voyageCalculations';
import { advanceTime, buyVessel, createNewGame, setHomePort, setVesselSpeed, startVoyage } from '../../game/core/index';
import type { CargoOffer } from '../../game/core/gameTypes';

test('cargo weight combines all orders and reduces speed while increasing fuel use', () => {
  const vessel = VESSEL_TYPES[0];
  const cargo = [{ amountTons: 500 }, { amountTons: 1_500 }];
  assert.equal(calculateVesselWeightTons(vessel, cargo), 3_000);
  assert.equal(calculateVesselSpeedKmh(vessel, [], 1), vessel.speedKmh);
  assert.ok(calculateVesselSpeedKmh(vessel, cargo, 1) < calculateVesselSpeedKmh(vessel, [], 1));
  assert.ok(calculateVesselFuelLitersPerKm(vessel, cargo, 0.5) > calculateVesselFuelLitersPerKm(vessel, [], 0.5));
});

test('hull weight affects fuel use and speed retains the selected ratio', () => {
  const vessel = VESSEL_TYPES[0];
  const heavier = { ...vessel, weightTons: vessel.weightTons * 2 };
  assert.ok(calculateVesselFuelLitersPerKm(heavier, [], 0.5) > calculateVesselFuelLitersPerKm(vessel, [], 0.5));
  assert.equal(calculateVesselSpeedKmh(vessel, [], 0.5), vessel.speedKmh / 2);
  assert.ok(calculateVesselSpeedKmh(heavier, [], 1) < calculateVesselSpeedKmh(vessel, [], 1));
});

test('departure, underway speed changes and fuel burn use the same loaded weight', () => {
  const route = { points: [{ lat: 51.9, lon: 4.5 }, { lat: 51.2, lon: 4.4 }], distanceKm: 1000, passages: [] };
  let state = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': route }), 'rotterdam'), 'coastal-trader');
  const cargo: CargoOffer = { id: 'load', origin: 'rotterdam', destination: 'antwerp', cargoType: 'consumer-goods', amountTons: 1000, distanceKm: 1000, createdAtHours: 0, deadlineAtHours: 1000, decayPeriodHours: 100, basePayout: 1000, payout: 1000 };
  state = { ...state, vessels: [{ ...state.vessels[0], activeCargo: [cargo], destination: 'antwerp' }] };
  const type = VESSEL_TYPES[0];
  const vesselId = state.vessels[0].id;
  state = startVoyage(state, vesselId);
  assert.equal(state.vessels[0].voyageHoursRemaining, calculateConditionAwareVoyageDurationHours(type, [cargo], 1, 1, 1, 1000));
  state = setVesselSpeed(state, vesselId, 0.5);
  assert.equal(state.vessels[0].voyageHoursRemaining, calculateConditionAwareVoyageDurationHours(type, [cargo], 0.5, 1, 1, 1000));
  state = advanceTime(state, 1);
  const distanceTravelled = calculateSailingDistanceKm(type, [cargo], 0.5, 1, 1, 1);
  assert.ok(Math.abs(state.vessels[0].voyageDistanceRemainingKm! - (1000 - distanceTravelled)) < 1e-9);
  assert.ok(Math.abs(state.vessels[0].fuelLiters - (30_000 - distanceTravelled * calculateVesselFuelLitersPerKm(type, [cargo], 0.5))) < 1e-9);
});

test('loaded weight affects the fuel needed to depart', () => {
  const route = { points: [{ lat: 51.9, lon: 4.5 }, { lat: 51.2, lon: 4.4 }], distanceKm: 1000, passages: [] };
  const base = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': route }), 'rotterdam'), 'coastal-trader');
  const vessel = { ...base.vessels[0], destination: 'antwerp' as const, speedRatio: 0.5, fuelLiters: 1200 };
  const cargo: CargoOffer = { id: 'load', origin: 'rotterdam', destination: 'antwerp', cargoType: 'consumer-goods', amountTons: 1000, distanceKm: 1000, createdAtHours: 0, deadlineAtHours: 1000, decayPeriodHours: 100, basePayout: 1000, payout: 1000 };
  assert.notEqual(startVoyage({ ...base, vessels: [vessel] }, vessel.id).vessels[0].voyageHoursRemaining, null);
  assert.equal(startVoyage({ ...base, vessels: [{ ...vessel, activeCargo: [cargo] }] }, vessel.id).vessels[0].voyageHoursRemaining, null);
});
