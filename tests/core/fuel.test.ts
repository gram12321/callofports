import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_TYPES } from '../../game/core/gameConstants';
import { acceptCargo } from '../../game/core/cargo/cargoOperations';
import { buyVessel, refuelVessel } from '../../game/core/vessel/vesselOperations';
import { createNewGame, setHomePort } from '../../game/core/gameSetupOperations';
import { startVoyage } from '../../game/core/voyage/voyageOperations';
import { advanceTime } from '../../game/core/simulation/simulationOperations';
import type { CargoOffer } from '../../game/core/gameTypes';
import { formatGameNotice } from '../../game/state/noticeFormatting';

const cargo: CargoOffer = { id: 'cargo', origin: 'rotterdam', destination: 'antwerp', cargoType: 'consumer-goods', amountTons: 100, distanceKm: 1000, createdAtHours: 0, deadlineAtHours: 1000, decayPeriodHours: 100, basePayout: 1000, payout: 1000 };

test('vessels have distinct tanks and fuel economy', () => {
  assert.equal(new Set(VESSEL_TYPES.map((type) => type.fuelCapacityLiters)).size, 3);
  assert.equal(new Set(VESSEL_TYPES.map((type) => type.fuelLitersPerKm)).size, 3);
});

const route = { points: [{ lat: 51.9, lon: 4.5 }, { lat: 51.2, lon: 4.4 }], distanceKm: 1000, passages: [] };

test('fuel is consumed underway and refilled only in port', () => {
  let state = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': route }), 'rotterdam'), 'coastal-trader');
  state = { ...state, offers: [cargo] };
  const vesselId = state.vessels[0].id;
  state = acceptCargo(state, cargo.id, vesselId, cargo.amountTons);
  state = startVoyage(state, vesselId);
  assert.notEqual(state.vessels[0].voyageHoursRemaining, null);
  assert.equal(state.vessels[0].fuelLiters, 30000);
  state = advanceTime(state, 1);
  const underwayFuel = state.vessels[0].fuelLiters;
  assert.ok(underwayFuel < 30000);
  assert.equal(refuelVessel(state, vesselId, 1).vessels[0].fuelLiters, underwayFuel);
  state = advanceTime(state, state.vessels[0].voyageHoursRemaining!);
  assert.equal(state.vessels[0].portId, 'antwerp');
  assert.equal(refuelVessel(state, vesselId, 1).vessels[0].fuelLiters, 30000);
});

test('cargo can be loaded but insufficient fuel and excessive range block departure', () => {
  let state = buyVessel(setHomePort(createNewGame({ 'rotterdam:antwerp': route }), 'rotterdam'), 'coastal-trader');
  const vesselId = state.vessels[0].id;
  state = { ...state, offers: [cargo] };
  state = acceptCargo(state, cargo.id, vesselId, cargo.amountTons);
  assert.equal(state.vessels[0].activeCargo.length, 1);
  state = { ...state, vessels: [{ ...state.vessels[0], fuelLiters: 1 }] };
  const insufficient = startVoyage(state, vesselId);
  assert.equal(insufficient.vessels[0].voyageHoursRemaining, null);
  assert.match(formatGameNotice(insufficient.notice), /Not enough fuel/);
  const longRoute = { ...route, distanceKm: 100000 };
  state = { ...state, routes: { 'rotterdam:antwerp': longRoute }, vessels: [{ ...state.vessels[0], fuelLiters: 30000 }] };
  const beyondRange = startVoyage(state, vesselId);
  assert.equal(beyondRange.vessels[0].voyageHoursRemaining, null);
  assert.match(formatGameNotice(beyondRange.notice), /exceeds the vessel fuel range/);
});
