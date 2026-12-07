import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAvailableCargoCapacity, canVesselLoadCargo, isValidCargoLoadAmount } from '../../game/core/cargo/cargoQueries';
import { calculateRefuelLiters, calculateVoyageFuelRequired, calculateVoyageFuelShortfall } from '../../game/core/vessel/vesselQueries';
import type { Vessel } from '../../game/core/vessel/vesselTypes';

test('cargo eligibility uses all loaded orders and requires a vessel in the origin port', () => {
  const vessel = { portId: 'rotterdam', voyageHoursRemaining: null, activeCargo: [{ amountTons: 200 }, { amountTons: 300 }] } as Vessel;
  const available = calculateAvailableCargoCapacity(1000, vessel.activeCargo);
  assert.equal(available, 500);
  assert.equal(canVesselLoadCargo(vessel, 1000, 'rotterdam'), true);
  assert.equal(canVesselLoadCargo(vessel, 1000, 'antwerp'), false);
  assert.equal(isValidCargoLoadAmount(500, available, 700), true);
  assert.equal(isValidCargoLoadAmount(501, available, 700), false);
  assert.equal(isValidCargoLoadAmount(1.5, available, 700), false);
});

test('fuel previews calculate purchase and shortfall from the same quantities', () => {
  assert.equal(calculateRefuelLiters(1000, 350, 0.5), 150);
  assert.equal(calculateRefuelLiters(1000, 600, 0.5), 0);
  assert.equal(calculateVoyageFuelRequired(100, 2), 200);
  assert.equal(calculateVoyageFuelShortfall(100, 2, 150), 50);
  assert.equal(calculateVoyageFuelShortfall(100, 2, 250), 0);
});
