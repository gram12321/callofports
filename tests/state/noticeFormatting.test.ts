import assert from 'node:assert/strict';
import test from 'node:test';
import { createNewGame, setHomePort } from '../../game/core/gameSetupOperations';
import { buyVessel } from '../../game/core/vessel/vesselOperations';
import { formatGameNotice, presentGameState } from '../../game/state/noticeFormatting';

test('formats structured game outcomes using the existing player text', () => {
  assert.equal(formatGameNotice({ kind: 'cargo-delivered', deliveredCount: 2, earnedTotal: 1234, expiredCount: 1 }), 'Delivered 2 cargo order(s). Earned 1.234€. Expired cargo remains aboard.');
  assert.equal(formatGameNotice({ kind: 'refuelled', vesselName: 'Coastal Trader', litresAdded: 1200, cost: 600 }), 'Coastal Trader refuelled with 1.200 L for 600€.');
  assert.equal(formatGameNotice({ kind: 'mayday-sent', count: 1 }), 'A vessel sent mayday. Recovery is underway.');
  assert.equal(formatGameNotice({ kind: 'mayday-sent', count: 2 }), 'Vessels sent mayday. Recovery is underway.');
  assert.equal(formatGameNotice({ kind: 'voyage-started', vesselName: 'Coastal Trader', hours: 25 }), 'Coastal Trader departed. Estimated travel time: 1d 1h.');
});

test('initial and reset states and command outcomes present a saveable notice string', () => {
  const initial = presentGameState(createNewGame({}));
  assert.equal(initial.notice, 'Choose your home port, then buy your first vessel.');
  const updated = presentGameState(buyVessel(setHomePort(initial, 'rotterdam'), 'coastal-trader'));
  assert.equal(updated.notice, 'Coastal Trader purchased and stationed in Rotterdam.');
  const { routes: _routes, ...saved } = updated;
  const restored = JSON.parse(JSON.stringify(saved));
  assert.equal(typeof restored.notice, 'string');
  assert.equal(restored.notice, updated.notice);
  assert.equal(presentGameState({ ...restored, routes: {} }).notice, updated.notice);
  const reset = presentGameState(createNewGame({}));
  assert.equal(reset.notice, initial.notice);
  assert.equal(presentGameState(initial), initial);
});
