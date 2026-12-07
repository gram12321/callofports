import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_TYPES } from '../../game/core/vessel/vesselConstants';
import { calculateConditionAwareVoyageDurationHours, calculateVesselFuelLitersPerKm, calculateVesselSpeedKmh } from '../../game/core/voyage/voyageCalculations';
import { acceptCargo, advanceTime, buyVessel, createNewGame, setHomePort, startVoyage } from '../../game/core';
import { distanceKm } from '../../game/navigation/navigation';
import { calculatePortPairRoute } from '../../game/navigation/portRoutes';
import { bundledPortRoutes } from '../../game/navigation/bundledPortRoutes';

test('nearby ports below five kilometres are excluded; same-cell ports use geographic distance', async () => {
  const water = { lat: 52.125, lon: 4.125 }, origin = { lat: 52, lon: 4 };
  assert.equal(await calculatePortPairRoute(origin, { lat: 52.01, lon: 4 }, water, water), null);
  const destination = { lat: 52.1, lon: 4 };
  const route = await calculatePortPairRoute(origin, destination, water, water);
  assert.ok(route);
  assert.ok(Math.abs(route.distanceKm - distanceKm(origin, destination)) < 1e-9);
  assert.ok(route.distanceKm >= 5);
});

test('bundled route drives offer distance, voyage duration and delivery', () => {
  const pacific = bundledPortRoutes['honolulu:auckland'];
  assert.ok(pacific && pacific.distanceKm > 5000 && pacific.distanceKm < 10000);
  assert.ok(pacific.points.some((point, i) => i > 0 && Math.abs(point.lon - pacific.points[i - 1].lon) > 180));
  const mediterranean = bundledPortRoutes['alexandria:rotterdam'];
  assert.ok(mediterranean && mediterranean.distanceKm < 7000);
  assert.ok(mediterranean.passages.includes('Strait of Gibraltar'));
  const initial = createNewGame(bundledPortRoutes);
  const type = VESSEL_TYPES.find((item) => item.id === 'coastal-trader')!;
  const offer = initial.offers.find((item) => {
    const cargoWeight = [{ amountTons: Math.min(item.amountTons, type.capacityTons) }];
    const speed = calculateVesselSpeedKmh(type, cargoWeight, 1);
    const travelHours = item.distanceKm / speed;
    return travelHours > 6 && travelHours <= item.deadlineAtHours
      && item.distanceKm * calculateVesselFuelLitersPerKm(type, cargoWeight, 1) <= type.fuelCapacityLiters;
  });
  assert.ok(offer, 'initial market should contain a feasible bundled route');
  assert.equal(offer.distanceKm, bundledPortRoutes[`${offer.origin}:${offer.destination}`].distanceKm);
  let state = buyVessel(setHomePort(initial, offer.origin), type.id);
  const vesselId = state.vessels[0].id;
  const cashBefore = state.cash;
  state = startVoyage(acceptCargo(state, offer.id, vesselId, Math.min(offer.amountTons, VESSEL_TYPES.find((item) => item.id === state.vessels[0].typeId)!.capacityTons)), vesselId);
  const loadedCargo = state.vessels[0].activeCargo[0];
  assert.ok(loadedCargo);
  const speed = calculateVesselSpeedKmh(type, [loadedCargo], 1);
  assert.equal(state.vessels[0].voyageHoursRemaining, calculateConditionAwareVoyageDurationHours(type, [loadedCargo], 1, 1, 1, loadedCargo.distanceKm));
  state = advanceTime(state, 6);
  assert.equal(state.vessels[0].portId, offer.origin);
  assert.ok(state.vessels[0].voyageHoursRemaining !== null && state.vessels[0].voyageHoursRemaining > 0);
  state = advanceTime(state, state.vessels[0].voyageHoursRemaining!);
  assert.equal(state.vessels[0].portId, offer.destination);
  assert.equal(state.vessels[0].voyageHoursRemaining, null);
  assert.equal(state.cash, cashBefore + loadedCargo.payout);
  assert.ok(Math.abs(state.elapsedGameHours - calculateConditionAwareVoyageDurationHours(type, [loadedCargo], 1, 1, 1, loadedCargo.distanceKm)) < 0.05);
});
