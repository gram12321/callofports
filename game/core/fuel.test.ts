import assert from 'node:assert/strict';
import test from 'node:test';
import { VESSEL_TYPES } from './gameConstants';
import { acceptCargo, buyVessel, createNewGame, refuelVessel, setHomePort, startVoyage } from './gameRules';
import type { CargoOffer } from './gameTypes';

const cargo: CargoOffer = { id: 'cargo', origin: 'rotterdam', destination: 'antwerp', cargoType: 'consumer-goods', amountTons: 100, distanceKm: 1000, createdAtHours: 0, deadlineAtHours: 1000, decayPeriodHours: 100, basePayout: 1000, payout: 1000 };

test('vessels have distinct tanks and fuel economy', () => {
  assert.equal(new Set(VESSEL_TYPES.map((type) => type.fuelCapacityLiters)).size, 3);
  assert.equal(new Set(VESSEL_TYPES.map((type) => type.fuelLitersPerKm)).size, 3);
});

test('fuel is consumed on departure and refilled only in port', () => {
  let state = buyVessel(setHomePort(createNewGame({}), 'rotterdam'), 'coastal-trader');
  assert.equal(state.vessels[0].fuelLiters, 30000);
  state = { ...state, offers: [cargo] };
  state = acceptCargo(state, cargo.id, state.vessels[0].id, cargo.amountTons);
  state = startVoyage(state, state.vessels[0].id);
  assert.equal(state.vessels[0].fuelLiters, 29000);
  assert.equal(refuelVessel(state, state.vessels[0].id, 1).vessels[0].fuelLiters, 29000);
  state = { ...state, vessels: [{ ...state.vessels[0], voyageHoursRemaining: null }] };
  assert.equal(refuelVessel(state, state.vessels[0].id, 1).vessels[0].fuelLiters, 30000);
});

test('insufficient fuel blocks departure and routes beyond tank range cannot be loaded', () => {
  let state = buyVessel(setHomePort(createNewGame({}), 'rotterdam'), 'coastal-trader');
  state = { ...state, offers: [{ ...cargo, distanceKm: 30001 }] };
  const blocked = acceptCargo(state, cargo.id, state.vessels[0].id, cargo.amountTons);
  assert.equal(blocked.vessels[0].activeCargo, null);
  state = { ...state, vessels: [{ ...state.vessels[0], fuelLiters: 999, activeCargo: [cargo] }] };
  const departure = startVoyage(state, state.vessels[0].id);
  assert.equal(departure.vessels[0].voyageHoursRemaining, null);
  assert.equal(departure.vessels[0].fuelLiters, 999);
});
