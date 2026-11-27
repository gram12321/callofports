import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_SPEED_KMH } from '../game/core/gameConstants';
import { acceptCargo, advanceTime, buyShip, createNewGame, startVoyage } from '../game/core/gameRules';
import { distanceKm } from '../game/navigation/navigation';
import { calculatePortPairRoute, preparePortRoutes } from '../game/navigation/portRoutes';

test('nearby ports below five kilometres are excluded; same-cell ports use geographic distance', async () => {
  const water = { lat: 52.125, lon: 4.125 }, origin = { lat: 52, lon: 4 };
  assert.equal(await calculatePortPairRoute(origin, { lat: 52.01, lon: 4 }, water, water), null);
  const destination = { lat: 52.1, lon: 4 };
  const route = await calculatePortPairRoute(origin, destination, water, water);
  assert.ok(route);
  assert.ok(Math.abs(route.distanceKm - distanceKm(origin, destination)) < 1e-9);
  assert.ok(route.distanceKm >= 5);
});

test('prepared route drives offer distance, voyage duration and delivery', async () => {
  const prepared = await preparePortRoutes();
  assert.deepEqual(prepared.unavailable, []);
  const pacific = prepared.routes['honolulu:auckland'];
  assert.ok(pacific && pacific.distanceKm > 5000);
  assert.ok(pacific.points.some((point, i) => i > 0 && Math.abs(point.lon - pacific.points[i - 1].lon) > 180));
  const mediterranean = prepared.routes['alexandria:rotterdam'];
  assert.ok(mediterranean && mediterranean.distanceKm < 7000);
  assert.ok(mediterranean.passages.includes('Strait of Gibraltar'));
  let state = buyShip(createNewGame(prepared.routes));
  const offer = state.offers.find((item) => item.origin === 'rotterdam');
  assert.ok(offer);
  assert.equal(offer.distanceKm, prepared.routes[`${offer.origin}:${offer.destination}`].distanceKm);
  const cashBefore = state.cash;
  state = startVoyage(acceptCargo(state, offer.id));
  assert.equal(state.voyageHoursRemaining, offer.distanceKm / VESSEL_SPEED_KMH);
  state = advanceTime(state, 6);
  assert.equal(state.shipPort, 'rotterdam');
  assert.ok(state.voyageHoursRemaining !== null && state.voyageHoursRemaining > 0);
  state = advanceTime(state, state.voyageHoursRemaining!);
  assert.equal(state.shipPort, offer.destination);
  assert.equal(state.voyageHoursRemaining, null);
  assert.equal(state.cash, cashBefore + offer.payout);
  assert.ok(Math.abs(state.elapsedGameHours - offer.distanceKm / VESSEL_SPEED_KMH) < 1e-8);
});
