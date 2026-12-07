import assert from 'node:assert/strict';
import test from 'node:test';
import { PORTS } from '../gameConstants';
import type { GameState, Vessel } from '../gameTypes';
import { calculateMaintenanceCost, maintainVessel, setVesselMaintenanceTarget } from './maintenanceOperations';

const vessel: Vessel = {
  id: 'vessel-1', typeId: 'coastal-trader', purchasedAtHours: 0, fuelLiters: 0, speedRatio: 1,
  condition: 0, structuralCondition: 1, maintenanceTarget: 1, voyageDistanceRemainingKm: null,
  maydayDiversion: null, portId: PORTS[0].id, activeCargo: [], destination: null, voyageHoursRemaining: null,
};

function state(cash: number, currentVessel = vessel): GameState {
  return {
    cash, financeTransactions: [], elapsedGameHours: 1, vessels: [currentVessel], notice: '',
  } as unknown as GameState;
}

test('maintenance cost rises as condition falls and stops at structural condition', () => {
  assert.equal(calculateMaintenanceCost(vessel, 1), 1875);
  assert.equal(calculateMaintenanceCost({ ...vessel, condition: 0.5, structuralCondition: 0.7 }, 1), 350);
});

test('maintenance spends available cash on partial repair and records the expense', () => {
  const starting = state(250, { ...vessel, condition: 0.5, maintenanceTarget: 1 });
  const result = maintainVessel(starting, vessel.id);
  assert.equal(result.cash, 0);
  assert.ok(result.vessels[0].condition > 0.5 && result.vessels[0].condition < 1);
  assert.equal(result.notice && typeof result.notice !== 'string' && result.notice.kind, 'maintenance-partial');
  assert.equal(result.financeTransactions[0].category, 'expense');
  assert.equal(result.financeTransactions[0].amount, -250);
});

test('setting a target in port immediately maintains up to the structural cap', () => {
  const starting = state(1000, { ...vessel, condition: 0.5, structuralCondition: 0.6, maintenanceTarget: 0.5 });
  const result = setVesselMaintenanceTarget(starting, vessel.id, 0.9);
  assert.equal(result.vessels[0].maintenanceTarget, 0.9);
  assert.equal(result.vessels[0].condition, 0.6);
});
