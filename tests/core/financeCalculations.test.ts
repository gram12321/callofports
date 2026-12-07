import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateFinanceSummary } from '../../game/core/finance/financeCalculations';
import { VESSEL_USEFUL_LIFE_HOURS } from '../../game/core/gameConstants';
import { addCash, buyVessel, createNewGame, setHomePort } from '../../game/core/index';

test('cash flows reconcile after admin capital and a vessel purchase', () => {
  let state = createNewGame({});
  state = addCash(state, 1000);
  state = setHomePort(state, 'rotterdam');
  state = buyVessel(state, 'coastal-trader');
  assert.deepEqual(state.financeTransactions.map((item) => item.amount), [40000, 1000, -25000]);
  assert.equal(state.financeTransactions.at(-1)?.cashAfter, state.cash);
  assert.equal(state.cash + calculateFinanceSummary(state.vessels, state.financeTransactions, 0, 'all').fleetValue, 41000);
});

test('vessel depreciation is linear, bounded, and included in period income', () => {
  let state = setHomePort(createNewGame({}), 'rotterdam');
  state = buyVessel(state, 'coastal-trader');
  const half = calculateFinanceSummary(state.vessels, state.financeTransactions, VESSEL_USEFUL_LIFE_HOURS / 2, 'all');
  assert.equal(half.fleetValue, 12500);
  assert.equal(half.netIncome, -12500);
  assert.equal(calculateFinanceSummary(state.vessels, state.financeTransactions, VESSEL_USEFUL_LIFE_HOURS * 2, 'all').fleetValue, 0);
});
